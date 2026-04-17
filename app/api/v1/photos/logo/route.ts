import { getLogoMeta } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function GET() {
  const logo = await getLogoMeta();
  if (!logo) {
    return Response.json({ error: "Logo not found" }, { status: 404 });
  }
  return Response.json({ data: logo });
}
