import { createFileRoute } from "@tanstack/react-router";

import { SubmissionsModule } from "@/components/admin/SubmissionsModule";

export const Route = createFileRoute("/admin/regularization")({ component: Page });

function Page() {
  return (
    <SubmissionsModule
      category="regularization"
      title="Personnel Regularization"
      description="Submissions from existing personnel documenting their details. Kept separate from recruitment."
    />
  );
}
