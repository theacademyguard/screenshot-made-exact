import type { FormConfig } from "./engine";
import { anyExceptNone, confirm, COUNTRIES, doc, GENDERS, is, MARITAL, notices, photo, STATES, text, yesNo } from "./shared";

// Mirrors the 18 sections (A–R) of the Academy Guards Recruitment Application Form.
const consented = is("healthConsent", "I consent");
const anyYes = (v: Record<string, unknown>) => ["convicted", "dismissed", "underInvestigation"].some((k) => v[k] === "Yes");

export const recruitmentForm: FormConfig = {
  key: "recruitment",
  prefix: "REC",
  title: "Recruitment Application",
  eyebrow: "Recruitment",
  intro: "For individuals interested in becoming members of Academy Guards. This is not the form for existing personnel or camp volunteers.",
  steps: [
    {
      letter: "A", title: "Applicant Declaration",
      notice: {
        title: "Welcome to the Academy Guards Recruitment Exercise",
        paragraphs: [
          "We are committed to recruiting disciplined, trustworthy, service-oriented and community-minded individuals. Before completing this application, please note that:",
          "• Completing this form does not guarantee employment or appointment.",
          "• Providing false information may result in disqualification or dismissal.",
          "• Information provided will be processed in accordance with the Academy Guards Data Protection Policy and applicable laws.",
          "• Successful applicants may undergo background verification and training.",
        ],
      },
      fields: [confirm("declRead", "I have read and understood the above statement.")],
    },
    {
      letter: "B", title: "Data Processing Consent", notice: notices.recruitment,
      fields: [
        confirm("consentRead", "I confirm that I have read and understood the Data Processing Consent Notice."),
        confirm("consentProcess", "I consent to Academy Guards collecting and processing my personal information for recruitment, verification, training, deployment, and other lawful organizational purposes."),
      ],
    },
    {
      letter: "C", title: "Personal Information",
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
        { name: "email", label: "Email address", type: "email", required: true },
        { name: "identificationType", label: "Means of identification", type: "select", required: true, options: ["NIN", "Voter’s Card", "Driver’s Licence", "International Passport", "Other"] },
        { name: "identificationDetails", label: "Identification number / details", type: "text", required: true, wide: true, showIf: (v) => typeof v["identificationType"] === "string" && v["identificationType"] !== "", help: "Enter the number or identifying details shown on the document you selected. No upload is required." },
      ],
    },
    {
      letter: "D", title: "Next of Kin",
      fields: [
        text("kinName", "Full name"), text("kinRelationship", "Relationship"),
        { name: "kinPhone", label: "Phone number", type: "tel", required: true },
        { name: "kinAddress", label: "Residential address", type: "textarea", required: true },
      ],
    },
    {
      letter: "E", title: "Marital Status",
      fields: [
        { name: "maritalStatus", label: "Marital status", type: "radio", required: true, options: MARITAL },
        text("spouseName", "Spouse name", true, { showIf: is("maritalStatus", "Married") }),
        { name: "children", label: "Number of children", type: "number", required: true, showIf: is("maritalStatus", "Married") },
      ],
    },
    {
      letter: "F", title: "Educational Background",
      fields: [
        { name: "highestQualification", label: "Highest qualification", type: "select", required: true, options: ["Primary", "Secondary", "OND", "HND", "Bachelor's Degree", "Master's Degree", "PhD", "Islamic Education", "Other"] },
        text("otherQualification", "Please specify", true, { showIf: is("highestQualification", "Other") }),
        text("institution", "Institution attended"),
        text("course", "Course of study", false),
        { name: "yearCompleted", label: "Year completed", type: "text", required: true },
        doc("eduCertificates", "Certificates upload", false, "Your highest educational certificate. JPG, PNG or PDF, up to 5 MB."),
      ],
    },
    {
      letter: "G", title: "Professional Qualifications",
      fields: [
        { name: "qualifications", label: "Select any you hold", type: "checkboxGroup", options: ["Security Training", "First Aid", "Fire Safety", "ICT Certification", "Driving Licence"] },
        { name: "otherCertifications", label: "Other certifications", type: "textarea" },
        doc("profCertificates", "Upload certificates", false),
      ],
    },
    {
      letter: "H", title: "Employment History",
      fields: [
        { name: "employmentStatus", label: "Current employment status", type: "select", required: true, options: ["Employed", "Self-employed", "Unemployed", "Student", "Retired"] },
        text("previousEmployer", "Previous employer", false),
        text("positionHeld", "Position held", false),
        { name: "yearsExperience", label: "Years of experience", type: "number" },
        { name: "reasonForLeaving", label: "Reason for leaving", type: "textarea" },
      ],
    },
    {
      letter: "I", title: "Health Information",
      description: "Health information is sensitive personal data. It is used only to assess fitness for security duties and to respond in a medical emergency, and is visible only to specifically authorised administrators.",
      fields: [
        { name: "healthConsent", label: "Do you give separate, explicit consent for Academy Guards to process the health information in this section?", type: "radio", required: true, options: ["I consent", "I do not consent"], help: "If you do not consent, no health questions will be asked. Academy Guards may contact you about fitness assessment." },
        yesNo("medicalCondition", "Do you have any medical condition?", { showIf: consented }),
        { name: "medicalDetails", label: "Please give details", type: "textarea", required: true, showIf: (v) => consented(v) && v["medicalCondition"] === "Yes" },
        yesNo("disability", "Do you have any disability?", { showIf: consented }),
        { name: "disabilityDetails", label: "Please give details", type: "textarea", required: true, showIf: (v) => consented(v) && v["disability"] === "Yes" },
        { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Not known"], showIf: consented },
        { name: "genotype", label: "Genotype", type: "select", options: ["AA", "AS", "AC", "SS", "SC", "Not known"], showIf: consented },
        yesNo("physicallyFit", "Are you physically fit for security duties?", { showIf: consented }),
      ],
    },
    {
      letter: "J", title: "Security Background",
      fields: [
        { name: "served", label: "Have you ever served in:", type: "checkboxGroup", required: true, options: ["Nigerian Armed Forces", "Nigeria Police Force", "NSCDC", "FRSC", "Vigilante", "Private Security Company", "None"] },
        { name: "servedDetails", label: "Provide details", type: "textarea", required: true, showIf: anyExceptNone("served"), help: "Organisation, role or rank, and period of service." },
      ],
    },
    {
      letter: "K", title: "Character & Background",
      fields: [
        yesNo("convicted", "Have you ever been convicted of any criminal offence?"),
        yesNo("dismissed", "Have you ever been dismissed from any employment?"),
        yesNo("underInvestigation", "Are you currently under investigation by any law enforcement agency?"),
        { name: "characterExplain", label: "Explain", type: "textarea", required: true, showIf: anyYes },
      ],
    },
    {
      letter: "L", title: "Religious & Community Information",
      fields: [
        text("academyBranch", "Branch of The Academy", false), text("mosque", "Mosque", false),
        text("community", "Community", false),
        { name: "yearsMembership", label: "Years of membership", type: "number" },
        text("academyPosition", "Current position in The Academy (if any)", false, { wide: true }),
      ],
    },
    {
      letter: "M", title: "Skills & Competencies",
      fields: [
        { name: "skills", label: "Select all that apply", type: "checkboxGroup", options: ["Leadership", "Communication", "Conflict Resolution", "Computer Skills", "Driving", "Surveillance", "Investigation", "Crowd Control", "Intelligence Gathering", "Report Writing", "First Aid", "Fire Fighting", "Self Defence", "Event Security", "Patrol Operations"] },
        { name: "otherSkills", label: "Other skills", type: "textarea" },
      ],
    },
    {
      letter: "N", title: "Availability",
      fields: [
        text("deploymentArea", "Preferred deployment area", true, { wide: true }),
        { name: "canWork", label: "Can you work:", type: "checkboxGroup", required: true, options: ["Day Shift", "Night Shift", "Weekends", "Holidays"] },
        { name: "owns", label: "Do you own:", type: "checkboxGroup", options: ["Smartphone", "Motorcycle", "Vehicle"] },
      ],
    },
    {
      letter: "O", title: "References", description: "Provide two people who know you well and can speak to your character.",
      fields: [
        text("ref1Name", "Reference 1 — Name"), text("ref1Occupation", "Reference 1 — Occupation"),
        { name: "ref1Phone", label: "Reference 1 — Phone", type: "tel", required: true },
        text("ref1Relationship", "Reference 1 — Relationship"),
        text("ref2Name", "Reference 2 — Name"), text("ref2Occupation", "Reference 2 — Occupation"),
        { name: "ref2Phone", label: "Reference 2 — Phone", type: "tel", required: true },
        text("ref2Relationship", "Reference 2 — Relationship"),
      ],
    },
    {
      letter: "P", title: "Motivation",
      fields: [
        { name: "whyJoin", label: "Why do you want to join Academy Guards?", type: "textarea", required: true },
        { name: "valuesBring", label: "What values do you believe you will bring?", type: "textarea", required: true },
        { name: "leadershipExample", label: "Describe a situation where you demonstrated leadership or integrity.", type: "textarea", required: true },
      ],
    },
    {
      letter: "Q", title: "Document Uploads",
      description: "Your passport photograph was collected in Section C, and certificates in Sections F and G. Upload any additional supporting documents here, if applicable.",
      fields: [
        doc("cv", "Curriculum Vitae (CV)", false),
        doc("guarantorLetter", "Guarantor letter (if required)", false),
      ],
    },
    {
      letter: "R", title: "Final Declaration",
      notice: {
        title: "Declaration",
        paragraphs: [
          "I hereby declare that all information provided in this application is true, complete, and accurate to the best of my knowledge.",
          "I understand that providing false information may lead to disqualification or termination of my appointment.",
          "I authorize Academy Guards to verify the information provided where necessary.",
        ],
      },
      fields: [
        confirm("finalAgree", "I agree"),
        text("signature", "Signature (type full name)"),
        { name: "signedDate", label: "Date", type: "date", required: true, pastOnly: true },
      ],
    },
  ],
};
