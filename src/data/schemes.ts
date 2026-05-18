export interface Scheme {
  id: string;
  name: string;
  description: string;
  eligibility: {
    maxIncome?: number;
    occupations?: string[];
    bplRequired?: boolean;
    minAge?: number;
  };
  benefits: string[];
  documents: string[];
}

export const SCHEMES: Scheme[] = [
  {
    id: "ab-pmjay",
    name: "Ayushman Bharat (PM-JAY)",
    description: "World's largest health insurance scheme providing a cover of Rs. 5 lakhs per family per year for secondary and tertiary care hospitalization.",
    eligibility: {
      maxIncome: 250000,
      bplRequired: true,
    },
    benefits: [
      "Cashless treatment at empaneled hospitals",
      "Coverage for pre and post-hospitalization",
      "Over 1,300 medical procedures covered"
    ],
    documents: ["Aadhar Card", "BPL Ration Card", "Mobile Number"]
  },
  {
    id: "jsy",
    name: "Janani Suraksha Yojana (JSY)",
    description: "A safe motherhood intervention under the National Health Mission to reduce maternal and neonatal mortality by promoting institutional delivery among poor pregnant women.",
    eligibility: {
      occupations: ["BPL", "SC", "ST"],
    },
    benefits: [
      "Financial assistance for institutional delivery",
      "Free transport to hospital",
      "Post-delivery care"
    ],
    documents: ["Aadhar Card", "MCP Card", "Bank Account Details"]
  },
  {
    id: "rbsk",
    name: "Rashtriya Bal Swasthya Karyakram (RBSK)",
    description: "An initiative aimed at early identification and early intervention for children from birth to 18 years to cover 4 'D's viz. Defects at birth, Deficiencies, Diseases, Development delays including disability.",
    eligibility: {
      minAge: 0,
    },
    benefits: [
      "Free screening for children",
      "Free treatment for identified health conditions",
      "Regular health checkups in schools and Anganwadis"
    ],
    documents: ["Birth Certificate", "Aadhar Card (Parents)"]
  }
];
