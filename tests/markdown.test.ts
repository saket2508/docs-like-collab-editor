import { describe, expect, test } from "bun:test";
import { JSDOM } from "jsdom";
import { jsonToMarkdown, markdownToJSON } from "@/utils/markdown";

type DomGlobals = typeof globalThis & {
  window: Window & typeof globalThis;
  document: Document;
  HTMLElement: typeof HTMLElement;
  Node: typeof Node;
  navigator: Navigator;
};

const dom = new JSDOM("<!doctype html><html><body></body></html>");
const globalWithDom = globalThis as DomGlobals;
globalWithDom.window = dom.window as unknown as Window & typeof globalThis;
globalWithDom.document = dom.window.document;
globalWithDom.HTMLElement = dom.window.HTMLElement;
globalWithDom.Node = dom.window.Node;
globalWithDom.navigator = dom.window.navigator;

describe("Markdown utilities", () => {
  test("round-trips basic markdown content", () => {
    const source = `# Heading

Hello **world**!

- Item 1
- Item 2
`;

    const json = markdownToJSON(source);
    const markdown = jsonToMarkdown(json);

    expect(markdown.trim()).toBe(source.trim());
  });
});
