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
          "mt-4 text-3xl font-extrabold leading-tight sm:text-4xl",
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
    <section className="border-b-4 border-brand-red bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <Eyebrow onDark>{eyebrow}</Eyebrow>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
          {title}
        </h1>
        {children && (
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
            {children}
          </p>
        )}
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
            className="flex flex-col border border-border border-t-4 border-t-primary bg-card p-7"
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
