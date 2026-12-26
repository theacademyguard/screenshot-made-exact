import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Pencil,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  ageFromDob,
  isEmpty,
  isFile,
  makeReference,
  maskNin,
  toggleOption,
  validateStep,
  visibleFields,
  type Field,
  type FormConfig,
  type Value,
  type Values,
} from "@/lib/forms/engine";
import { site } from "@/lib/site";
import { getSupabaseConfig } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const control =
  "block min-h-12 w-full border border-input bg-background px-3 py-3 text-base outline-hidden transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30 aria-invalid:border-destructive sm:text-sm";
const todayIso = () => new Date().toISOString().slice(0, 10);
const isWide = (f: Field) =>
  f.wide || ["textarea", "radio", "checkbox", "checkboxGroup", "file"].includes(f.type);

function display(field: Field, value: Value | undefined, values: Values): string {
  if (field.type === "age") {
    const age = ageFromDob(values[field.ageFrom ?? "dob"], todayIso());
    return age === null ? "—" : `${age} years`;
  }
  if (isEmpty(value)) return "—";
  if (field.type === "checkbox") return "Confirmed";
  if (field.type === "nin" && typeof value === "string") return maskNin(value);
  if (isFile(value)) return value.name;
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

function FieldControl({
  field,
  value,
  values,
  error,
  onChange,
}: {
  field: Field;
  value: Value | undefined;
  values: Values;
  error: string | undefined;
  onChange: (v: Value) => void;
}) {
  const id = `f-${field.name}`;
  const describedBy =
    [field.help ? `${id}-help` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") ||
    undefined;
  const aria = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  } as const;
  const star = field.required ? (
    <span className="text-brand-red" aria-hidden>
      {" "}
      *
    </span>
  ) : null;
  const str = typeof value === "string" ? value : "";
  const help = field.help ? (
    <p id={`${id}-help`} className="mt-1.5 text-xs text-muted-foreground">
      {field.help}
    </p>
  ) : null;
  const err = error ? (
    <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
      {error}
    </p>
  ) : null;
  const wrap = cn(isWide(field) && "sm:col-span-2");

  if (field.type === "checkbox") {
    return (
      <div className={wrap}>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            {...aria}
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-primary"
          />
          <span>
            {field.label}
            {star}
          </span>
        </label>
        {err}
      </div>
    );
  }

  if (field.type === "radio" || field.type === "checkboxGroup") {
    const list = Array.isArray(value) ? value : [];
    return (
      <fieldset className={wrap} aria-describedby={describedBy}>
        <legend className="text-sm font-semibold text-foreground">
          {field.label}
          {star}
        </legend>
        <div id={id} tabIndex={-1} className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {(field.options ?? []).map((o) => {
            const checked = field.type === "radio" ? value === o : list.includes(o);
            return (
              <label
                key={o}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center gap-3 border px-3 py-3 text-sm transition-colors hover:border-primary",
                  checked ? "border-primary bg-accent font-medium" : "border-input bg-background",
                )}
              >
                <input
                  type={field.type === "radio" ? "radio" : "checkbox"}
                  name={field.name}
                  checked={checked}
                  className="size-4 shrink-0 accent-primary"
                  onChange={() => onChange(field.type === "radio" ? o : toggleOption(list, o))}
                />
                {o}
              </label>
            );
          })}
        </div>
        {help}
        {err}
      </fieldset>
    );
  }

  if (field.type === "file") {
    const file = isFile(value) ? value : null;
    return (
      <div className={wrap}>
        <p className="text-sm font-semibold text-foreground">
          {field.label}
          {star}
        </p>
        {file ? (
          <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border border-input p-3">
            {file.previewUrl ? (
              <img
                src={file.previewUrl}
                alt={`Preview of ${field.label}`}
                className="size-16 object-cover"
              />
            ) : (
              <span className="flex size-16 items-center justify-center bg-muted">
                <FileText className="size-7 text-muted-foreground" aria-hidden />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange(null)}>
              <X aria-hidden /> Remove
            </Button>
          </div>
        ) : (
          <label
            htmlFor={id}
            className={cn(
              "mt-2 flex min-h-16 cursor-pointer items-center gap-3 border border-dashed px-4 py-5 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-muted hover:text-primary",
              error ? "border-destructive" : "border-input",
            )}
          >
            <Upload className="size-5 shrink-0" aria-hidden /> Choose a file to upload
          </label>
        )}
        <input
          type="file"
          {...aria}
          className="sr-only"
          accept={(field.accept ?? []).join(",")}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f)
              onChange({
                name: f.name,
                size: f.size,
                type: f.type,
                file: f,
                previewUrl: f.type.startsWith("image/") ? URL.createObjectURL(f) : null,
              });
          }}
        />
        {help}
        {err}
      </div>
    );
  }

  return (
    <div className={wrap}>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {field.label}
        {star}
      </label>
      <div className="mt-1.5">
        {field.type === "age" ? (
          <input
            id={id}
            readOnly
            tabIndex={-1}
            value={display(field, null, values).replace("—", "")}
            placeholder="Calculated from date of birth"
            className={cn(control, "bg-muted text-muted-foreground")}
          />
        ) : field.type === "textarea" ? (
          <textarea
            {...aria}
            rows={3}
            maxLength={2000}
            value={str}
            onChange={(e) => onChange(e.target.value)}
            className={control}
          />
        ) : field.type === "select" ? (
          <select
            {...aria}
            value={str}
            onChange={(e) => onChange(e.target.value)}
            className={control}
          >
            <option value="">Select…</option>
            {(field.options ?? []).map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...aria}
            value={str}
            maxLength={field.type === "nin" ? 11 : 200}
            type={field.type === "nin" || field.type === "number" ? "text" : field.type}
            inputMode={field.type === "nin" || field.type === "number" ? "numeric" : undefined}
            autoComplete={field.type === "nin" ? "off" : undefined}
            max={field.type === "date" && field.pastOnly ? todayIso() : undefined}
            onChange={(e) =>
              onChange(
                field.type === "nin" || field.type === "number"
                  ? e.target.value.replace(/\D/g, "")
                  : e.target.value,
              )
            }
            className={control}
          />
        )}
      </div>
      {help}
      {err}
    </div>
  );
}

export function MultiStepForm({ config }: { config: FormConfig }) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(config.steps.flatMap((s) => s.fields.filter((f) => f.defaultValue !== undefined).map((f) => [f.name, f.defaultValue]))));
  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<"form" | "review" | "done">("form");
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const startedAt = useRef(Date.now());
  const top = useRef<HTMLDivElement>(null);
  const total = config.steps.length;
  const step = config.steps[index] ?? config.steps[0];

  const scrollTop = () =>
    requestAnimationFrame(() =>
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  const goTo = (i: number) => {
    setIndex(i);
    setReached((r) => Math.max(r, i));
    setErrors({});
    setPhase("form");
    scrollTop();
  };
  const set = (name: string, v: Value) => {
    setValues((prev) => ({ ...prev, [name]: v, ...(name === "nationality" ? { stateOfOrigin: "", lga: "", stateProvince: "", cityOfOrigin: "" } : {}) }));
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const next = () => {
    if (!step) return;
    const found = validateStep(step, values, todayIso());
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = Object.keys(found)[0];
      requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus());
      return;
    }
    if (index === total - 1) {
      setReached(total);
      setErrors({});
      setPhase("review");
      scrollTop();
    } else goTo(index + 1);
  };

  const submit = async () => {
    const today = todayIso();
    for (let i = 0; i < total; i++) {
      const s = config.steps[i];
      if (!s) continue;
      const found = validateStep(s, values, today);
      if (Object.keys(found).length > 0) {
        goTo(i);
        setErrors(found);
        return;
      }
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const supabaseConfig = getSupabaseConfig();
      const payload: Record<string, unknown> = {
        _formType: config.key,
        _startedAt: startedAt.current,
        _website: "",
      };
      const body = new FormData();

      for (const [key, value] of Object.entries(values)) {
        if (isFile(value)) {
          if (value.file) body.append(`file:${key}`, value.file, value.name);
        } else {
          payload[key] = value;
        }
      }

      body.append("payload", JSON.stringify(payload));

      const response = await fetch(`${supabaseConfig.url}/functions/v1/submit-application`, {
        method: "POST",
        headers: {
          apikey: supabaseConfig.anonKey,
          Authorization: `Bearer ${supabaseConfig.anonKey}`,
        },
        body,
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true || typeof result.reference !== "string") {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "We could not submit your application. Please try again.",
        );
      }

      setReference(result.reference);
      setPhase("done");
      scrollTop();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Submission failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!step) return null;
  const percent = phase === "form" ? Math.round(((index + 1) / total) * 100) : 100;

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-primary-foreground/15 bg-primary text-primary-foreground">
        <div
          className="absolute inset-y-0 right-0 hidden w-[26%] border-l border-brand-red/70 bg-navy-deep/40 lg:block"
          aria-hidden
        />
        <div className="relative mx-auto max-w-[88rem] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-primary-foreground/80">
            <span className="h-0.5 w-8 bg-brand-red" aria-hidden />
            {config.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-heading text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
            {config.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
            {config.intro}
          </p>
        </div>
      </section>

      <div
        ref={top}
        className="mx-auto max-w-[88rem] scroll-mt-32 px-4 py-10 sm:px-6 lg:px-10 lg:py-14"
      >
        {phase === "done" ? (
          <div
            role="status"
            className="mx-auto max-w-2xl border border-border border-t-2 border-t-success bg-card p-8 text-center sm:p-10"
          >
            <CheckCircle2 className="mx-auto size-14 text-success" aria-hidden />
            <h2 className="mt-4 text-2xl font-extrabold text-primary">Submission complete</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please keep your reference number for future enquiries.
            </p>
            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Reference number
            </p>
            <p
              data-testid="reference"
              className="mt-1 text-2xl font-extrabold tracking-wider text-primary"
            >
              {reference}
            </p>
            <p className="mt-6 border-l-4 border-warning bg-muted p-4 text-left text-sm leading-relaxed text-foreground/85">
              Your application has been securely received. Keep your reference number for future
              enquiries. For assistance, contact {site.phone}.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              You can use this reference to{" "}
              <Link to="/application-status" className="font-semibold text-primary hover:underline">
                check your application status
              </Link>
              .
            </p>
            <Button asChild className="mt-6" variant="outline">
              <Link to="/personnel">Back to Personnel &amp; Applications</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
            <aside className="rounded-sm bg-muted p-4 sm:p-5 lg:bg-transparent lg:p-0">
              <div className="lg:sticky lg:top-36">
                <p className="font-heading text-sm font-bold text-primary" aria-live="polite">
                  {phase === "review" ? "Review your answers" : `Section ${index + 1} of ${total}`}
                </p>
                <div
                  className="mt-3 h-2 bg-secondary"
                  role="progressbar"
                  aria-label="Form progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                >
                  <div
                    className="h-full bg-brand-red transition-[width] duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <ol className="mt-5 hidden max-h-[60vh] space-y-0.5 overflow-y-auto lg:block">
                  {config.steps.map((s, i) => {
                    const current = phase === "form" && i === index;
                    const done = i < reached && !current;
                    return (
                      <li key={s.letter}>
                        <button
                          type="button"
                          disabled={i > reached}
                          onClick={() => goTo(i)}
                          aria-current={current ? "step" : undefined}
                          className={cn(
                            "flex w-full items-center gap-3 px-2 py-1.5 text-left text-[13px]",
                            current
                              ? "bg-primary font-semibold text-primary-foreground"
                              : "text-foreground/80 enabled:hover:bg-accent disabled:text-muted-foreground/60",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center border text-[11px] font-bold",
                              current
                                ? "border-primary-foreground"
                                : done
                                  ? "border-success bg-success text-primary-foreground"
                                  : "border-input",
                            )}
                          >
                            {done ? <Check className="size-3.5" aria-hidden /> : s.letter}
                          </span>
                          <span className="truncate">{s.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </aside>

            {phase === "review" ? (
              <div className="border border-border bg-card p-6 sm:p-8">
                <h2 className="text-2xl font-extrabold text-primary">Review before you submit</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Check each section. Use “Edit” to make changes — your other answers are kept.
                </p>
                <div className="mt-6 divide-y divide-border border-y border-border">
                  {config.steps.map((s, i) => (
                    <section key={s.letter} className="py-5">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-bold text-primary">
                          {s.letter}. {s.title}
                        </h3>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => goTo(i)}
                          aria-label={`Edit ${s.title}`}
                        >
                          <Pencil aria-hidden /> Edit
                        </Button>
                      </div>
                      <dl className="mt-3 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
                        {visibleFields(s, values).map((f) => (
                          <div key={f.name} className={cn(isWide(f) && "sm:col-span-2")}>
                            <dt className="text-xs text-muted-foreground">{f.label}</dt>
                            <dd className="font-medium break-words">
                              {display(f, values[f.name], values)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ))}
                </div>
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button type="button" variant="outline" onClick={() => goTo(total - 1)}>
                    <ArrowLeft aria-hidden /> Back
                  </Button>
                  <div className="flex flex-col items-end gap-3">
                    <Button
                      type="button"
                      variant="accent"
                      size="lg"
                      onClick={submit}
                      disabled={submitting}
                    >
                      {submitting ? "Submitting…" : "Submit application"}
                    </Button>
                    {submitError && (
                      <p role="alert" className="max-w-md text-sm font-medium text-destructive">
                        {submitError}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  next();
                }}
                className="border border-border bg-card p-5 sm:p-8 lg:p-9"
              >
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-red">
                  Section {step.letter}
                </p>
                <h2 className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.025em] text-primary sm:text-3xl">
                  {step.title}
                </h2>
                {step.description && (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                )}
                {step.notice && (
                  <div
                    className="mt-5 max-h-72 overflow-y-auto border border-border bg-muted p-5"
                    tabIndex={0}
                    role="region"
                    aria-label={step.notice.title}
                  >
                    <h3 className="text-sm font-bold text-primary">{step.notice.title}</h3>
                    {step.notice.paragraphs.map((p) => (
                      <p key={p} className="mt-2.5 text-sm leading-relaxed text-foreground/85">
                        {p}
                      </p>
                    ))}
                  </div>
                )}
                <p className="mt-5 text-xs text-muted-foreground">
                  Fields marked <span className="text-brand-red">*</span> are required.
                </p>
                <div className="mt-4 grid gap-x-5 gap-y-6 sm:grid-cols-2">
                  {visibleFields(step, values).map((f) => (
                    <FieldControl
                      key={f.name}
                      field={f}
                      value={values[f.name]}
                      values={values}
                      error={errors[f.name]}
                      onChange={(v) => set(f.name, v)}
                    />
                  ))}
                </div>
                {Object.keys(errors).length > 0 && (
                  <p
                    role="alert"
                    className="mt-6 border-l-4 border-destructive bg-muted p-3 text-sm font-medium text-destructive"
                  >
                    Please correct the highlighted fields before continuing.
                  </p>
                )}
                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={index === 0}
                    onClick={() => goTo(index - 1)}
                  >
                    <ArrowLeft aria-hidden /> Previous
                  </Button>
                  <Button type="submit">
                    {index === total - 1 ? "Review answers" : "Save and continue"}{" "}
                    <ArrowRight aria-hidden />
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
