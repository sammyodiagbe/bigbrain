import Link from "next/link";
import { DaySummary } from "@/components/DaySummary";
import { TOTAL_DAYS } from "@/lib/types";
import { notFound } from "next/navigation";

// Mirror the day route: a static export must enumerate every day up front.
export function generateStaticParams() {
  return Array.from({ length: TOTAL_DAYS }, (_, i) => ({ day: String(i + 1) }));
}

export const dynamicParams = false;

export default async function CompletePage({ params }: { params: Promise<{ day: string }> }) {
  const { day: dayParam } = await params;
  const day = Number(dayParam);
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
      <Link href="/" className="text-xs uppercase tracking-widest text-faint">
        BigBrain
      </Link>
      <DaySummary day={day} />
    </main>
  );
}
