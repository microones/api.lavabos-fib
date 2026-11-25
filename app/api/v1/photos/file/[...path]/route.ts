import fs from "fs";
import { Readable } from "stream";
import { getMimeType } from "@/lib/mime";
import { getVariant, resolveSafePath, WIDTHS, type Width } from "@/lib/photos";
import type { NextRequest } from "next/server";

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|svg)$/i;
const RESIZABLE = /\.(jpe?g|png|gif|webp)$/i;

// GET /api/v1/photos/file/<ruta>          → l'original
// GET /api/v1/photos/file/<ruta>?w=640    → WebP de 640 px d'amplada (320, 640, 1280 o 1920)
// Amb ?v=<versió> (les URLs que dona la galeria) la resposta es pot guardar per sempre.
export async function GET(
  req: NextRequest,
  ctx: RouteContext<"/api/v1/photos/file/[...path]">,
) {
  const { path: segments } = await ctx.params;

  const safePath = resolveSafePath(segments);
  if (!safePath) {
    return new Response("Forbidden", { status: 403 });
  }

  const filename = segments[segments.length - 1];
  if (!IMAGE_EXT.test(filename)) {
    return new Response("Forbidden", { status: 403 });
  }

  let stat: fs.Stats;
  try {
    stat = await fs.promises.stat(safePath);
  } catch {
    return new Response("Not Found", { status: 404 });
  }
  if (!stat.isFile()) {
    return new Response("Not Found", { status: 404 });
  }

  const params = req.nextUrl.searchParams;
  const wParam = params.get("w");
  let file = safePath;
  let type = getMimeType(filename);

  if (wParam !== null) {
    const w = Number(wParam) as Width;
    if (!WIDTHS.includes(w)) {
      return new Response(`w ha de ser ${WIDTHS.join(", ")}`, { status: 400 });
    }
    if (RESIZABLE.test(filename)) {
      try {
        file = await getVariant(safePath, w);
        type = "image/webp";
        stat = await fs.promises.stat(file);
      } catch (e) {
        console.error("No s'ha pogut redimensionar", safePath, e);
        return new Response("No s'ha pogut processar la imatge", { status: 500 });
      }
    }
  }

  const etag = `"${stat.size.toString(36)}-${Math.round(stat.mtimeMs).toString(36)}"`;
  const headers = {
    "Content-Type": type,
    ETag: etag,
    "Last-Modified": stat.mtime.toUTCString(),
    // amb ?v= la URL canvia si canvia la foto: es pot guardar un any
    "Cache-Control": params.has("v")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=86400",
  };

  if (req.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }

  const stream = Readable.toWeb(fs.createReadStream(file)) as ReadableStream<Uint8Array>;
  return new Response(stream, {
    headers: { ...headers, "Content-Length": String(stat.size) },
  });
}
