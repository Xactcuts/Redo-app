// Gemensamma typer för checklistor som sparas lokalt (Hemberedskap, Bilen på vintern).
export type PrepItem = { id: string; label: string };
export type PrepCategory = { id: string; emoji: string; title: string; why: string; items: PrepItem[]; tips?: string[] };

/** Gör id av ett prefix och en lista med texter: water1, water2 … */
export const prepItems = (prefix: string, labels: string[]): PrepItem[] =>
  labels.map((label, i) => ({ id: `${prefix}${i + 1}`, label }));

export const allItemIds = (categories: PrepCategory[]) => categories.flatMap((c) => c.items.map((i) => i.id));
