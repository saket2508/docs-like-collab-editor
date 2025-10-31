"use client";

import type { ChangeEvent } from "react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Collaboration from "@tiptap/extension-collaboration";
import { Markdown } from "tiptap-markdown";
import { IndexeddbPersistence } from "y-indexeddb";
import * as Y from "yjs";
import { upsertRecentDoc } from "@/lib/recent-docs";

type DocumentEditorProps = {
  docId: string;
};

export function DocumentEditor({ docId }: DocumentEditorProps) {
  const [isReady, setIsReady] = useState(false);

  const ydoc = useMemo(() => {
    const instance = new Y.Doc();
    instance.guid = docId;
    instance.gc = false;
    return instance;
  }, [docId]);

  const titleText = useMemo(() => ydoc.getText("title"), [ydoc]);
  const [title, setTitle] = useState<string>(() => titleText.toString());

  // Persist the Y.Doc to IndexedDB so the document reloads offline.
  useEffect(() => {
    let isMounted = true;
    const persistence = new IndexeddbPersistence(`doc:${docId}`, ydoc);

    persistence.whenSynced.then(() => {
      if (isMounted) {
        setIsReady(true);
        setTitle(titleText.toString());
      }
    });

    return () => {
      isMounted = false;
      persistence.destroy();
    };
  }, [docId, titleText, ydoc]);

  useEffect(() => {
    const updateTitle = () => setTitle(titleText.toString());
    titleText.observe(updateTitle);
    return () => {
      titleText.unobserve(updateTitle);
    };
  }, [titleText]);

  const handleTitleChange = useCallback(
    (value: string) => {
      setTitle(value);
      ydoc.transact(() => {
        titleText.delete(0, titleText.length);
        titleText.insert(0, value);
      });
    },
    [titleText, ydoc],
  );

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          history: false,
        }),
        Placeholder.configure({
          placeholder: "Start typing to capture your ideas…",
        }),
        Markdown.configure({
          transformPastedText: true,
          transformCopiedText: true,
        }),
        Collaboration.configure({
          document: ydoc,
        }),
      ],
      editorProps: {
        attributes: {
          class:
            "prose prose-invert max-w-none focus:outline-none min-h-[60vh] text-base leading-relaxed",
        },
      },
      onCreate: () => setIsReady(true),
    },
    [ydoc],
  );

  const displayTitle = title.length > 0 ? title : "Untitled document";
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isReady) return;
    const persist = () => {
      upsertRecentDoc({ id: docId, title: displayTitle });
    };

    persist();
    ydoc.on("update", persist);

    return () => {
      ydoc.off("update", persist);
    };
  }, [docId, displayTitle, isReady, ydoc]);

  const handleMarkdownExport = useCallback(() => {
    if (!editor) return;
    const markdown = editor.storage.markdown?.getMarkdown?.() ?? "";
    const safeTitle = displayTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const filename = `${safeTitle || docId}.md`;
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }, [docId, displayTitle, editor]);

  const handleMarkdownImport = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      if (!editor) return;
      const file = event.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      editor.commands.setContent(text, true);
      event.target.value = "";
    },
    [editor],
  );

  const triggerImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex-1">
          <input
            value={title}
            onChange={(event) => handleTitleChange(event.target.value)}
            placeholder="Untitled document"
            className="w-full bg-transparent text-3xl font-semibold tracking-tight text-foreground placeholder:text-muted focus:outline-none"
          />
          <p className="mt-1 text-sm text-muted">{displayTitle}</p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={triggerImport}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            Import .md
          </button>
          <button
            type="button"
            onClick={handleMarkdownExport}
            className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-muted"
          >
            Export .md
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,text/markdown"
            onChange={handleMarkdownImport}
            className="hidden"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface/70 p-6 shadow-lg shadow-black/20 backdrop-blur">
        {editor ? (
          <EditorContent editor={editor} className="ProseMirror-content" />
        ) : (
          <div className="h-[60vh] animate-pulse rounded-lg border border-dashed border-border bg-background/40" />
        )}
      </div>

      {!isReady && (
        <p className="text-sm text-muted">
          Loading your latest changes from offline storage…
        </p>
      )}
    </div>
  );
}
