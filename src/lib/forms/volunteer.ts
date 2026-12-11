import type { FormConfig } from "./engine";
import { confirm, doc, GENDERS, nin, notices, photo, text } from "./shared";

// Event-specific and deliberately short: no experience, CV or certificate questions.
export function createVolunteerForm(days: readonly string[]): FormConfig {
  return {
    key: "volunteer",
    prefix: "VOL",
    title: "Camp Volunteer Security Form",
    eyebrow: "Volunteer Service",
    intro:
      "For individuals volunteering to support security during the annual camp only. Volunteering does not confer permanent membership of Academy Guards.",
    steps: [
      {
        letter: "A",
        title: "Personal Information",
        fields: [
          text("fullName", "Full name", true, { wide: true }),
          photo("passportPhoto", "Recent passport photograph"),
          { name: "gender", label: "Gender", type: "select", required: true, options: GENDERS },
          { name: "dob", label: "Date of birth", type: "date", required: true, pastOnly: true },
          { name: "phone", label: "Phone number", type: "tel", required: true },
          { name: "whatsapp", label: "WhatsApp number", type: "tel", required: true },
          { name: "email", label: "Email address", type: "email", help: "Optional." },
          { name: "address", label: "Residential address", type: "textarea", required: true },
          text("community", "Branch, mosque or community"),
          nin,
        ],
      },
      {
        letter: "B",
        title: "Emergency Contact",
        fields: [
          text("emergencyName", "Full name"),
          text("emergencyRelationship", "Relationship"),
          { name: "emergencyPhone", label: "Phone number", type: "tel", required: true },
        ],
      },
      {
        letter: "C",
        title: "Camp Availability",
        ...(days.length === 0
          ? {
              description:
                "Camp dates have not yet been announced. Tell us which days you expect to be available; you will be contacted once dates are confirmed.",
            }
          : {}),
        fields: [
          days.length > 0
            ? {
                name: "campDays",
                label: "Available camp days",
                type: "checkboxGroup",
                required: true,
                options: days,
              }
            : {
                name: "campDays",
                label: "Available camp days",
                type: "radio",
                required: true,
                options: ["All camp days", "Some camp days"],
              },
          {
            name: "duty",
            label: "Duty preference",
            type: "radio",
            required: true,
            options: ["Day duty", "Night duty", "Both"],
          },
          {
            name: "restrictions",
            label: "Availability restrictions",
            type: "textarea",
            help: "Optional.",
          },
        ],
      },
      {
        letter: "D",
        title: "Identification and Documents",
        fields: [
          doc("idDocument", "Valid means of identification", true),
          doc(
            "supportingDocument",
            "Other supporting document",
            false,
            "Optional. JPG, PNG or PDF, up to 5 MB.",
          ),
        ],
      },
      {
        letter: "E",
        title: "Declaration",
        notice: notices.volunteer,
        fields: [
          confirm(
            "declAccurate",
            "I declare that the information I have provided is true and accurate, and I consent to its use as described in the notice above.",
          ),
          confirm(
            "declCampOnly",
            "I acknowledge that this volunteer service is specific to the annual camp.",
          ),
          confirm(
            "declNoMembership",
            "I acknowledge that volunteering does not automatically confer permanent membership of Academy Guards.",
          ),
          confirm(
            "declDiscipline",
            "I agree to follow instructions, discipline and operational guidelines throughout the camp.",
          ),
        ],
      },
    ],
  };
}

export const volunteerForm = createVolunteerForm([]);
