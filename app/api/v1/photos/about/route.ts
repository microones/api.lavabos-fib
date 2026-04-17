import { getAboutPhotos } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getAboutPhotos();
  return Response.json({ data });
}
