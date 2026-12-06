
import { supabase } from "./client";

export async function testSupabaseConnection() {
  const { error } = await supabase
    .from("multiplayer_rooms")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection test:", error.message);
    return false;
  }

  console.log("Supabase connection successful!");
  return true;
}
