import Link from "next/link";
import { notFound } from "next/navigation";
import { DayLoader } from "@/components/DayLoader";
import { TOTAL_DAYS } from "@/lib/types";

// A static export needs every dynamic route enumerated at build time. The days
// are a fixed 1..TOTAL_DAYS, so list them all and refuse anything else.
export function generateStaticParams() {
  return Array.from({ length: TOTAL_DAYS }, (_, i) => ({ day: String(i + 1) }));
}

export const dynamicParams = false;

export default async function DayPage({ params }: { params: Promise<{ day: string }> }) {
  const { day: dayParam } = await params;
  const day = Number(dayParam);

  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) notFound();

  return (
    <main className="flex-1">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-2xl items-baseline justify-between px-6 py-4">
          <Link href="/" className="font-serif text-lg">
            BigBrain
          </Link>
          <span className="text-xs uppercase tracking-widest text-faint">
            {day === 1 ? "Day 1 · Placement" : `Day ${day}`}
          </span>
        </div>
      </header>
      <DayLoader day={day} />
    </main>
  );
}
