import { createFileRoute } from "@tanstack/react-router";

import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { SiteShell } from "@/components/site/SiteShell";
import { recruitmentForm } from "@/lib/forms/recruitment";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/personnel/recruitment")({
  head: () => pageHead("Recruitment Application", "Apply to become a member of Academy Guards."),
  component: Page,
});

function Page() {
  return (
    <SiteShell>
      <MultiStepForm config={recruitmentForm} />
    </SiteShell>
  );
}
