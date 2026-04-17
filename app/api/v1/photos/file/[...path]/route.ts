import fs from "fs";
import { getMimeType } from "@/lib/mime";
import { resolveSafePath } from "@/lib/photos";
import type { NextRequest } from "next/server";

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|svg)$/i;

export async function GET(
  _req: NextRequest,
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

  const nodeStream = fs.createReadStream(safePath);
  const webStream = new ReadableStream({
    start(controller) {
      nodeStream.on("data", (chunk) =>
        controller.enqueue(
          typeof chunk === "string" ? Buffer.from(chunk) : chunk,
        ),
      );
      nodeStream.on("end", () => controller.close());
      nodeStream.on("error", (e) => controller.error(e));
    },
    cancel() {
      nodeStream.destroy();
    },
  });

  return new Response(webStream, {
    headers: {
      "Content-Type": getMimeType(filename),
      "Content-Length": String(stat.size),
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
