import { connection } from "next/server";
import HomeClient from "@/components/HomeClient";
import { getGalleries } from "@/lib/db/gallery";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ photoId?: string }>;
}) {
  await connection();
  const [{ photoId }, galleries] = await Promise.all([
    searchParams,
    getGalleries(),
  ]);

  return <HomeClient galleries={galleries} photoId={photoId} />;
}
