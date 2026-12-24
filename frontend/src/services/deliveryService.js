import { supabase } from "./supabase";

export async function fetchDeliveryRates() {
  const { data, error } = await supabase
    .from("delivery_rates")
    .select("zone_key, zone_name, town, fee")
    .eq("is_active", true)
    .order("id", { ascending: true });

  if (error) {
    throw error;
  }

  const zones = {};

  for (const rate of data) {
    if (!zones[rate.zone_key]) {
      zones[rate.zone_key] = {
        label: rate.zone_name,
        towns: [],
      };
    }

    zones[rate.zone_key].towns.push({
      name: rate.town,
      fee: Number(rate.fee),
    });
  }

  return zones;
}
