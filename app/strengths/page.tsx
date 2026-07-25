import Link from "next/link";
import { Strengths } from "@/components/Strengths";

export const metadata = {
  title: "Strengths — BigBrain",
};

export default function StrengthsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-14">
      <Link href="/" className="text-xs uppercase tracking-widest text-faint">
        BigBrain
      </Link>
      <h1 className="mt-3 font-serif text-3xl tracking-tight">Strengths</h1>
      <p className="mt-1 text-sm text-muted">
        Every topic you have met, weakest first. Practise any of them without touching your
        hundred-day progress.
      </p>

      <div className="mt-10">
        <Strengths />
      </div>
    </main>
  );
}
