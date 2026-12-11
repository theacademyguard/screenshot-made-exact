import { createFileRoute } from "@tanstack/react-router";

import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { SiteShell } from "@/components/site/SiteShell";
import { createVolunteerForm } from "@/lib/forms/volunteer";
import { pageHead } from "@/lib/seo";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/personnel/volunteer")({
  head: () =>
    pageHead(
      "Camp Volunteer Security Form",
      "Volunteer to support security arrangements during the annual camp.",
    ),
  component: Page,
});

function Page() {
  const [days, setDays] = useState<string[]>([]);
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    void (async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from("camp_dates")
          .select("camp_date")
          .order("camp_date", { ascending: true });
        if (error) throw error;
        setDays((data ?? []).map((row) => row.camp_date));
      } catch (error) {
        console.error("Could not load camp dates.", error);
      }
    })();
  }, []);
  return (
    <SiteShell>
      <MultiStepForm config={createVolunteerForm(days)} />
    </SiteShell>
  );
}
