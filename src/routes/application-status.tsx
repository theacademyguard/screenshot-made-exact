import { createFileRoute } from "@tanstack/react-router";
import { Search, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/blocks";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSupabaseConfig } from "@/lib/supabase";

export const Route = createFileRoute("/application-status")({
  head: () =>
    pageHead(
      "Check Application Status",
      "Check the progress of your Academy Guards application using your reference number.",
      true,
    ),
  component: ApplicationStatus,
});

const input =
  "mt-2 block min-h-12 w-full border border-input bg-background px-3 py-3 text-base uppercase tracking-wider outline-hidden transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30 sm:text-sm";

const statusCopy: Record<string, { label: string; message: string }> = {
  submitted: {
    label: "Submitted",
    message: "Your application has been received and is awaiting review.",
  },
  under_review: {
    label: "Under Review",
    message: "Your application is being reviewed. No further action is needed right now.",
  },
  shortlisted: {
    label: "Additional Information Required",
    message: `Please contact Academy Guards on ${site.phone} and quote your reference number.`,
  },
  approved: {
    label: "Approved",
    message:
      "Your application has been approved. Academy Guards will share any next steps separately.",
  },
  rejected: {
    label: "Not Approved",
    message: `For questions, contact Academy Guards on ${site.phone} and quote your reference number.`,
  },
  withdrawn: {
    label: "Withdrawn",
    message: `For questions, contact Academy Guards on ${site.phone} and quote your reference number.`,
  },
  completed: {
    label: "Completed",
    message: "Your application process has been completed.",
  },
};

function ApplicationStatus() {
  const [reference, setReference] = useState("");
  const [status, setStatus] = useState<{ label: string; message: string } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    setError("");
    setLoading(true);

    try {
      const supabaseConfig = getSupabaseConfig();
      const response = await fetch(`${supabaseConfig.url}/functions/v1/check-application-status`, {
        method: "POST",
        headers: {
          apikey: supabaseConfig.anonKey,
          Authorization: `Bearer ${supabaseConfig.anonKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reference: reference.trim().toUpperCase() }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        status?: unknown;
        error?: unknown;
      };
      const currentStatus =
        typeof result.status === "string" ? statusCopy[result.status] : undefined;
      if (!response.ok || !currentStatus) {
        throw new Error(
          response.status === 429
            ? "Too many attempts. Please wait a few minutes before trying again."
            : typeof result.error === "string"
              ? result.error
              : "We could not check that reference. Please try again.",
        );
      }

      setStatus(currentStatus);
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? "We couldn't connect to the status service. Please try again later."
          : requestError instanceof Error
            ? requestError.message
            : "We could not check that reference. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteShell>
      <PageHero eyebrow="Application Status" title="Check your application progress">
        Enter the reference number you received after submitting your application. We will only
        display its current status.
      </PageHero>
      <section className="site-reveal mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="border border-border bg-card p-6 sm:p-9">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-red">
                Secure lookup
              </p>
              <h2 className="mt-1 font-heading text-xl font-extrabold text-primary sm:text-2xl">
                Application lookup
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Your reference number is private. Do not share it with anyone you do not trust.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-7" aria-busy={loading}>
            <label htmlFor="application-reference" className="text-sm font-semibold">
              Reference number
            </label>
            <input
              id="application-reference"
              name="reference"
              autoComplete="off"
              required
              maxLength={32}
              value={reference}
              onChange={(event) => {
                setReference(event.target.value);
                setStatus(null);
                setError("");
              }}
              placeholder="AG-REC-20261211-ABC234"
              className={input}
            />
            {error && (
              <p role="alert" className="mt-3 text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              className="mt-5"
              disabled={loading || !reference.trim()}
            >
              <Search aria-hidden />
              {loading ? "Checking…" : "Check status"}
            </Button>
          </form>

          {status && (
            <div role="status" className="mt-7 border-l-4 border-success bg-muted p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Current status
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-primary">{status.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">{status.message}</p>
            </div>
          )}
        </div>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Having trouble? Call{" "}
          <a href={site.phoneHref} className="font-semibold text-primary hover:underline">
            {site.phone}
          </a>{" "}
          and quote your reference number.
        </p>
      </section>
    </SiteShell>
  );
}
