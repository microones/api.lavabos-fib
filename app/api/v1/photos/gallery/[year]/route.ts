import { getGalleryData } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/v1/photos/gallery/[year]">,
) {
  const { year } = await ctx.params;
  const all = await getGalleryData();
  const match = all.find((y) => y.year === year);
  if (!match) {
    return Response.json({ error: "Year not found" }, { status: 404 });
  }
  return Response.json({ data: match });
}
