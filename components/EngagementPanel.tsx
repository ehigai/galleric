"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  addComment,
  getComments,
  type CommentWithAuthor,
} from "@/actions/comments";
import { getImageLikeState, toggleImageLike } from "@/actions/likes";
import { authClient } from "@/lib/auth-client";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString();
}

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

// ---------------------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------------------

function Avatar({ name, image }: { name: string; image?: string | null }) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-accent-foreground">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span className="text-xs font-bold tracking-wide">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Heart SVG
// ---------------------------------------------------------------------------

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      className="transition-transform duration-150 active:scale-90"
    >
      {filled ? (
        <path
          fill="currentColor"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      ) : (
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Like Button
// ---------------------------------------------------------------------------

function LikeButton({
  imageId,
  isAuthenticated,
}: {
  imageId: string;
  isAuthenticated: boolean;
}) {
  const [likeState, setLikeState] = useState({ count: 0, likedByMe: false });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getImageLikeState(imageId).then(setLikeState);
  }, [imageId]);

  function handleToggle() {
    if (!isAuthenticated || isPending) return;
    // Optimistic update
    const next = {
      count: likeState.likedByMe ? likeState.count - 1 : likeState.count + 1,
      likedByMe: !likeState.likedByMe,
    };
    setLikeState(next);
    startTransition(async () => {
      try {
        const updated = await toggleImageLike(imageId);
        setLikeState(updated);
      } catch {
        setLikeState(likeState); // revert on error
      }
    });
  }

  const liked = likeState.likedByMe;

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleToggle}
        disabled={!isAuthenticated || isPending}
        title={
          isAuthenticated
            ? liked ? "Unlike" : "Like this photo"
            : "Sign in to like"
        }
        aria-label={liked ? "Unlike" : "Like"}
        className={[
          "flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-150",
          liked
            ? "border-destructive bg-destructive/10 text-destructive scale-110"
            : "border-border text-muted-foreground hover:border-destructive hover:bg-destructive/10 hover:text-destructive",
          "disabled:cursor-default disabled:opacity-50",
        ].join(" ")}
      >
        <HeartIcon filled={liked} />
      </button>
      <span className="text-sm text-muted-foreground">
        {likeState.count > 0
          ? `${likeState.count} like${likeState.count !== 1 ? "s" : ""}`
          : isAuthenticated
          ? "Be the first to like"
          : "No likes yet"}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Comment item
// ---------------------------------------------------------------------------

function CommentItem({ comment }: { comment: CommentWithAuthor }) {
  return (
    <div className="flex gap-2.5 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent">
      <Avatar name={comment.author.name} image={comment.author.image} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-xs font-semibold text-foreground">
            {comment.author.name}
          </span>
          <span className="text-[0.65rem] text-muted-foreground">
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>
        <p className="break-words whitespace-pre-wrap text-sm leading-snug text-foreground/90">
          {comment.body}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Comments list
// ---------------------------------------------------------------------------

function CommentsList({ comments }: { comments: CommentWithAuthor[] }) {
  if (!comments.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <span className="text-3xl opacity-30">💬</span>
        <p className="text-sm text-muted-foreground">
          No comments yet. Be the first!
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col">
      {comments.map((c) => (
        <CommentItem key={c.id} comment={c} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

function LoadingDots() {
  return (
    <div className="flex items-center justify-center gap-1.5 py-10">
      <span className="ep-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
      <span className="ep-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
      <span className="ep-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Comment form
// ---------------------------------------------------------------------------

function CommentForm({
  imageId,
  isAuthenticated,
  onPosted,
}: {
  imageId: string;
  isAuthenticated: boolean;
  onPosted: (c: CommentWithAuthor) => void;
}) {
  const [body, setBody] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const comment = await addComment(imageId, body);
        onPosted(comment);
        setBody("");
        ref.current?.focus();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to post.");
      }
    });
  }

  if (!isAuthenticated) {
    return (
      <div className="shrink-0 px-5 py-4 text-center text-sm text-muted-foreground">
        <a
          href="/sign-in"
          className="font-semibold text-foreground underline underline-offset-2 transition-opacity hover:opacity-70"
        >
          Sign in
        </a>{" "}
        to leave a comment.
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="flex shrink-0 flex-col gap-2 px-5 py-4"
    >
      <textarea
        ref={ref}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a comment…"
        rows={3}
        maxLength={500}
        disabled={isPending}
        aria-label="Comment text"
        className="w-full resize-none rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{body.length}/500</span>
        <button
          type="submit"
          disabled={isPending || !body.trim()}
          className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "Posting…" : "Post"}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Main EngagementPanel
// ---------------------------------------------------------------------------

interface EngagementPanelProps {
  photoId: string;
  uploaderName: string;
  uploadedAt: Date | string;
}

export default function EngagementPanel({
  photoId,
  uploaderName,
  uploadedAt,
}: EngagementPanelProps) {
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Check session on client side
  useEffect(() => {
    authClient.getSession().then((res) => {
      setIsAuthenticated(!!res.data?.user);
    });
  }, []);

  // Reload comments when photoId changes
  useEffect(() => {
    setLoadingComments(true);
    getComments(photoId).then((data) => {
      setComments(data);
      setLoadingComments(false);
    });
  }, [photoId]);

  function handleNewComment(comment: CommentWithAuthor) {
    setComments((prev) => [comment, ...prev]);
    requestAnimationFrame(() =>
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" })
    );
  }

  return (
    <aside className="flex h-full flex-col overflow-hidden bg-card/90 text-card-foreground backdrop-blur-xl">

      {/* ── Uploader header ── */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-4">
        <Avatar name={uploaderName} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-sm font-semibold text-foreground">
            {uploaderName}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(uploadedAt)}
          </span>
        </div>
      </header>

      {/* ── Like bar ── */}
      <div className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-3">
        <LikeButton imageId={photoId} isAuthenticated={isAuthenticated} />
      </div>

      {/* ── Comments section — fills remaining height, scrolls internally ── */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Section label */}
        <h3 className="shrink-0 border-b border-border px-5 py-2.5 text-[0.6875rem] font-semibold uppercase tracking-widest text-muted-foreground">
          Comments
        </h3>

        {/* Scrollable list */}
        <div
          ref={listRef}
          className="min-h-0 flex-1 overflow-y-auto py-1 [scrollbar-width:thin]"
        >
          {loadingComments ? <LoadingDots /> : <CommentsList comments={comments} />}
        </div>

        {/* Comment form — pinned to bottom of panel */}
        <div className="shrink-0 border-t border-border">
          <CommentForm
            imageId={photoId}
            isAuthenticated={isAuthenticated}
            onPosted={handleNewComment}
          />
        </div>
      </section>

    </aside>
  );
}
