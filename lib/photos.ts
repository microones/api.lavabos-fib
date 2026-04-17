import path from "path";
import fs from "fs/promises";

function getPhotosDir(): string {
  const dir = process.env.PHOTOS_DIR;
  if (!dir) throw new Error("PHOTOS_DIR env var is not set");
  return dir;
}

function getApiBase(): string {
  return (process.env.API_BASE_URL ?? "").replace(/\/$/, "");
}

export function buildFileUrl(parts: string[]): string {
  const encoded = parts.map((p) => encodeURIComponent(p));
  return `${getApiBase()}/api/v1/photos/file/${encoded.join("/")}`;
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
    if (seg.includes("..") || seg.includes("\0") || path.isAbsolute(seg)) {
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

export interface BuildingImages {
  building: string;
  images: string[];
}

export interface YearImages {
  year: string;
  buildings: BuildingImages[];
}

export interface MemberPhoto {
  member: string;
  filename: string;
  url: string;
}

export interface LogoMeta {
  filename: string;
  url: string;
}

export async function getGalleryData(): Promise<YearImages[]> {
  const galleryRoot = path.join(getPhotosDir(), "anys");
  let years: import("fs").Dirent[];
  try {
    years = await fs.readdir(galleryRoot, { withFileTypes: true });
  } catch {
    return [];
  }

  const data: YearImages[] = [];

  for (const yearDirent of years.filter((d) => d.isDirectory())) {
    const year = yearDirent.name;
    const yearPath = path.join(galleryRoot, year);
    const buildings: BuildingImages[] = [];
    let entries: import("fs").Dirent[];
    try {
      entries = await fs.readdir(yearPath, { withFileTypes: true });
    } catch {
      continue;
    }

    const hasSubdirs = entries.some((e) => e.isDirectory());
    if (!hasSubdirs) {
      const imgs = entries
        .filter((e) => e.isFile() && /\.(jpe?g|png|gif|webp)$/i.test(e.name))
        .map((e) => buildFileUrl(["anys", year, e.name]));
      if (imgs.length) buildings.push({ building: year, images: imgs });
    } else {
      for (const bDirent of entries.filter((d) => d.isDirectory())) {
        const building = bDirent.name;
        const bPath = path.join(yearPath, building);
        let files: string[];
        try {
          files = await fs.readdir(bPath);
        } catch {
          continue;
        }
        const imgs = files
          .filter((f) => /\.(jpe?g|png|gif|webp)$/i.test(f))
          .map((f) => buildFileUrl(["anys", year, building, f]));
        if (imgs.length) buildings.push({ building, images: imgs });
      }
    }

    if (buildings.length) data.push({ year, buildings });
  }

  return data.sort((a, b) => b.year.localeCompare(a.year));
}

export async function getAboutPhotos(): Promise<MemberPhoto[]> {
  const publicDir = path.join(getPhotosDir(), "public");
  let files: string[];
  try {
    files = await fs.readdir(publicDir);
  } catch {
    return [];
  }

  return files
    .filter(
      (f) =>
        /\.(jpe?g|png|gif|webp)$/i.test(f) &&
        !f.toLowerCase().includes("logo"),
    )
    .map((f) => ({
      member: f.replace(/\.[^.]+$/, ""),
      filename: f,
      url: buildFileUrl(["public", f]),
    }));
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
      f.toLowerCase().includes("logo") &&
      /\.(jpe?g|png|gif|webp|svg)$/i.test(f),
  );
  if (!logoFile) return null;

  return {
    filename: logoFile,
    url: buildFileUrl(["public", logoFile]),
  };
}
