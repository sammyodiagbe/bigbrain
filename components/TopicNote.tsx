"use client";

/**
 * "What is this, and why does it matter?" for the topic of the current problem.
 *
 * Collapsed by default so it never competes with the problem itself, and placed
 * above the answer box so the context is read before the work, not after it.
 * Drilling a technique without knowing what it is for is the quickest way to
 * stop caring about it.
 */

import { useState } from "react";
import { rungById } from "@/lib/ladder";
import { SUBJECT_LABELS } from "@/lib/types";
import { MathText } from "@/components/Tex";

export function TopicNote({ topic }: { topic: string }) {
  const [open, setOpen] = useState(false);
  const rung = rungById(topic);

  // A topic with no ladder entry is a bug, but it must not break the session.
  if (!rung) return null;

  return (
    <div className="mt-5 rounded-lg border border-border bg-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
      >
        <span className="min-w-0">
          <span className="text-xs uppercase tracking-widest text-faint">
            {SUBJECT_LABELS[rung.subject]}
          </span>
          <span className="ml-2 font-serif text-base">{rung.label}</span>
        </span>
        <span className="shrink-0 text-xs text-muted">
          {open ? "Hide" : "Why this matters"}
        </span>
      </button>

      {open ? (
        <div className="border-t border-border px-4 py-4">
          <p className="font-serif text-base leading-relaxed">
            <MathText>{rung.what}</MathText>
          </p>

          <h3 className="mt-4 text-xs font-medium uppercase tracking-widest text-faint">
            Where it shows up
          </h3>
          <ul className="mt-2 space-y-1.5">
            {rung.uses.map((use) => (
              <li key={use} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
                <span>{use}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
