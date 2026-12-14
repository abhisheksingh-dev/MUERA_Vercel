import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** A store where customers get measured. Managed in Admin → Partner stores. */
export interface PartnerStore {
  id: string;
  name: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  email: string | null;
  website: string | null;
  notes: string | null;
}

/** Active partner stores that have a map pin, in the order set in the admin. */
export async function getPartnerStores(): Promise<PartnerStore[]> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("partner_stores")
      .select("id, name, street, postal_code, city, country, latitude, longitude, phone, email, website, notes")
      .eq("is_active", true)
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .order("sort_order")
      .order("name");
    if (error) throw error;
    return (data ?? []).map((s) => ({
      id: s.id,
      name: s.name,
      street: s.street,
      postalCode: s.postal_code,
      city: s.city,
      country: s.country,
      latitude: s.latitude as number,
      longitude: s.longitude as number,
      phone: s.phone,
      email: s.email,
      website: s.website,
      notes: s.notes,
    }));
  } catch (e) {
    // The partner section is optional — never break the page because of it.
    console.error("Could not load partner stores", e);
    return [];
  }
}
