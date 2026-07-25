import { Dashboard } from "@/components/Dashboard";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-14">
      <h1 className="font-serif text-3xl tracking-tight">BigBrain</h1>
      <p className="mt-1 text-sm text-muted">
        Ten problems a day, a hundred days — mathematics, physics, electrical engineering.
      </p>

      <div className="mt-10">
        <Dashboard />
      </div>
    </main>
  );
}
