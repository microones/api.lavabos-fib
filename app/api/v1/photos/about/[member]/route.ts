import { getAboutPhotos } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  ctx: RouteContext<"/api/v1/photos/about/[member]">,
) {
  const { member } = await ctx.params;
  const all = await getAboutPhotos();
  const match = all.find((m) => m.member === member);
  if (!match) {
    return Response.json({ error: "Member not found" }, { status: 404 });
  }
  return Response.json({ data: match });
}
