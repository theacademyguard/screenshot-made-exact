// Single source for organisation facts shown across the site.
export const site = {
  name: "Academy Guards",
  motto: "I Belong To The Struggle, For The Betterment Of Humanity.",
  phone: "+234 702 598 5844",
  phoneHref: "tel:+2347025985844",
  email: "theacademyguard@gmail.com",
  location: "Lagos, Nigeria",
  intro:
    "Academy Guards is committed to responsible security service, personnel development and the protection of people and communities.",
} as const;

// Camp dates are configured by administrators; none are published until confirmed.
export const campConfig: { name: string; days: string[] } = {
  name: "Annual Camp",
  days: [],
};

export const pathways = [
  {
    key: "recruitment",
    letter: "A",
    title: "Recruitment",
    to: "/personnel/recruitment",
    summary: "For individuals interested in becoming members of Academy Guards.",
    note: "For new applicants only. A valid NIN and a passport photograph are required.",
    cta: "Begin application",
  },
  {
    key: "regularization",
    letter: "B",
    title: "Personnel Regularization",
    to: "/personnel/regularization",
    summary:
      "For existing Academy Guards-associated personnel who need their details formally documented.",
    note: "For individuals already associated with Academy Guards. This is not a fresh application.",
    cta: "Continue to regularization",
  },
  {
    key: "volunteer",
    letter: "C",
    title: "Volunteer Service",
    to: "/personnel/volunteer",
    summary:
      "For individuals interested in supporting security arrangements during the annual camp.",
    note: "Specific to the annual camp. Volunteering does not confer permanent membership.",
    cta: "Volunteer for the camp",
  },
] as const;

export const values = [
  { title: "Discipline", text: "Order, punctuality and self-control in every duty." },
  { title: "Integrity", text: "Honest conduct, whether observed or not." },
  { title: "Responsibility", text: "Accountability for our actions and our posts." },
  { title: "Service", text: "Putting the safety of others before convenience." },
  { title: "Professionalism", text: "Competence, courtesy and proper appearance." },
  { title: "Commitment to Humanity", text: "Service directed at the betterment of people." },
] as const;

// Draft categories only. Not a statement of licensed or currently operational services.
export const services = [
  {
    title: "Security Operations",
    text: "Organised guarding, access control and patrol arrangements for premises and gatherings.",
  },
  {
    title: "Event Security",
    text: "Planned security coverage, crowd guidance and orderly movement at organised events.",
  },
  {
    title: "Personnel Development & Training",
    text: "Structured orientation, drills and conduct training for personnel.",
  },
  {
    title: "Community-Focused Safety Initiatives",
    text: "Safety awareness and coordination that supports the communities we serve.",
  },
] as const;
