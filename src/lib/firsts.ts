export type First = {
  id: string;
  title: string;
  date: string;
  story: string;
  frame: "portrait" | "landscape";
  photo: string | null;
  zoom: number;
  x: number;
};

export const firstsPhotoId = /^[a-f0-9-]{36}$/;
export const firstsDraft = "firsts-draft.json";
export const firstsPublished = "firsts-published.json";

export function sortFirsts(entries: First[]) {
  return [...entries].sort((a, b) => (a.date.slice(0, 7) || "9999").localeCompare(b.date.slice(0, 7) || "9999"));
}

export function validFirstDate(date: string) {
  if (/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(date)) return true;
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}

export function firstsPhotoUrl(id: string, draft = false) {
  return `/api/firsts?${draft ? "draftPhoto" : "photo"}=${id}`;
}

const previousFirstsIntro = "We've been through ups and downs throughout our 12 years together. We met in 2012, fell in love in 2014, made it official in 2015, and promised to spend the rest of our lives together in 2026!\n\nHere's some of our memorable stories!";

export const defaultFirstsIntro = "We’ve known each other for 14 years, and we’ve been through plenty of ups and downs along the way. We met in 2012, fell in love in 2014, made it official in 2015, and promised to spend the rest of our lives together in 2026!\n\nAlong the way, we shared a lot of firsts. Here are some of our favorites!";

export function readFirstsContent(saved: First[] | { entries: First[]; intro: string } | null) {
  if (saved && !Array.isArray(saved)) {
    return saved.intro === previousFirstsIntro ? { ...saved, intro: defaultFirstsIntro } : saved;
  }
  return { entries: saved ?? [], intro: defaultFirstsIntro };
}
