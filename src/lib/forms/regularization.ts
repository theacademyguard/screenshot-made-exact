import type { FormConfig } from "./engine";
import { anyExceptNone, confirm, COUNTRIES, doc, GENDERS, MARITAL, notices, photo, STATES, text } from "./shared";
import type { Values } from "./engine";

const notSingle = (v: Values) => typeof v["maritalStatus"] === "string" && v["maritalStatus"] !== "" && v["maritalStatus"] !== "Single";

// For existing personnel only: no service history, appointment letters or assignment evidence.
export const regularizationForm: FormConfig = {
  key: "regularization",
  prefix: "REG",
  title: "Personnel Regularization",
  eyebrow: "Personnel Regularization",
  intro: "For individuals already associated with Academy Guards who need their details formally documented. This is not a new application.",
  steps: [
    {
      letter: "A", title: "Personal Information",
      fields: [
        text("fullName", "Full name", true, { wide: true }),
        photo(),
        { name: "gender", label: "Gender", type: "select", required: true, options: GENDERS },
        { name: "dob", label: "Date of birth", type: "date", required: true, pastOnly: true },
        { name: "age", label: "Age", type: "age", ageFrom: "dob" },
        { name: "nationality", label: "Nationality", type: "select", required: true, options: COUNTRIES, defaultValue: "Nigeria" },
        { name: "stateOfOrigin", label: "State of origin", type: "select", required: true, options: STATES, showIf: (v) => v["nationality"] === "Nigeria" },
        text("lga", "Local Government Area", true, { showIf: (v) => v["nationality"] === "Nigeria" }),
        text("stateProvince", "State / Province of origin", true, { showIf: (v) => typeof v["nationality"] === "string" && v["nationality"] !== "" && v["nationality"] !== "Nigeria" }),
        text("cityOfOrigin", "City / District of origin", false, { showIf: (v) => typeof v["nationality"] === "string" && v["nationality"] !== "" && v["nationality"] !== "Nigeria" }),
        { name: "address", label: "Residential address", type: "textarea", required: true },
        { name: "phone", label: "Phone number", type: "tel", required: true },
        { name: "whatsapp", label: "WhatsApp number (optional)", type: "tel", required: false, help: "Leave blank if your phone number is also your WhatsApp number." },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "identificationType", label: "Means of identification (optional)", type: "select", required: false, options: ["NIN", "Voter’s Card", "Driver’s Licence", "International Passport", "Other"] },
        { name: "identificationDetails", label: "Identification number / details (optional)", type: "text", required: false, wide: true, showIf: (v) => typeof v["identificationType"] === "string" && v["identificationType"] !== "", help: "Enter the number or identifying details shown on the document you selected. No upload is required." },
      ],
    },
    {
      letter: "B", title: "Marital Information",
      fields: [
        { name: "maritalStatus", label: "Marital status", type: "radio", required: true, options: MARITAL },
        text("spouseName", "Spouse's full name", true, { showIf: (v) => v["maritalStatus"] === "Married" }),
        { name: "children", label: "Number of children", type: "number", required: true, showIf: notSingle },
      ],
    },
    {
      letter: "C", title: "Organisational Information",
      fields: [
        text("academyBranch", "Branch or unit of The Academy"),
        text("academyPosition", "Current position or responsibility within The Academy"),
        text("associationLength", "Length of association with The Academy", false, { help: "Optional — for example, “6 years”." }),
      ],
    },
    {
      letter: "D", title: "Security, Military and Paramilitary Affiliation",
      fields: [
        {
          name: "affiliation", type: "checkboxGroup", required: true,
          label: "Are you currently a member or serving personnel of any Nigerian Armed Forces, paramilitary organisation or security agency?",
          options: ["Nigerian Army", "Nigerian Navy", "Nigerian Air Force", "Nigeria Police Force", "Nigeria Security and Civil Defence Corps (NSCDC)", "Federal Road Safety Corps (FRSC)", "Nigerian Correctional Service", "Other paramilitary organisation", "Private security agency/company", "None"],
        },
        text("affiliationOrg", "Organisation name", true, { showIf: anyExceptNone("affiliation") }),
        text("affiliationRank", "Current rank/designation", true, { showIf: anyExceptNone("affiliation") }),
        { name: "affiliationDetails", label: "Additional details", type: "textarea", showIf: anyExceptNone("affiliation"), help: "Optional." },
      ],
    },
    {
      letter: "E", title: "Next of Kin",
      fields: [
        text("kinName", "Full name"), text("kinRelationship", "Relationship"),
        { name: "kinPhone", label: "Phone number", type: "tel", required: true },
        { name: "kinAddress", label: "Residential address", type: "textarea", required: true },
      ],
    },
    {
      letter: "F", title: "Additional Supporting Document",
      description: "Your selected means of identification is recorded in Section A. No identity-document upload is required. You may optionally provide another supporting document.",
      fields: [doc("supportingDocument", "Other supporting document", false, "Optional. JPG, PNG or PDF, up to 5 MB.")],
    },
    {
      letter: "G", title: "Declaration and Consent", notice: notices.regularization,
      fields: [
        confirm("declAccurate", "I declare that the information I have provided is true, complete and accurate."),
        confirm("declVerify", "I authorise Academy Guards to carry out any verification necessary."),
        confirm("declConsent", "I consent to the processing of my personal information for personnel regularization, as described in the notice above."),
        confirm("declAgree", "I agree"),
        text("signature", "Signature (type full name)"),
        { name: "signedDate", label: "Date", type: "date", required: true, pastOnly: true },
      ],
    },
  ],
};
