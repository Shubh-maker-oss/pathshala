import type { CharacterId, Mood } from "@/types";

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  role: "child" | "senior";
  tagline: string;
}

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  aarav: {
    id: "aarav",
    name: "Aarav",
    role: "child",
    tagline: "Curious student who loves asking unexpected questions",
  },
  diya: {
    id: "diya",
    name: "Diya",
    role: "child",
    tagline: "Sharp student who always asks 'why' and notices fine details",
  },
  rohan: {
    id: "rohan",
    name: "Rohan Bhaiya",
    role: "senior",
    tagline: "Senior student, calm explainer with everyday analogies",
  },
  ananya: {
    id: "ananya",
    name: "Ananya Didi",
    role: "senior",
    tagline: "Senior student, warm and witty mentor who simplifies big ideas",
  },
};

export function characterLabel(id: CharacterId, classNo: number = 8): string {
  const meta = CHARACTERS[id];
  const role = meta?.role ?? (id === "rohan" || id === "ananya" ? "senior" : "child");
  if (classNo === 0) {
    return role === "child" ? "Student" : "Senior";
  }
  if (role === "child") {
    return `Class ${classNo} Student`;
  }
  return classNo >= 11 ? "College Senior" : "Senior (Class 12)";
}

export function characterImage(id: CharacterId, mood: Mood = "curious"): string {
  return `https://wpvc-images.s3.us-east-1.amazonaws.com/images/1857257/img/char-4025b7.webp${id}-${mood}.jpg`;
}
