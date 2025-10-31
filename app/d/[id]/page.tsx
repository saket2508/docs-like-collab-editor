import Link from "next/link";
import { DocumentEditor } from "@/components/editor/document-editor";

type DocumentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DocumentPage({ params }: DocumentPageProps) {
  const { id } = await params;
  const docId = decodeURIComponent(id);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-10">
        <header className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <Link
              href="/"
              className="text-sm font-medium uppercase tracking-[0.2em] text-muted hover:text-accent"
            >
              Collab Writer
            </Link>
            <p className="mt-1 text-xs text-muted">
              Document ID: <span className="text-foreground">{docId}</span>
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Local-first mode
          </div>
        </header>

        <main className="flex-1 pt-8">
          <DocumentEditor docId={docId} />
        </main>
      </div>
    </div>
  );
}
