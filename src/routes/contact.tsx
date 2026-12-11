import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/blocks";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSupabaseConfig } from "@/lib/supabase";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact Us", "Contact Academy Guards by phone or email. Lagos, Nigeria."),
  component: Contact,
});

const input =
  "mt-1.5 block w-full border border-input bg-background px-3 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30";

function Contact() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    const form = e.currentTarget;
    const values = new FormData(form);
    try {
      const supabaseConfig = getSupabaseConfig();
      const response = await fetch(`${supabaseConfig.url}/functions/v1/submit-contact`, {
        method: "POST",
        headers: {
          apikey: supabaseConfig.anonKey,
          Authorization: `Bearer ${supabaseConfig.anonKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: values.get("name"),
          phone: values.get("phone"),
          email: values.get("email"),
          subject: values.get("subject"),
          message: values.get("message"),
          website: "",
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };
      if (!response.ok || result.success !== true) {
        throw new Error(result.error ?? "We could not receive your message. Please try again.");
      }
      form.reset();
      setSent(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We could not receive your message. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <SiteShell>
      <PageHero eyebrow="Contact Us" title="Get in touch with Academy Guards">
        Reach us through our official phone line or email address.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h2 className="text-2xl font-extrabold text-primary">Official contact details</h2>
          <ul className="mt-6 divide-y divide-border border border-border">
            <li className="flex items-center gap-4 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                <Phone className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Phone
                </p>
                <a href={site.phoneHref} className="font-semibold text-primary hover:underline">
                  {site.phone}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-4 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                <Mail className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Email
                </p>
                <a
                  href={`mailto:${site.email}`}
                  className="break-all font-semibold text-primary hover:underline"
                >
                  {site.email}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-4 p-5">
              <span className="flex size-11 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                <MapPin className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Location
                </p>
                <p className="font-semibold text-primary">{site.location}</p>
              </div>
            </li>
          </ul>
          <div className="mt-6 flex aspect-video items-center justify-center border border-dashed border-input bg-muted text-center">
            <div>
              <MapPin className="mx-auto size-7 text-muted-foreground" aria-hidden />
              <p className="mt-2 text-sm font-semibold text-primary">Map — Lagos, Nigeria</p>
              <p className="mt-1 px-6 text-xs text-muted-foreground">
                A map will be shown here once the office address is confirmed.
              </p>
            </div>
          </div>
        </div>

        <div className="border border-border border-t-4 border-t-primary bg-card p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold text-primary">Send a message</h2>
          {sent ? (
            <div role="status" className="mt-6 border-l-4 border-warning bg-muted p-5">
              <p className="font-semibold text-primary">Your message has been received.</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Academy Guards will respond using the contact details you provided.
              </p>
              <Button className="mt-4" variant="outline" onClick={() => setSent(false)}>
                Back to the form
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Full name{" "}
                <span className="text-brand-red" aria-hidden>
                  *
                </span>
                <input name="name" required maxLength={100} autoComplete="name" className={input} />
              </label>
              <label className="text-sm font-medium">
                Phone number
                <input
                  name="phone"
                  type="tel"
                  maxLength={20}
                  autoComplete="tel"
                  className={input}
                />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Email address{" "}
                <span className="text-brand-red" aria-hidden>
                  *
                </span>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={255}
                  autoComplete="email"
                  className={input}
                />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Subject{" "}
                <span className="text-brand-red" aria-hidden>
                  *
                </span>
                <input name="subject" required maxLength={150} className={input} />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Message{" "}
                <span className="text-brand-red" aria-hidden>
                  *
                </span>
                <textarea name="message" required rows={6} maxLength={2000} className={input} />
              </label>
              {submitError && (
                <p role="alert" className="text-sm font-medium text-destructive sm:col-span-2">
                  {submitError}
                </p>
              )}
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" variant="accent" disabled={submitting}>
                  {submitting ? "Sending…" : "Send message"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
