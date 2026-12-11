import { createFileRoute } from "@tanstack/react-router";

import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { SiteShell } from "@/components/site/SiteShell";
import { regularizationForm } from "@/lib/forms/regularization";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/personnel/regularization")({
  head: () => pageHead("Personnel Regularization", "For existing Academy Guards-associated personnel to formally document their details."),
  component: Page,
});

function Page() {
  return (
    <SiteShell>
      <MultiStepForm config={regularizationForm} />
    </SiteShell>
  );
}
