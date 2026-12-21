// Quién soy en este PC: el slug del miembro, guardado en local.
const LS_KEY = "aisync.me";

export const getMySlug = (): string | null => localStorage.getItem(LS_KEY);
export const setMySlug = (slug: string) => localStorage.setItem(LS_KEY, slug);
export const clearMySlug = () => localStorage.removeItem(LS_KEY);

/** "María José" -> "maria-jose" (cumple ^[a-z0-9_-]{1,32}$). Evita choques con `taken`. */
export function slugify(name: string, taken: string[]): string {
  const base = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 28) || "miembro";
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}
