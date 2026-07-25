import Link from "next/link";
import { PracticeSession } from "@/components/PracticeSession";
import { LADDER } from "@/lib/ladder";

// Practice is opened per topic from the strengths table, and topics are exactly
// the ladder rung ids — a fixed set, so enumerate them for the static export.
export function generateStaticParams() {
  return LADDER.map((rung) => ({ topic: rung.id }));
}

export const dynamicParams = false;

export default async function PracticePage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;

  return (
    <main className="flex-1">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-2xl items-baseline justify-between px-6 py-4">
          <Link href="/" className="font-serif text-lg">
            BigBrain
          </Link>
          <span className="text-xs uppercase tracking-widest text-faint">Practice</span>
        </div>
      </header>
      <PracticeSession topic={decodeURIComponent(topic)} />
    </main>
  );
}
