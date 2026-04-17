import { getGalleryData } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/v1/photos/gallery/[year]/[building]">,
) {
  const { year, building } = await ctx.params;
  const all = await getGalleryData();
  const yearData = all.find((y) => y.year === year);
  if (!yearData) {
    return Response.json({ error: "Year not found" }, { status: 404 });
  }
  const buildingData = yearData.buildings.find((b) => b.building === building);
  if (!buildingData) {
    return Response.json({ error: "Building not found" }, { status: 404 });
  }
  return Response.json({ data: buildingData });
}
