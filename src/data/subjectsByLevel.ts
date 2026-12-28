export type ClassLevelKey = "nursery" | "primary" | "jss" | "sss";

export const SUBJECTS_BY_LEVEL: Record<ClassLevelKey, string[]> = {
  nursery: [
    "Number Work",
    "Letter Work",
    "Phonics / Diction",
    "Social Habits",
    "Health Habits",
    "Basic Science & Nature",
    "Rhymes & Songs",
    "Creative Arts / Colouring",
    "Handwriting",
    "Christian Religious Studies (CRS)",
    "Islamic Religious Studies (IRS)",
  ],
  primary: [
    "English Studies",
    "Mathematics",
    "Basic Science & Technology",
    "Social Studies",
    "Civic Education",
    "Christian Religious Studies (CRS)",
    "Islamic Religious Studies (IRS)",
    "Igbo Language",
    "Yoruba Language",
    "Hausa Language",
    "Agricultural Science",
    "Home Economics",
    "Cultural & Creative Arts (CCA)",
    "Computer Studies / ICT",
    "Physical & Health Education (PHE)",
    "Quantitative Reasoning",
    "Verbal Reasoning",
    "Phonics / Diction",
    "History",
    "French",
  ],
  jss: [
    "English Language",
    "Mathematics",
    "Basic Science",
    "Basic Technology",
    "Social Studies",
    "Civic Education",
    "Business Studies",
    "Agricultural Science",
    "Home Economics",
    "Christian Religious Studies (CRS)",
    "Islamic Religious Studies (IRS)",
    "Igbo Language",
    "Yoruba Language",
    "Hausa Language",
    "Cultural & Creative Arts (CCA)",
    "Computer Studies / ICT",
    "Physical & Health Education (PHE)",
    "Security Education",
    "History",
    "French",
  ],
  sss: [
    "English Language",
    "Mathematics",
    "Civic Education",
    "Igbo Language",
    "Yoruba Language",
    "Hausa Language",
    "Biology",
    "Chemistry",
    "Physics",
    "Agricultural Science",
    "Further Mathematics",
    "Economics",
    "Government",
    "Literature-in-English",
    "Commerce",
    "Financial Accounting",
    "Christian Religious Studies (CRS)",
    "Islamic Religious Studies (IRS)",
    "Geography",
    "Computer Studies",
    "Data Processing / ICT",
    "Food & Nutrition",
    "Technical Drawing",
    "Marketing",
  ],
};

export const CLASS_LEVEL_LABELS: Record<ClassLevelKey, string> = {
  nursery: "Nursery",
  primary: "Primary",
  jss: "JSS (1 - 3)",
  sss: "SS (1 - 3)",
};

export const CLASS_OPTIONS_BY_LEVEL: Record<ClassLevelKey, string[]> = {
  nursery: ["Nursery 1", "Nursery 2", "Nursery 3"],
  primary: ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6"],
  jss: ["JSS 1", "JSS 2", "JSS 3"],
  sss: ["SS 1", "SS 2", "SS 3"],
};

export function inferLevelFromClassName(className?: string): ClassLevelKey {
  const val = (className || "").trim().toLowerCase();
  if (/nursery|kg|kindergarten|playgroup|creche|pre-?nursery/.test(val)) {
    return "nursery";
  }
  if (/primary|pry|basic\s*[1-6]|grade\s*[1-6]\b/.test(val)) {
    return "primary";
  }
  if (/\bjss|junior/.test(val)) {
    return "jss";
  }
  if (/\bsss|\bss\s*[1-3]|senior|grade\s*(10|11|12)/.test(val)) {
    return "sss";
  }
  return "jss";
}
