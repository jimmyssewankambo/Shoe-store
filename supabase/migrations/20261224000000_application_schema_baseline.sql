--
-- PostgreSQL database dump
--


-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA IF NOT EXISTS public;


--
-- Name: check_checkout_rate_limit(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.check_checkout_rate_limit(p_identifier_hash text) RETURNS jsonb
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
DECLARE
    v_now timestamptz := clock_timestamp();

    v_minute_start timestamptz;
    v_hour_start timestamptz;

    v_minute_count bigint;
    v_hour_count bigint;

    v_minute_limit integer := 10;
    v_hour_limit integer := 30;

    v_allowed boolean;
    v_retry_after integer := 0;

BEGIN

    -- Validate the hashed identifier
    IF p_identifier_hash IS NULL
       OR p_identifier_hash !~ '^[0-9a-f]{64}$'
    THEN
        RAISE EXCEPTION 'Invalid rate limit identifier';
    END IF;

    -- Calculate the current time windows
    v_minute_start := date_bin(
        interval '1 minute',
        v_now,
        timestamptz '2000-01-01 00:00:00+00'
    );

    v_hour_start := date_bin(
        interval '1 hour',
        v_now,
        timestamptz '2000-01-01 00:00:00+00'
    );

    -- Increment the minute counter atomically
    INSERT INTO public.checkout_rate_limits AS rl (
        scope,
        identifier_hash,
        window_seconds,
        window_start,
        request_count
    )
    VALUES (
        'checkout_ip_minute',
        p_identifier_hash,
        60,
        v_minute_start,
        1
    )
    ON CONFLICT (
        scope,
        identifier_hash,
        window_seconds,
        window_start
    )
    DO UPDATE SET
        request_count = LEAST(
            rl.request_count + 1, 11
        ),
        updated_at = clock_timestamp()
    RETURNING request_count
    INTO v_minute_count;

    -- Increment the hourly counter atomically
    INSERT INTO public.checkout_rate_limits AS rl (
        scope,
        identifier_hash,
        window_seconds,
        window_start,
        request_count
    )
    VALUES (
        'checkout_ip_hour',
        p_identifier_hash,
        3600,
        v_hour_start,
        1
    )
    ON CONFLICT (
        scope,
        identifier_hash,
        window_seconds,
        window_start
    )
    DO UPDATE SET
        request_count = LEAST(
            rl.request_count + 1, 31
        ),
        updated_at = clock_timestamp()
    RETURNING request_count
    INTO v_hour_count;

    -- Both limits must be satisfied
    v_allowed :=
        v_minute_count <= v_minute_limit
        AND
        v_hour_count <= v_hour_limit;

    -- Calculate waiting time if blocked
    IF v_minute_count > v_minute_limit THEN

        v_retry_after := GREATEST(
            v_retry_after,
            CEIL(
                EXTRACT(EPOCH FROM (
                    v_minute_start
                    + interval '1 minute'
                    - v_now
                ))
            )::integer
        );

    END IF;

    IF v_hour_count > v_hour_limit THEN

        v_retry_after := GREATEST(
            v_retry_after,
            CEIL(
                EXTRACT(EPOCH FROM (
                    v_hour_start
                    + interval '1 hour'
                    - v_now
                ))
            )::integer
        );

    END IF;

    -- Return the rate limit decision
    RETURN jsonb_build_object(
        'allowed', v_allowed,

        'minute_count', v_minute_count,
        'minute_limit', v_minute_limit,

        'minute_remaining', GREATEST(
            0, v_minute_limit - v_minute_count
        ),

        'hour_count', v_hour_count,
        'hour_limit', v_hour_limit,

        'hour_remaining', GREATEST(
            0, v_hour_limit - v_hour_count
        ),

        'retry_after_seconds', v_retry_after
    );

END;
$_$;


--
-- Name: create_order(jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.create_order(p_order jsonb) RETURNS jsonb
    LANGUAGE plpgsql
    SET search_path TO ''
    AS $_$
DECLARE
    v_request_id uuid;
    v_order_id bigint;
    v_order_number text;
    v_tracking_token uuid;

    v_customer jsonb;
    v_delivery jsonb;
    v_items jsonb;
    v_item record;

    v_product_id bigint;
    v_variant_id bigint;
    v_product_name text;
    v_product_image text;
    v_unit_price bigint;
    v_stock bigint;

    v_subtotal bigint := 0;
    v_delivery_fee bigint := 0;
    v_delivery_fee_pending boolean := false;
    v_total bigint;

    v_delivery_method text;
    v_payment_method text;
    v_zone text;
    v_town text;
    v_landmark text;

    v_validated_items jsonb := '[]'::jsonb;
    v_saved_item jsonb;

    v_result jsonb;
    v_request_fingerprint text;
    v_existing_fingerprint text;
    v_existing_response jsonb;


BEGIN

    -- 1. Extract request information

    v_request_id := (p_order->>'request_id')::uuid;
    v_customer := p_order->'customer';
    v_delivery := p_order->'delivery';
    v_items := p_order->'items';

    IF v_request_id IS NULL THEN
        RAISE EXCEPTION 'Request ID is required';
    END IF;

    -- 2. Prevent concurrent duplicate requests

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            v_request_id::text, 0
        )
    );


    v_request_fingerprint := pg_catalog.encode(
        pg_catalog.sha256(
            pg_catalog.convert_to(p_order::text, 'UTF8')
        ),
        'hex'
    );

    SELECT
        request_fingerprint,
        confirmation_response
    INTO
        v_existing_fingerprint,
        v_existing_response
    FROM public.orders
    WHERE request_id = v_request_id;

    IF FOUND THEN

        IF v_existing_fingerprint IS NULL
           OR v_existing_response IS NULL THEN

            RAISE EXCEPTION
                'Existing order cannot be safely recovered';

        END IF;

        IF v_existing_fingerprint
           IS DISTINCT FROM v_request_fingerprint THEN

            RAISE EXCEPTION
                'Request ID reused with different order details';

        END IF;

        RETURN v_existing_response;

    END IF;


    -- 3. Validate customer details

    IF COALESCE(trim(v_customer->>'first_name'), '') = ''
       OR COALESCE(trim(v_customer->>'last_name'), '') = ''
       OR COALESCE(trim(v_customer->>'email'), '') = ''
       OR COALESCE(trim(v_customer->>'phone'), '') = ''
    THEN
        RAISE EXCEPTION 'Customer details are incomplete';
    END IF;

    IF trim(v_customer->>'email')
       !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    THEN
        RAISE EXCEPTION 'Invalid email address';
    END IF;

    -- 4. Validate delivery and payment methods

    v_delivery_method := v_delivery->>'method';
    v_payment_method := p_order->>'payment_method';

    IF v_delivery_method IS NULL
       OR v_delivery_method NOT IN (
           'zone-delivery',
           'custom-delivery',
           'store-pickup'
       )
    THEN
        RAISE EXCEPTION 'Invalid delivery method';
    END IF;

    IF v_delivery_method = 'store-pickup' THEN

        IF v_payment_method IS DISTINCT FROM 'Pay in Store' THEN
            RAISE EXCEPTION 'Store pickup requires Pay in Store';
        END IF;

        v_delivery_fee := 0;

    ELSE

        IF v_payment_method IS DISTINCT FROM 'Cash on Delivery' THEN
            RAISE EXCEPTION 'Delivery requires Cash on Delivery';
        END IF;

        IF COALESCE(trim(v_customer->>'address'), '') = '' THEN
            RAISE EXCEPTION 'Delivery address is required';
        END IF;

        IF v_delivery_method = 'zone-delivery' THEN

            v_town := v_delivery->>'town';
            v_landmark := trim(v_delivery->>'landmark');

            IF COALESCE(v_landmark, '') = '' THEN
                RAISE EXCEPTION 'Delivery landmark is required';
            END IF;

            SELECT zone_name, fee
            INTO v_zone, v_delivery_fee
            FROM public.delivery_rates
            WHERE zone_key = v_delivery->>'zone_key'
              AND town = v_town
              AND is_active = true;

            IF NOT FOUND THEN
                RAISE EXCEPTION 'Invalid delivery location';
            END IF;

        ELSE

            v_delivery_fee := 0;
            v_delivery_fee_pending := true;

        END IF;

    END IF;

    -- 5. Validate cart structure

    IF jsonb_typeof(v_items) IS DISTINCT FROM 'array' THEN
        RAISE EXCEPTION 'Invalid cart';
    END IF;

    IF jsonb_array_length(v_items) = 0 THEN
        RAISE EXCEPTION 'Cart is empty';
    END IF;

    IF jsonb_array_length(v_items) > 100 THEN
        RAISE EXCEPTION 'Too many cart items';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(v_items) AS i(item)
        WHERE jsonb_typeof(item) IS DISTINCT FROM 'object'
           OR COALESCE(item->>'product_id', '') !~ '^[1-9][0-9]*$'
           OR COALESCE(trim(item->>'size'), '') = ''
           OR COALESCE(item->>'quantity', '') !~ '^[1-9][0-9]*$'
    ) THEN
        RAISE EXCEPTION 'Invalid cart item';
    END IF;

    -- 6. Verify prices and lock inventory
    -- Combine duplicate product/size entries

    FOR v_item IN

        SELECT
            (item->>'product_id')::bigint AS product_id,
            trim(item->>'size') AS size,
            SUM((item->>'quantity')::bigint) AS quantity
        FROM jsonb_array_elements(v_items) AS i(item)
        GROUP BY 1, 2
        ORDER BY 1, 2

    LOOP

        SELECT
            p.id,
            pv.id,
            p.name,
            p.image_url,
            COALESCE(p.sale_price, p.price),
            pv.stock
        INTO
            v_product_id,
            v_variant_id,
            v_product_name,
            v_product_image,
            v_unit_price,
            v_stock
        FROM public.products AS p
        JOIN public.product_variants AS pv
            ON pv.product_id = p.id
        WHERE p.id = v_item.product_id
          AND pv.size = v_item.size
        FOR UPDATE OF pv;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product or size unavailable';
        END IF;

        IF v_item.quantity > v_stock THEN
            RAISE EXCEPTION
                'Insufficient stock for %, size %',
                v_product_name,
                v_item.size;
        END IF;

        v_subtotal :=
            v_subtotal +
            (v_unit_price * v_item.quantity);

        v_validated_items :=
            v_validated_items ||
            jsonb_build_array(
                jsonb_build_object(
                    'product_id', v_product_id,
                    'variant_id', v_variant_id,
                    'product_name', v_product_name,
                    'product_image', v_product_image,
                    'size', v_item.size,
                    'quantity', v_item.quantity,
                    'unit_price', v_unit_price
                )
            );

    END LOOP;

    -- 7. Generate a unique order number

    v_order_number :=
        'TSW-' ||
        to_char(now() AT TIME ZONE 'Africa/Kampala', 'YYYY') ||
        '-' ||
        upper(replace(gen_random_uuid()::text, '-', ''));

    -- 8. Create the main order

    INSERT INTO public.orders (
        order_number,
        request_id,
        first_name,
        last_name,
        email,
        phone,
        address,
        country,
        delivery_method,
        delivery_zone,
        delivery_town,
        delivery_landmark,
        delivery_fee_pending,
        subtotal,
        delivery_fee,
        payment_method
    )
    VALUES (
        v_order_number,
        v_request_id,
        trim(v_customer->>'first_name'),
        trim(v_customer->>'last_name'),
        lower(trim(v_customer->>'email')),
        trim(v_customer->>'phone'),
        NULLIF(trim(v_customer->>'address'), ''),
        'Uganda',
        v_delivery_method,
        v_zone,
        v_town,
        v_landmark,
        v_delivery_fee_pending,
        v_subtotal,
        v_delivery_fee,
        v_payment_method
    )
    RETURNING id, tracking_token, total
    INTO v_order_id, v_tracking_token, v_total;

    -- 9. Save order items and deduct stock

    FOR v_saved_item IN
        SELECT value
        FROM jsonb_array_elements(v_validated_items)
    LOOP

        INSERT INTO public.order_items (
            order_id,
            product_id,
            variant_id,
            product_name,
            product_image,
            size,
            quantity,
            unit_price
        )
        VALUES (
            v_order_id,
            (v_saved_item->>'product_id')::bigint,
            (v_saved_item->>'variant_id')::bigint,
            v_saved_item->>'product_name',
            v_saved_item->>'product_image',
            v_saved_item->>'size',
            (v_saved_item->>'quantity')::bigint,
            (v_saved_item->>'unit_price')::bigint
        );

        UPDATE public.product_variants
        SET stock =
            stock - (v_saved_item->>'quantity')::bigint
        WHERE id =
            (v_saved_item->>'variant_id')::bigint;

    END LOOP;

    -- 10. Create pending payment when total is known

    IF NOT v_delivery_fee_pending THEN

        INSERT INTO public.payments (
            order_id,
            payment_method,
            amount,
            currency,
            status
        )
        VALUES (
            v_order_id,
            v_payment_method,
            v_total,
            'UGX',
            'Payment Pending'
        );

    END IF;

    -- 11. Record initial order status

    INSERT INTO public.order_status_history (
        order_id,
        status,
        note
    )
    VALUES (
        v_order_id,
        'Order Received',
        'Order successfully created'
    );

    -- 12. Return confirmation

    v_result := jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'order_number', v_order_number,
        'tracking_token', v_tracking_token,
        'subtotal', v_subtotal,
        'delivery_fee', v_delivery_fee,
        'delivery_fee_pending', v_delivery_fee_pending,
        'total', v_total,
        'payment_method', v_payment_method,
        'payment_status', 'Payment Pending',
        'status', 'Order Received',
        'items', v_validated_items
    );


    UPDATE public.orders
    SET
        request_fingerprint = v_request_fingerprint,
        confirmation_response = v_result
    WHERE id = v_order_id;

    RETURN v_result;


END;
$_$;


--
-- Name: rls_auto_enable(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.rls_auto_enable() RETURNS event_trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: checkout_rate_limits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.checkout_rate_limits (
    id bigint NOT NULL,
    scope text NOT NULL,
    identifier_hash text NOT NULL,
    window_seconds integer NOT NULL,
    window_start timestamp with time zone NOT NULL,
    request_count bigint DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT checkout_rate_limits_valid_count CHECK ((request_count >= 0)),
    CONSTRAINT checkout_rate_limits_valid_hash CHECK ((identifier_hash ~ '^[0-9a-f]{64}$'::text)),
    CONSTRAINT checkout_rate_limits_valid_scope CHECK ((scope = ANY (ARRAY['checkout_ip_minute'::text, 'checkout_ip_hour'::text]))),
    CONSTRAINT checkout_rate_limits_valid_window CHECK ((((scope = 'checkout_ip_minute'::text) AND (window_seconds = 60)) OR ((scope = 'checkout_ip_hour'::text) AND (window_seconds = 3600))))
);


--
-- Name: checkout_rate_limits_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.checkout_rate_limits ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.checkout_rate_limits_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: delivery_rates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.delivery_rates (
    id bigint NOT NULL,
    zone_key text NOT NULL,
    zone_name text NOT NULL,
    town text NOT NULL,
    fee bigint NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT delivery_rates_fee_check CHECK ((fee >= 0))
);


--
-- Name: delivery_rates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.delivery_rates ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.delivery_rates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    product_id bigint,
    variant_id bigint,
    product_name text NOT NULL,
    product_image text,
    size text NOT NULL,
    quantity bigint NOT NULL,
    unit_price bigint NOT NULL,
    line_total bigint GENERATED ALWAYS AS ((quantity * unit_price)) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT order_items_quantity_check CHECK ((quantity > 0)),
    CONSTRAINT order_items_unit_price_check CHECK ((unit_price > 0))
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.order_items ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: order_status_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_status_history (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    status text NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT order_status_history_status_check CHECK ((length(TRIM(BOTH FROM status)) > 0))
);


--
-- Name: order_status_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.order_status_history ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.order_status_history_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    order_number text NOT NULL,
    tracking_token uuid DEFAULT gen_random_uuid() NOT NULL,
    request_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    address text,
    country text DEFAULT 'Uganda'::text NOT NULL,
    delivery_method text NOT NULL,
    delivery_zone text,
    delivery_town text,
    delivery_landmark text,
    delivery_fee_pending boolean DEFAULT false NOT NULL,
    currency text DEFAULT 'UGX'::text NOT NULL,
    subtotal bigint NOT NULL,
    delivery_fee bigint DEFAULT 0 NOT NULL,
    payment_method text NOT NULL,
    payment_status text DEFAULT 'Payment Pending'::text NOT NULL,
    status text DEFAULT 'Order Received'::text NOT NULL,
    total bigint GENERATED ALWAYS AS (
CASE
    WHEN delivery_fee_pending THEN NULL::bigint
    ELSE (subtotal + delivery_fee)
END) STORED,
    request_fingerprint text,
    confirmation_response jsonb,
    CONSTRAINT orders_currency_check CHECK ((currency = 'UGX'::text)),
    CONSTRAINT orders_delivery_fee_check CHECK ((delivery_fee >= 0)),
    CONSTRAINT orders_delivery_method_check CHECK ((delivery_method = ANY (ARRAY['zone-delivery'::text, 'custom-delivery'::text, 'store-pickup'::text]))),
    CONSTRAINT orders_payment_method_check CHECK ((payment_method = ANY (ARRAY['Cash on Delivery'::text, 'Pay in Store'::text]))),
    CONSTRAINT orders_payment_status_check CHECK ((payment_status = ANY (ARRAY['Payment Pending'::text, 'Paid'::text, 'Failed'::text, 'Refunded'::text]))),
    CONSTRAINT orders_pending_fee_valid CHECK (((NOT delivery_fee_pending) OR ((delivery_method = 'custom-delivery'::text) AND (delivery_fee = 0)))),
    CONSTRAINT orders_status_check CHECK ((status = ANY (ARRAY['Order Received'::text, 'Confirmed'::text, 'Preparing Order'::text, 'Out for Delivery'::text, 'Ready for Pickup'::text, 'Delivered'::text, 'Completed'::text, 'Cancelled'::text]))),
    CONSTRAINT orders_subtotal_check CHECK ((subtotal > 0)),
    CONSTRAINT orders_valid_delivery_payment CHECK ((((delivery_method = 'store-pickup'::text) AND (payment_method = 'Pay in Store'::text) AND (delivery_fee = 0) AND (NOT delivery_fee_pending)) OR ((delivery_method = ANY (ARRAY['zone-delivery'::text, 'custom-delivery'::text])) AND (payment_method = 'Cash on Delivery'::text)))),
    CONSTRAINT orders_valid_total CHECK ((((delivery_fee_pending = true) AND (total IS NULL)) OR ((delivery_fee_pending = false) AND (total IS NOT NULL) AND (total = (subtotal + delivery_fee)))))
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.orders ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    payment_reference uuid DEFAULT gen_random_uuid() NOT NULL,
    payment_method text NOT NULL,
    provider text,
    provider_reference text,
    amount bigint NOT NULL,
    currency text DEFAULT 'UGX'::text NOT NULL,
    status text DEFAULT 'Payment Pending'::text NOT NULL,
    paid_at timestamp with time zone,
    failure_reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT payments_amount_check CHECK ((amount > 0)),
    CONSTRAINT payments_currency_check CHECK ((currency = 'UGX'::text)),
    CONSTRAINT payments_payment_method_check CHECK ((payment_method = ANY (ARRAY['Cash on Delivery'::text, 'Pay in Store'::text]))),
    CONSTRAINT payments_status_check CHECK ((status = ANY (ARRAY['Payment Pending'::text, 'Paid'::text, 'Failed'::text, 'Refunded'::text]))),
    CONSTRAINT payments_valid_paid_at CHECK (((status <> ALL (ARRAY['Paid'::text, 'Refunded'::text])) OR (paid_at IS NOT NULL)))
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.payments ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.payments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: product_images; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_images (
    id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    product_id bigint NOT NULL,
    image_url text NOT NULL,
    "position" bigint NOT NULL
);


--
-- Name: product_images_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.product_images ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.product_images_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: product_variants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product_variants (
    id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    product_id bigint NOT NULL,
    size text NOT NULL,
    stock bigint NOT NULL,
    CONSTRAINT product_variants_stock_nonnegative CHECK ((stock >= 0))
);


--
-- Name: product_variants_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.product_variants ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.product_variants_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    description text,
    price bigint NOT NULL,
    category text NOT NULL,
    brand text,
    image_url text,
    featured boolean DEFAULT false NOT NULL,
    sale_price bigint,
    featured_rank bigint,
    story text,
    microcopy text,
    tags text[],
    highlights text[],
    CONSTRAINT products_price_positive CHECK ((price > 0)),
    CONSTRAINT products_valid_sale_price CHECK (((sale_price IS NULL) OR ((sale_price > 0) AND (sale_price < price))))
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.products ALTER COLUMN id ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public.products_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: checkout_rate_limits checkout_rate_limits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkout_rate_limits
    ADD CONSTRAINT checkout_rate_limits_pkey PRIMARY KEY (id);


--
-- Name: checkout_rate_limits checkout_rate_limits_unique_window; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkout_rate_limits
    ADD CONSTRAINT checkout_rate_limits_unique_window UNIQUE (scope, identifier_hash, window_seconds, window_start);


--
-- Name: delivery_rates delivery_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delivery_rates
    ADD CONSTRAINT delivery_rates_pkey PRIMARY KEY (id);


--
-- Name: delivery_rates delivery_rates_unique_town; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.delivery_rates
    ADD CONSTRAINT delivery_rates_unique_town UNIQUE (zone_key, town);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: order_status_history order_status_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_number_key UNIQUE (order_number);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: orders orders_request_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_request_id_key UNIQUE (request_id);


--
-- Name: orders orders_tracking_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_tracking_token_key UNIQUE (tracking_token);


--
-- Name: payments payments_payment_reference_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_payment_reference_key UNIQUE (payment_reference);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payments payments_unique_provider_reference; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_unique_provider_reference UNIQUE (provider, provider_reference);


--
-- Name: product_images product_images_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_pkey PRIMARY KEY (id);


--
-- Name: product_variants product_variants_unique_size; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_unique_size UNIQUE (product_id, size);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: checkout_rate_limits_window_start_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX checkout_rate_limits_window_start_idx ON public.checkout_rate_limits USING btree (window_start);


--
-- Name: order_items_order_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_items_order_id_idx ON public.order_items USING btree (order_id);


--
-- Name: order_items_product_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_items_product_id_idx ON public.order_items USING btree (product_id);


--
-- Name: order_items_variant_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_items_variant_id_idx ON public.order_items USING btree (variant_id);


--
-- Name: order_status_history_order_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX order_status_history_order_id_idx ON public.order_status_history USING btree (order_id);


--
-- Name: payments_order_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_order_id_idx ON public.payments USING btree (order_id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;


--
-- Name: order_items order_items_variant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;


--
-- Name: order_status_history order_status_history_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_status_history
    ADD CONSTRAINT order_status_history_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: payments payments_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: product_images product_images_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: product_variants product_variants_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_variants
    ADD CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: product_images Enable read access for all users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Enable read access for all users" ON public.product_images FOR SELECT USING (true);


--
-- Name: product_variants Enable read access for all users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Enable read access for all users" ON public.product_variants FOR SELECT USING (true);


--
-- Name: products Enable read access for all users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Enable read access for all users" ON public.products FOR SELECT USING (true);


--
-- Name: delivery_rates Public can read active delivery rates; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public can read active delivery rates" ON public.delivery_rates FOR SELECT TO authenticated, anon USING ((is_active = true));


--
-- Name: checkout_rate_limits; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.checkout_rate_limits ENABLE ROW LEVEL SECURITY;

--
-- Name: delivery_rates; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.delivery_rates ENABLE ROW LEVEL SECURITY;

--
-- Name: order_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

--
-- Name: order_status_history; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

--
-- Name: orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

--
-- Name: payments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

--
-- Name: product_images; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

--
-- Name: product_variants; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

--
-- Name: products; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: -
--

-- Reset grants that a fresh Supabase instance may inherit at creation.
REVOKE ALL ON TABLE public.checkout_rate_limits, public.order_items,
    public.order_status_history, public.orders, public.payments,
    public.delivery_rates FROM anon, authenticated;
REVOKE ALL ON FUNCTION public.check_checkout_rate_limit(text),
    public.create_order(jsonb) FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: FUNCTION check_checkout_rate_limit(p_identifier_hash text); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.check_checkout_rate_limit(p_identifier_hash text) FROM PUBLIC;
GRANT ALL ON FUNCTION public.check_checkout_rate_limit(p_identifier_hash text) TO service_role;


--
-- Name: FUNCTION create_order(p_order jsonb); Type: ACL; Schema: public; Owner: -
--

REVOKE ALL ON FUNCTION public.create_order(p_order jsonb) FROM PUBLIC;
GRANT ALL ON FUNCTION public.create_order(p_order jsonb) TO service_role;


--
-- Name: FUNCTION rls_auto_enable(); Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON FUNCTION public.rls_auto_enable() TO anon;
GRANT ALL ON FUNCTION public.rls_auto_enable() TO authenticated;
GRANT ALL ON FUNCTION public.rls_auto_enable() TO service_role;


--
-- Name: TABLE checkout_rate_limits; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.checkout_rate_limits TO service_role;


--
-- Name: SEQUENCE checkout_rate_limits_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.checkout_rate_limits_id_seq TO anon;
GRANT ALL ON SEQUENCE public.checkout_rate_limits_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.checkout_rate_limits_id_seq TO service_role;


--
-- Name: TABLE delivery_rates; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.delivery_rates TO service_role;
GRANT SELECT ON TABLE public.delivery_rates TO anon;
GRANT SELECT ON TABLE public.delivery_rates TO authenticated;


--
-- Name: SEQUENCE delivery_rates_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.delivery_rates_id_seq TO anon;
GRANT ALL ON SEQUENCE public.delivery_rates_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.delivery_rates_id_seq TO service_role;


--
-- Name: TABLE order_items; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.order_items TO service_role;


--
-- Name: SEQUENCE order_items_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.order_items_id_seq TO anon;
GRANT ALL ON SEQUENCE public.order_items_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.order_items_id_seq TO service_role;


--
-- Name: TABLE order_status_history; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.order_status_history TO service_role;


--
-- Name: SEQUENCE order_status_history_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.order_status_history_id_seq TO anon;
GRANT ALL ON SEQUENCE public.order_status_history_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.order_status_history_id_seq TO service_role;


--
-- Name: TABLE orders; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.orders TO service_role;


--
-- Name: SEQUENCE orders_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.orders_id_seq TO anon;
GRANT ALL ON SEQUENCE public.orders_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.orders_id_seq TO service_role;


--
-- Name: TABLE payments; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.payments TO service_role;


--
-- Name: SEQUENCE payments_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.payments_id_seq TO anon;
GRANT ALL ON SEQUENCE public.payments_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.payments_id_seq TO service_role;


--
-- Name: TABLE product_images; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.product_images TO anon;
GRANT ALL ON TABLE public.product_images TO authenticated;
GRANT ALL ON TABLE public.product_images TO service_role;


--
-- Name: SEQUENCE product_images_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.product_images_id_seq TO anon;
GRANT ALL ON SEQUENCE public.product_images_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.product_images_id_seq TO service_role;


--
-- Name: TABLE product_variants; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.product_variants TO anon;
GRANT ALL ON TABLE public.product_variants TO authenticated;
GRANT ALL ON TABLE public.product_variants TO service_role;


--
-- Name: SEQUENCE product_variants_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.product_variants_id_seq TO anon;
GRANT ALL ON SEQUENCE public.product_variants_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.product_variants_id_seq TO service_role;


--
-- Name: TABLE products; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON TABLE public.products TO anon;
GRANT ALL ON TABLE public.products TO authenticated;
GRANT ALL ON TABLE public.products TO service_role;


--
-- Name: SEQUENCE products_id_seq; Type: ACL; Schema: public; Owner: -
--

GRANT ALL ON SEQUENCE public.products_id_seq TO anon;
GRANT ALL ON SEQUENCE public.products_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.products_id_seq TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: -
--

-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: -
--

-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: -
--

-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
-- Platform-managed source default: ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--
