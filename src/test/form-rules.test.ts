import { describe, expect, it } from "vitest";

import { makeReference, toggleOption, validateField, validateStep, visibleFields, type FormConfig, type Step } from "@/lib/forms/engine";
import { recruitmentForm } from "@/lib/forms/recruitment";
import { regularizationForm } from "@/lib/forms/regularization";
import { volunteerForm } from "@/lib/forms/volunteer";

const today = "2026-12-11";
const forms: FormConfig[] = [recruitmentForm, regularizationForm, volunteerForm];
const allFields = (f: FormConfig) => f.steps.flatMap((s) => s.fields);
const stepOf = (f: FormConfig, title: string): Step => {
  const s = f.steps.find((x) => x.title === title);
  if (!s) throw new Error(`missing step ${title}`);
  return s;
};

describe("application form rules", () => {
  it("requires an 11-digit NIN on all three forms", () => {
    for (const f of forms) {
      const nin = allFields(f).find((x) => x.name === "nin");
      expect(nin?.required).toBe(true);
      if (!nin) continue;
      expect(validateField(nin, "", today)).not.toBeNull();
      expect(validateField(nin, "1234567890", today)).not.toBeNull();
      expect(validateField(nin, "12345678901", today)).toBeNull();
    }
  });

  it("requires a passport photograph on all three forms", () => {
    for (const f of forms) expect(allFields(f).find((x) => x.name === "passportPhoto")?.required).toBe(true);
  });

  it("keeps the recruitment form's 18 sections A to R", () => {
    expect(recruitmentForm.steps.map((s) => s.letter).join("")).toBe("ABCDEFGHIJKLMNOPQR");
  });

  it("leaves consent boxes unticked and blocks progress until ticked", () => {
    const step = stepOf(recruitmentForm, "Data Processing Consent");
    expect(Object.keys(validateStep(step, {}, today))).toEqual(["consentRead", "consentProcess"]);
    expect(validateStep(step, { consentRead: true, consentProcess: true }, today)).toEqual({});
  });

  it("asks health questions only after separate explicit consent", () => {
    const step = stepOf(recruitmentForm, "Health Information");
    expect(visibleFields(step, { healthConsent: "I do not consent" }).map((f) => f.name)).toEqual(["healthConsent"]);
    expect(visibleFields(step, { healthConsent: "I consent" }).length).toBeGreaterThan(1);
  });

  it("asks for spouse details only where applicable in regularization", () => {
    const step = stepOf(regularizationForm, "Marital Information");
    expect(validateStep(step, { maritalStatus: "Single" }, today)).toEqual({});
    expect(Object.keys(validateStep(step, { maritalStatus: "Married" }, today))).toEqual(["spouseName", "children"]);
  });

  it("asks for organisation and rank only when an affiliation is selected", () => {
    const step = stepOf(regularizationForm, "Security, Military and Paramilitary Affiliation");
    expect(validateStep(step, { affiliation: ["None"] }, today)).toEqual({});
    expect(Object.keys(validateStep(step, { affiliation: ["Nigerian Army"] }, today))).toEqual(["affiliationOrg", "affiliationRank"]);
    expect(toggleOption(["Nigerian Army"], "None")).toEqual(["None"]);
  });

  it("keeps the volunteer form shorter than recruitment and free of CV or experience questions", () => {
    expect(volunteerForm.steps.length).toBeLessThan(recruitmentForm.steps.length);
    const labels = allFields(volunteerForm).map((f) => f.label.toLowerCase()).join(" | ");
    expect(labels).not.toMatch(/cv|curriculum|experience|certificate/);
  });

  it("does not ask regularization personnel for service history or appointment letters", () => {
    const labels = allFields(regularizationForm).map((f) => f.label.toLowerCase()).join(" | ");
    expect(labels).not.toMatch(/service history|appointment letter|previous assignment/);
  });

  it("generates a reference per form type", () => {
    expect(makeReference("VOL", new Date("2026-12-11T10:00:00Z"), () => 0)).toBe("AG-VOL-20261211-AAAAAA");
  });
});
