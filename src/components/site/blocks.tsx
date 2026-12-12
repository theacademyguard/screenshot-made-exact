import { Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, HeartHandshake, UserPlus } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { pathways } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, onDark = false }: { children: ReactNode; onDark?: boolean }) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em]",
        onDark ? "text-primary-foreground/80" : "text-brand-red",
      )}
    >
      <span className="h-0.5 w-8 bg-brand-red" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  onDark = false,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  onDark?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <Eyebrow onDark={onDark}>{eyebrow}</Eyebrow>
      <h2
        className={cn(
          "mt-4 max-w-[18ch] text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-4xl",
          onDark ? "text-primary-foreground" : "text-primary",
        )}
      >
        {title}
      </h2>
      {children && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed",
            onDark ? "text-primary-foreground/80" : "text-muted-foreground",
          )}
        >
          {children}
        </p>
      )}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-muted">
      <div className="absolute inset-y-0 right-0 hidden w-[34%] bg-primary lg:block" aria-hidden />
      <div
        className="absolute inset-y-0 right-[34%] hidden w-px bg-brand-red lg:block"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-[88rem] gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_34%] lg:items-center lg:px-10 lg:py-20">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-5 max-w-4xl text-4xl font-extrabold leading-[1.04] tracking-[-0.045em] text-primary sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {children && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {children}
            </p>
          )}
        </div>
        <div className="relative hidden min-h-32 items-end justify-end pr-4 text-right lg:flex">
          <p className="max-w-[16ch] font-heading text-2xl font-bold leading-tight text-primary-foreground xl:text-3xl">
            I Belong To The Struggle,
            <span className="mt-1 block text-primary-foreground/65">
              For The Betterment of Humanity.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

const icons = {
  recruitment: UserPlus,
  regularization: ClipboardCheck,
  volunteer: HeartHandshake,
} as const;

export function PathwayCards() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {pathways.map((p) => {
        const Icon = icons[p.key];
        return (
          <article
            key={p.key}
            className="site-interactive flex flex-col border border-border border-t-2 border-t-primary bg-card p-7 transition-colors hover:border-brand-red"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-12 items-center justify-center bg-primary text-primary-foreground">
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="text-4xl font-extrabold text-border" aria-hidden>
                {p.letter}
              </span>
            </div>
            <h3 className="mt-6 text-xl font-bold text-primary">{p.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
            <p className="mt-4 border-l-2 border-brand-red pl-3 text-xs leading-relaxed text-foreground/80">
              {p.note}
            </p>
            <div className="mt-auto pt-7">
              <Button asChild className="w-full justify-between">
                <Link to={p.to}>
                  {p.cta} <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
