"use server";

import prisma from "@/lib/prisma";

import { getSession, verifySession } from "@/lib/dal";

/**
 * Get the like count and whether the current user has liked an image.
 * Public — unauthenticated users get `likedByMe: false`.
 */
export async function getImageLikeState(imageId: string) {
  const session = await getSession();

  const [count, userLike] = await Promise.all([
    prisma.like.count({ where: { imageId } }),
    session
      ? prisma.like.findUnique({
          where: { userId_imageId: { userId: session.user.id, imageId } },
          select: { id: true },
        })
      : null,
  ]);

  return {
    count,
    likedByMe: userLike !== null,
  };
}

/**
 * Toggle a like on an image for the currently authenticated user.
 * Returns the updated like state.
 */
export async function toggleImageLike(imageId: string) {
  const { user } = await verifySession();

  const existing = await prisma.like.findUnique({
    where: { userId_imageId: { userId: user.id, imageId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { userId: user.id, imageId } });
  }

  const newCount = await prisma.like.count({ where: { imageId } });
  return { count: newCount, likedByMe: !existing };
}
