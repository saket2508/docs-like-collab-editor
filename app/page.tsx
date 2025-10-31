"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { nanoid } from "nanoid";
import {
  RECENT_DOCS_EVENT,
  getRecentDocs,
  type RecentDoc,
} from "@/lib/recent-docs";

function formatUpdatedAt(timestamp: number) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

export default function HomePage() {
  const router = useRouter();
  const [recentDocs, setRecentDocs] = useState<RecentDoc[]>(() =>
    typeof window === "undefined" ? [] : getRecentDocs(),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleUpdate = () => {
      setRecentDocs(getRecentDocs());
    };
    window.addEventListener("storage", handleUpdate);
    window.addEventListener(RECENT_DOCS_EVENT, handleUpdate);
    return () => {
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener(RECENT_DOCS_EVENT, handleUpdate);
    };
  }, []);

  const handleCreateDocument = useCallback(() => {
    const id = nanoid(12);
    router.push(`/d/${id}`);
  }, [router]);

  const primaryDoc = recentDocs.at(0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 py-16">
        <header className="flex flex-col gap-2 border-b border-border pb-10 text-muted">
          <h1 className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
            Collab Writer
          </h1>
          <p className="text-3xl font-semibold text-foreground">
            Local-first collaborative writing for focused teams.
          </p>
          <p className="max-w-2xl text-sm">
            Spin up a doc, go offline, and your work will be there when you
            return. Share the URL to collaborate in real-time once the sync
            server is running.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCreateDocument}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-accent-muted"
            >
              New document
            </button>
            {primaryDoc && (
              <Link
                href={`/d/${primaryDoc.id}`}
                className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                Continue “{primaryDoc.title || "Untitled document"}”
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 py-12">
          {recentDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface/40 p-10 text-center text-sm text-muted">
              No recent documents yet. Create a new doc to get started.
            </div>
          ) : (
            <div className="space-y-6">
              <section>
                <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-muted">
                  Recent documents
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {recentDocs.map((doc) => (
                    <Link
                      key={doc.id}
                      href={`/d/${doc.id}`}
                      className="group rounded-xl border border-border bg-surface/60 p-5 transition-transform hover:-translate-y-0.5 hover:border-accent hover:bg-surface/80"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-lg font-semibold text-foreground">
                          {doc.title || "Untitled document"}
                        </p>
                        <span className="text-xs text-muted">
                          {formatUpdatedAt(doc.updatedAt)}
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-muted">
                        ID: <span className="font-mono">{doc.id}</span>
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent">
                        Open document →
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>

        <footer className="border-t border-border pt-6 text-xs text-muted">
          <p>
            Offline-first editing powered by IndexedDB. Collaboration arrives on
            Day 2 when the Yjs websocket service is wired up.
          </p>
        </footer>
      </div>
    </div>
  );
}
