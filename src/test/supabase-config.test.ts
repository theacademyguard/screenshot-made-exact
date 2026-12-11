import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Supabase configuration", () => {
  it("allows routes to load without configuration and reports it when the client is needed", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "");

    const { getSupabaseClient, isSupabaseConfigured } = await import("@/lib/supabase");

    expect(isSupabaseConfigured()).toBe(false);
    expect(() => getSupabaseClient()).toThrow(/VITE_SUPABASE_URL/);
  });
});
