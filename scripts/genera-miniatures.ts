// Genera per avançat totes les versions WebP de totes les fotos (galeria, equip i logo),
// perquè cap visitant no hagi d'esperar que es creïn. Executa-ho després d'afegir fotos:
//   bun run miniatures
// Només crea les que falten o les d'originals que han canviat.
import path from "path";
import { getAboutPhotos, getGalleryData, getLogoMeta, getVariant, resolveSafePath, WIDTHS } from "../lib/photos";

const urls: string[] = [];
for (const y of await getGalleryData()) for (const b of y.buildings) urls.push(...b.images);
for (const m of await getAboutPhotos()) urls.push(m.url);
const logo = await getLogoMeta();
if (logo && !/\.svg$/i.test(logo.filename)) urls.push(logo.url);

const files = urls.map((u) => {
  const rel = new URL(u, "http://x").pathname.replace(/^\/api\/v1\/photos\/file\//, "");
  return resolveSafePath(rel.split("/"))!;
});

let fet = 0;
const t0 = Date.now();
for (const f of files) {
  for (const w of WIDTHS) await getVariant(f, w);
  fet++;
  process.stdout.write(`\r${fet}/${files.length} ${path.basename(f)}`.padEnd(70));
}
console.log(`\nFet: ${files.length} fotos × ${WIDTHS.length} mides en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
