import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CourseInfo } from "@/types/academic";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const WINTER_2026_COURSES: CourseInfo[] = [
  {
    code: "IPE 4705",
    slug: "ipe-4705",
    name: "Ergonomics and Safety Management",
    shortName: "Ergonomics",
    isLab: false,
  },
  {
    code: "IPE 4706",
    slug: "ipe-4706",
    name: "Ergonomics and Safety Management Lab",
    shortName: "Ergonomics Lab",
    isLab: true,
  },
  {
    code: "IPE 4709",
    slug: "ipe-4709",
    name: "Product Design II",
    shortName: "Product Design II",
    isLab: false,
  },
  {
    code: "IPE 4710",
    slug: "ipe-4710",
    name: "Capstone Design II",
    shortName: "Capstone Design II",
    isLab: true,
  },
  {
    code: "IPE 4715",
    slug: "ipe-4715",
    name: "Material Handling and Maintenance Management",
    shortName: "Material Handling",
    isLab: false,
  },
  {
    code: "IPE 4716",
    slug: "ipe-4716",
    name: "Material Handling and Maintenance Management Lab",
    shortName: "Material Handling Lab",
    isLab: true,
  },
  {
    code: "IPE 4725",
    slug: "ipe-4725",
    name: "Supply Chain Management",
    shortName: "Supply Chain",
    isLab: false,
  },
  {
    code: "IPE 4785",
    slug: "ipe-4785",
    name: "Reliability and Maintenance Engineering",
    shortName: "Reliability",
    isLab: false,
  },
  {
    code: "IPE 4700",
    slug: "ipe-4700",
    name: "Project and Thesis I",
    shortName: "Thesis I",
    isLab: true,
  },
  {
    code: "ME 4703",
    slug: "me-4703",
    name: "Noise and Vibration",
    shortName: "Noise & Vibration",
    isLab: false,
  },
];

export function courseSlug(code: string): string {
  return code
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function extractCourseCode(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^([A-Z]{2,6}\s*\d{3,4}[A-Z]?)\b/i);
  if (match) {
    return match[1].toUpperCase().replace(/\s+/g, " ");
  }
  const parenIdx = trimmed.indexOf("(");
  if (parenIdx > 0) {
    return trimmed.slice(0, parenIdx).trim().toUpperCase().replace(/\s+/g, " ");
  }
  return trimmed.toUpperCase().replace(/\s+/g, " ");
}

export function normalizeCourseCode(value: string): string {
  return extractCourseCode(value);
}

export function findCourseInfo(codeOrSlug: string): CourseInfo | undefined {
  const raw = codeOrSlug.trim().toLowerCase();
  if (!raw) return undefined;
  const extracted = extractCourseCode(codeOrSlug).toLowerCase();
  const compactExtracted = extracted.replace(/[-\s]+/g, "");
  const compactRaw = raw.replace(/[-\s]+/g, "");

  return WINTER_2026_COURSES.find((c) => {
    const codeLower = c.code.toLowerCase();
    const compactCode = codeLower.replace(/[-\s]+/g, "");
    return (
      c.slug === raw ||
      codeLower === raw ||
      codeLower === extracted ||
      compactCode === compactExtracted ||
      compactCode === compactRaw ||
      raw.startsWith(codeLower)
    );
  });
}

export function getCourseStyle(courseCode: string): CourseInfo {
  const found = findCourseInfo(courseCode);
  if (found) return found;
  const normalized = normalizeCourseCode(courseCode || "General");
  return {
    code: normalized,
    slug: courseSlug(normalized),
    name: normalized,
    shortName: normalized,
    isLab: normalized.toLowerCase().includes("lab"),
  };
}
