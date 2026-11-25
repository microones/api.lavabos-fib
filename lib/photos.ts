import path from "path";
import fs from "fs/promises";
import sharp from "sharp";

// Les fotos originals són PNG/JPEG de mòbil (fins a ~18 MB). Mai no s'envien tal qual a la
// galeria: se'n serveixen versions WebP redimensionades, generades un sol cop i desades a
// $PHOTOS_DIR/.cache/w<amplada>/<ruta>.webp. La primera petició d'una mida la genera.

/** Amplades que es poden demanar amb ?w= (la resta es rebutgen, per no omplir el disc). */
export const WIDTHS = [320, 640, 1280, 1920] as const;
export type Width = (typeof WIDTHS)[number];

const IMAGE_RE = /\.(jpe?g|png|gif|webp)$/i;
const CACHE_DIR = ".cache";

// sharp fa servir molta memòria amb PNG grans: limitem fils i memòria cau interna
sharp.concurrency(2);
sharp.cache({ memory: 64, files: 0 });

function getPhotosDir(): string {
  const dir = process.env.PHOTOS_DIR;
  if (!dir) throw new Error("PHOTOS_DIR env var is not set");
  return dir;
}

function getApiBase(): string {
  return (process.env.API_BASE_URL ?? "").replace(/\/$/, "");
}

/** URL pública d'una foto. Amb `w`, la versió WebP d'aquesta amplada; `v` canvia si es canvia el fitxer. */
export function buildFileUrl(parts: string[], opts: { w?: Width; v?: string } = {}): string {
  const encoded = parts.map((p) => encodeURIComponent(p)).join("/");
  const q = new URLSearchParams();
  if (opts.w) q.set("w", String(opts.w));
  if (opts.v) q.set("v", opts.v);
  const qs = q.toString();
  return `${getApiBase()}/api/v1/photos/file/${encoded}${qs ? `?${qs}` : ""}`;
}

// Returns the resolved safe filesystem path, or null if traversal is detected.
// Segments must include the subdirectory prefix ("anys" or "public").
export function resolveSafePath(segments: string[]): string | null {
  const root = getPhotosDir();
  const decoded = segments.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });

  for (const seg of decoded) {
    if (seg.includes("..") || seg.includes("\0") || path.isAbsolute(seg) || seg.startsWith(".")) {
      return null;
    }
  }

  const joined = path.join(root, ...decoded);
  const resolvedRoot = path.resolve(root);
  const resolvedPath = path.resolve(joined);

  if (
    resolvedPath !== resolvedRoot &&
    !resolvedPath.startsWith(resolvedRoot + path.sep)
  ) {
    return null;
  }

  return resolvedPath;
}

// ---- versions redimensionades ----

const inFlight = new Map<string, Promise<string>>();

/**
 * Retorna la ruta de la versió WebP de `original` a amplada `w`, generant-la si no existeix
 * o si l'original és més nou. Peticions simultànies de la mateixa versió comparteixen feina.
 */
export async function getVariant(original: string, w: Width): Promise<string> {
  const root = path.resolve(getPhotosDir());
  const rel = path.relative(root, original);
  const target = path.join(root, CACHE_DIR, `w${w}`, `${rel}.webp`);

  const [src, dst] = await Promise.all([fs.stat(original), fs.stat(target).catch(() => null)]);
  if (dst && dst.mtimeMs >= src.mtimeMs) return target;

  let job = inFlight.get(target);
  if (!job) {
    job = (async () => {
      await fs.mkdir(path.dirname(target), { recursive: true });
      const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
      await sharp(original, { limitInputPixels: 2e8 })
        .rotate() // respecta l'orientació EXIF del mòbil
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w <= 640 ? 72 : 80, effort: 4 })
        .toFile(tmp);
      await fs.rename(tmp, target); // atòmic: ningú no llegeix mai un fitxer a mitges
      return target;
    })().finally(() => inFlight.delete(target));
    inFlight.set(target, job);
  }
  return job;
}

// ---- metadades (mides) de cada foto, en memòria mentre el fitxer no canviï ----

type Meta = { width: number; height: number; mtimeMs: number };
const metaCache = new Map<string, Meta>();

async function getMeta(file: string): Promise<Meta | null> {
  try {
    const st = await fs.stat(file);
    const cached = metaCache.get(file);
    if (cached && cached.mtimeMs === st.mtimeMs) return cached;
    const m = await sharp(file, { limitInputPixels: 2e8 }).metadata();
    let width = m.width ?? 0;
    let height = m.height ?? 0;
    if ((m.orientation ?? 1) >= 5) [width, height] = [height, width]; // girades 90°
    const meta = { width, height, mtimeMs: st.mtimeMs };
    metaCache.set(file, meta);
    return meta;
  } catch {
    return null;
  }
}

// ---- galeria ----

export interface Photo {
  /** nom del fitxer, p. ex. "A4-2026-1.jpg" (serveix per lligar-hi cançons, etc.) */
  name: string;
  width: number;
  height: number;
  /** original, sense tocar (pot pesar molts MB: només per descarregar-lo) */
  original: string;
  /** WebP per amplada: { "320": url, "640": url, ... } */
  sizes: Record<Width, string>;
}

export interface BuildingImages {
  building: string;
  /** URLs dels originals (compatibilitat amb clients antics) */
  images: string[];
  photos: Photo[];
}

export interface YearImages {
  year: string;
  buildings: BuildingImages[];
}

export interface MemberPhoto {
  member: string;
  filename: string;
  /** original */
  url: string;
  photo: Photo | null;
}

export interface LogoMeta {
  filename: string;
  url: string;
  photo: Photo | null;
}

async function toPhoto(parts: string[]): Promise<Photo | null> {
  const file = path.join(getPhotosDir(), ...parts);
  const meta = await getMeta(file);
  if (!meta) return null;
  const v = Math.round(meta.mtimeMs).toString(36);
  const sizes = Object.fromEntries(WIDTHS.map((w) => [w, buildFileUrl(parts, { w, v })])) as Record<Width, string>;
  return {
    name: parts[parts.length - 1]!,
    width: meta.width,
    height: meta.height,
    original: buildFileUrl(parts, { v }),
    sizes,
  };
}

const naturalSort = (a: string, b: string) => a.localeCompare(b, "ca", { numeric: true });

async function listImages(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && !e.name.startsWith(".") && IMAGE_RE.test(e.name))
    .map((e) => e.name)
    .sort(naturalSort);
}

async function building(parts: string[], name: string): Promise<BuildingImages | null> {
  const files = await listImages(path.join(getPhotosDir(), ...parts)).catch(() => []);
  const photos = (await Promise.all(files.map((f) => toPhoto([...parts, f])))).filter((p): p is Photo => !!p);
  if (!photos.length) return null;
  return { building: name, images: photos.map((p) => p.original), photos };
}

async function readGallery(): Promise<YearImages[]> {
  const galleryRoot = path.join(getPhotosDir(), "anys");
  let years: import("fs").Dirent[];
  try {
    years = await fs.readdir(galleryRoot, { withFileTypes: true });
  } catch {
    return [];
  }

  const data: YearImages[] = [];
  for (const yearDirent of years.filter((d) => d.isDirectory() && !d.name.startsWith("."))) {
    const year = yearDirent.name;
    const entries = await fs.readdir(path.join(galleryRoot, year), { withFileTypes: true }).catch(() => []);
    const subdirs = entries.filter((e) => e.isDirectory() && !e.name.startsWith(".")).map((e) => e.name).sort(naturalSort);

    const buildings = subdirs.length
      ? await Promise.all(subdirs.map((b) => building(["anys", year, b], b)))
      : [await building(["anys", year], year)];
    const found = buildings.filter((b): b is BuildingImages => !!b);
    if (found.length) data.push({ year, buildings: found });
  }

  return data.sort((a, b) => b.year.localeCompare(a.year));
}

// El llistat es recalcula com a molt cada 60 s (abans es llegia tot el disc a cada petició).
const TTL_MS = 60_000;
let galleryCache: { at: number; data: Promise<YearImages[]> } | null = null;

export function getGalleryData(): Promise<YearImages[]> {
  if (!galleryCache || Date.now() - galleryCache.at > TTL_MS) {
    const data = readGallery();
    galleryCache = { at: Date.now(), data };
    data.catch(() => { galleryCache = null; });
  }
  return galleryCache.data;
}

export async function getAboutPhotos(): Promise<MemberPhoto[]> {
  let files: string[];
  try {
    files = await listImages(path.join(getPhotosDir(), "public"));
  } catch {
    return [];
  }

  return Promise.all(
    files
      .filter((f) => !f.toLowerCase().includes("logo"))
      .map(async (f) => ({
        member: f.replace(/\.[^.]+$/, ""),
        filename: f,
        url: buildFileUrl(["public", f]),
        photo: await toPhoto(["public", f]),
      })),
  );
}

export async function getLogoMeta(): Promise<LogoMeta | null> {
  const publicDir = path.join(getPhotosDir(), "public");
  let files: string[];
  try {
    files = await fs.readdir(publicDir);
  } catch {
    return null;
  }

  const logoFile = files.find(
    (f) =>
      !f.startsWith(".") &&
      f.toLowerCase().includes("logo") &&
      /\.(jpe?g|png|gif|webp|svg)$/i.test(f),
  );
  if (!logoFile) return null;

  return {
    filename: logoFile,
    url: buildFileUrl(["public", logoFile]),
    photo: /\.svg$/i.test(logoFile) ? null : await toPhoto(["public", logoFile]),
  };
}
