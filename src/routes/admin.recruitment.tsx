import { createFileRoute } from "@tanstack/react-router";

import { SubmissionsModule } from "@/components/admin/SubmissionsModule";

export const Route = createFileRoute("/admin/recruitment")({ component: Page });

function Page() {
  return (
    <SubmissionsModule
      category="recruitment"
      title="Recruitment Applications"
      description="Applications from individuals seeking to become members. No application is approved automatically."
    />
  );
}
