"use server";

import prisma from "@/lib/prisma";

import { verifySession } from "@/lib/dal";

/**
 * Fetch all comments for a given image, ordered newest-first.
 * Public — no auth required to read.
 */
export async function getComments(imageId: string) {
  return prisma.comment.findMany({
    where: { imageId },
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: { id: true, name: true, image: true },
      },
    },
  });
}

export type CommentWithAuthor = Awaited<ReturnType<typeof getComments>>[number];

/**
 * Post a new comment on an image.
 * Requires the caller to be authenticated.
 */
export async function addComment(imageId: string, body: string) {
  const { user } = await verifySession();

  const trimmed = body.trim();
  if (!trimmed) throw new Error("Comment body cannot be empty.");

  return prisma.comment.create({
    data: {
      imageId,
      authorId: user.id,
      body: trimmed,
    },
    include: {
      author: {
        select: { id: true, name: true, image: true },
      },
    },
  });
}
