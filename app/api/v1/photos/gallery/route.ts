import { getGalleryData } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getGalleryData();
  return Response.json({ data });
}
