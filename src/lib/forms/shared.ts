import { DOC_TYPES, IMAGE_TYPES, type Field, type Values } from "./engine";

export const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina",
  "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers",
  "Sokoto", "Taraba", "Yobe", "Zamfara",
] as const;

export const COUNTRIES = ["Nigeria","Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Canada","Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo","Costa Rica","Côte d’Ivoire","Croatia","Cuba","Cyprus","Czechia","Democratic Republic of the Congo","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland","France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana","Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau","Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Türkiye","Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"] as const;

export const GENDERS = ["Male", "Female"] as const;
export const MARITAL = ["Single", "Married", "Divorced", "Widowed"] as const;

export const is = (name: string, value: string) => (v: Values) => v[name] === value;
export const has = (name: string, value: string) => (v: Values) => {
  const x = v[name];
  return Array.isArray(x) && x.includes(value);
};
export const anyExceptNone = (name: string) => (v: Values) => {
  const x = v[name];
  return Array.isArray(x) && x.some((o) => o !== "None");
};

export const text = (name: string, label: string, required = true, extra: Partial<Field> = {}): Field => ({ name, label, type: "text", required, ...extra });
export const yesNo = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "radio", required: true, options: ["Yes", "No"], ...extra });
export const confirm = (name: string, label: string): Field => ({ name, label, type: "checkbox", required: true });
export const photo = (name = "passportPhoto", label = "Passport photograph"): Field => ({
  name, label, type: "file", required: true, accept: IMAGE_TYPES,
  help: "A recent, clear photograph of your face. JPG or PNG, up to 5 MB.",
});
export const doc = (name: string, label: string, required: boolean, help = "JPG, PNG or PDF, up to 5 MB."): Field => ({
  name, label, type: "file", required, accept: DOC_TYPES, help,
});
export const nin: Field = {
  name: "nin", label: "National Identification Number (NIN)", type: "nin", required: true,
  help: "11 digits. Seen only by authorised administrators.",
};

const common = (purpose: string, uses: string, extra: string[] = []) => [
  `This notice is issued by Academy Guards (Data Controller: Academy Guards Central Authority) in line with the Nigeria Data Protection Act (NDPA) 2023 and related regulations. It applies only to ${purpose}.`,
  `Purpose: your personal data is collected and used strictly for ${uses}. It will not be used for unrelated purposes.`,
  ...extra,
  "Sharing: your data will not be sold, rented or commercially exploited. It is accessible only to authorised Academy Guards personnel with a need to see it, or where disclosure is required by law.",
  "Security: access is role-based and restricted. Personal data and any documents submitted are visible only to authorised personnel with a legitimate need to access them, and access is monitored.",
  "Your rights: you may request access to your data, correction of inaccurate data, deletion or restriction of processing (subject to legal limits), and you may withdraw consent at any time through official Academy Guards channels.",
  "Retention: your data is kept only for as long as necessary for the purpose above or as required by law, after which it is securely deleted or anonymised.",
];

export const notices = {
  recruitment: {
    title: "Recruitment Data Processing Consent Notice",
    paragraphs: common(
      "the Academy Guards recruitment exercise",
      "assessing your application, verifying your identity and background, and — if you are successful — training, deployment and other lawful organisational purposes",
      ["Sensitive data: health information is requested in a later section. It is processed only with your separate, explicit consent given in that section, and access to it is further restricted."],
    ),
  },
  regularization: {
    title: "Personnel Regularization Privacy Notice",
    paragraphs: common(
      "the regularization of existing Academy Guards-associated personnel",
      "formally documenting your personnel record, verifying your identity, and maintaining an accurate personnel register",
    ),
  },
  volunteer: {
    title: "Camp Volunteer Privacy Notice",
    paragraphs: common(
      "volunteer security support during the annual camp",
      "identifying volunteers, planning camp security duties, contacting you about your duties, and reaching your emergency contact if necessary",
      [
        "Scope: this information is collected for the annual camp only. Volunteering does not create a permanent personnel record or membership of Academy Guards.",
        "Data minimisation: this volunteer form does not request your National Identification Number (NIN) or an uploaded identity document.",
      ],
    ),
  },
} as const;
