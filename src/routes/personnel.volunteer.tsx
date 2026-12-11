import { createFileRoute } from "@tanstack/react-router";

import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { SiteShell } from "@/components/site/SiteShell";
import { volunteerForm } from "@/lib/forms/volunteer";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/personnel/volunteer")({
  head: () => pageHead("Camp Volunteer Security Form", "Volunteer to support security arrangements during the annual camp."),
  component: Page,
});

function Page() {
  return (
    <SiteShell>
      <MultiStepForm config={volunteerForm} />
    </SiteShell>
  );
}
