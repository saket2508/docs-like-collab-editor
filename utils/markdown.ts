import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "tiptap-markdown";
import type { JSONContent } from "@tiptap/core";

/**
 * Converts Markdown text into TipTap JSON using an ephemeral editor instance.
 * Useful for tests and server-side utilities.
 */
export function markdownToJSON(markdown: string): JSONContent {
  const editor = new Editor({
    editable: false,
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      Markdown.configure({
        transformPastedText: false,
        transformCopiedText: false,
      }),
    ],
    content: markdown,
  });

  return editor.getJSON();
}

/**
 * Converts TipTap JSON content into Markdown.
 */
export function jsonToMarkdown(json: JSONContent): string {
  const editor = new Editor({
    editable: false,
    extensions: [
      StarterKit.configure({
        history: false,
      }),
      Markdown.configure({
        transformPastedText: false,
        transformCopiedText: false,
      }),
    ],
    content: json,
  });

  return editor.storage.markdown.getMarkdown();
}

