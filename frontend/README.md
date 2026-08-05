# Treasures Shoe World frontend

## Run locally

```bash
npm install
npm run dev
```

## Order confirmation email setup (EmailJS)

1. Create an EmailJS account and connect an email service.
2. Create an order-confirmation template. Set its **To Email** field to `{{to_email}}`.
3. Use the variables below in the subject/body as needed.
4. Copy `.env.example` to `.env` and replace all three example values with the IDs from the EmailJS dashboard.
5. Restart the Vite development server after changing `.env`.

Available template variables:

- `{{to_email}}`, `{{to_name}}`
- `{{order_number}}`, `{{order_date}}`
- `{{items}}`
- `{{subtotal}}`, `{{delivery_fee}}`, `{{total}}`
- `{{payment_method}}`, `{{payment_status}}`, `{{order_status}}`
- `{{delivery_method}}`, `{{delivery_detail}}`
- `{{customer_phone}}`, `{{customer_address}}`
- `{{tracking_url}}`
- `{{business_name}}`, `{{business_phone}}`, `{{business_whatsapp}}`
- `{{business_location}}`

Suggested subject:

```text
Your Treasures Shoe World order {{order_number}}
```

The browser stores Version 1 orders in local storage. This makes confirmation and tracking work on the device where the order was placed. A backend/database should replace this storage for cross-device tracking and staff-managed status updates in Version 2.
