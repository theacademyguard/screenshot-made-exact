import { describe, expect, it } from "vitest";

import { permissions } from "@/lib/admin/data";

describe("admin role permissions", () => {
  it("limits camp date management to super administrators", () => {
    expect(permissions["Super Administrator"].manageCampDates).toBe(true);
    expect(permissions["Reviewing Officer"].manage).toBe(true);
    expect(permissions["Reviewing Officer"].manageCampDates).toBe(false);
    expect(permissions["Read-only Officer"].manageCampDates).toBe(false);
  });
});
