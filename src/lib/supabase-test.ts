import { getSupabaseConfig } from "./supabase";

export interface SupabaseConnectivityResult {
  ok: boolean;
  serviceReachable: boolean;
  databaseReachable: boolean;
  databaseIsProtected: boolean;
  message: string;
}

export async function testSupabaseConnection(): Promise<SupabaseConnectivityResult> {
  try {
    const supabaseConfig = getSupabaseConfig();
    const serviceResponse = await fetch(`${supabaseConfig.url}/auth/v1/health`, {
      headers: {
        apikey: supabaseConfig.anonKey,
        Authorization: `Bearer ${supabaseConfig.anonKey}`,
      },
      cache: "no-store",
    });

    if (!serviceResponse.ok) {
      return {
        ok: false,
        serviceReachable: false,
        databaseReachable: false,
        databaseIsProtected: false,
        message: "The Supabase service did not respond successfully.",
      };
    }

    const databaseResponse = await fetch(
      `${supabaseConfig.url}/rest/v1/branches?select=id&limit=1`,
      {
        headers: {
          apikey: supabaseConfig.anonKey,
          Authorization: `Bearer ${supabaseConfig.anonKey}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (databaseResponse.ok) {
      return {
        ok: true,
        serviceReachable: true,
        databaseReachable: true,
        databaseIsProtected: false,
        message: "Supabase and the database are reachable.",
      };
    }

    const payload = (await databaseResponse.json().catch(() => null)) as {
      code?: string;
      message?: string;
    } | null;
    const protectedResponse =
      databaseResponse.status === 401 ||
      databaseResponse.status === 403 ||
      payload?.code === "42501";

    if (protectedResponse) {
      return {
        ok: true,
        serviceReachable: true,
        databaseReachable: true,
        databaseIsProtected: true,
        message: "Supabase is reachable and direct public table access is protected.",
      };
    }

    return {
      ok: false,
      serviceReachable: true,
      databaseReachable: false,
      databaseIsProtected: false,
      message: "Supabase is reachable, but the database connectivity check was rejected.",
    };
  } catch {
    return {
      ok: false,
      serviceReachable: false,
      databaseReachable: false,
      databaseIsProtected: false,
      message: "Unable to reach the configured Supabase project.",
    };
  }
}
