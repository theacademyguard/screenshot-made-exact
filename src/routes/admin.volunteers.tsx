import { createFileRoute } from "@tanstack/react-router";

import { SubmissionsModule } from "@/components/admin/SubmissionsModule";

export const Route = createFileRoute("/admin/volunteers")({ component: Page });

function Page() {
  return (
    <SubmissionsModule
      category="volunteer"
      title="Camp Volunteers"
      description="Volunteers for the annual camp only. Approval here does not confer membership."
    />
  );
}
