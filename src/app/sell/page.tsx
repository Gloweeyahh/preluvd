import { createServerSupabaseClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ListingForm from "./listing-form";

export default async function SellPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  return (
    <main className="sell-page">
      <div className="sell-shell">
        <div className="sell-heading">
          <p className="section-kicker">SELL WITH PRELUVD</p>
          <h1>Give your good finds<br />a new home.</h1>
          <p>
          Your item will be reviewed before it goes live. The platform fee is added on approval.
          </p>
        </div>

        <ListingForm />
      </div>
    </main>
  );
}
