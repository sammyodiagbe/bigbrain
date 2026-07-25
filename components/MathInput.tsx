"use client";

/**
 * Answer input with a symbol palette and a live rendered preview.
 *
 * The stored value stays plain text (`x^2 + x - 6`) — that is what the answer
 * checker has been tested against, and keeping it as the source of truth means
 * the palette can never change the meaning of a submission. The preview is
 * derived, display-only, and allowed to fail: mid-typing input like `x^` simply
 * renders nothing rather than throwing.
 *
 * The preview doubles as a correctness signal. It shows the *normalized* form,
 * so what the learner sees rendered is exactly what will be graded.
 */

import { useMemo, useRef } from "react";
import { parse } from "mathjs";
import { normalize } from "@/lib/answer";
import { Tex } from "@/components/Tex";

type PaletteItem = {
  /** What the button shows. */
  label: string;
  /** Accessible name and tooltip. */
  title: string;
  /** Text inserted when there is no selection. */
  insert: string;
  /** Characters to step the caret back after inserting, e.g. to land inside `()`. */
  caretBack?: number;
  /** When text is selected, wrap it in these instead of replacing it. */
  wrap?: [string, string];
};

const PALETTE: readonly PaletteItem[] = [
  { label: "x²", title: "Square", insert: "^2" },
  { label: "xⁿ", title: "Power", insert: "^" },
  { label: "√", title: "Square root", insert: "sqrt()", caretBack: 1, wrap: ["sqrt(", ")"] },
  { label: "a/b", title: "Fraction", insert: "/" },
  { label: "π", title: "Pi", insert: "pi" },
  { label: "( )", title: "Brackets", insert: "()", caretBack: 1, wrap: ["(", ")"] },
];

export function MathInput({
  value,
  onChange,
  onSubmit,
  disabled,
  autoFocus,
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function apply(item: PaletteItem) {
    const el = inputRef.current;
    if (!el || disabled) return;

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? start;
    const selected = value.slice(start, end);

    let inserted: string;
    let caret: number;

    if (selected && item.wrap) {
      // Wrapping a selection is almost always the intent: select `x+1`, press
      // √, get `sqrt(x+1)` with the caret after it.
      inserted = item.wrap[0] + selected + item.wrap[1];
      caret = start + inserted.length;
    } else {
      inserted = item.insert;
      caret = start + inserted.length - (item.caretBack ?? 0);
    }

    onChange(value.slice(0, start) + inserted + value.slice(end));

    // The DOM node still holds the old value until React commits, so the caret
    // has to be placed on the next frame.
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  }

  const preview = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    try {
      // Preview the normalized form so it matches what the checker will read.
      return parse(normalize(trimmed)).toTex();
    } catch {
      // Half-typed input is expected, not exceptional.
      return null;
    }
  }, [value]);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-1.5">
        {PALETTE.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => apply(item)}
            disabled={disabled}
            title={item.title}
            aria-label={item.title}
            className="min-w-10 rounded-md border border-border bg-surface px-2.5 py-1.5 font-serif text-sm text-foreground transition-colors hover:border-border-strong hover:bg-surface-sunken disabled:opacity-40"
          >
            {item.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="mt-2 flex gap-2"
      >
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          placeholder="Your answer"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          aria-label="Your answer"
          className="min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-3 py-2 font-mono text-base outline-none placeholder:text-faint focus:border-accent disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={disabled}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-contrast disabled:opacity-40"
        >
          Check
        </button>
      </form>

      {/* Reserved height keeps the layout from jumping as the preview appears. */}
      <div className="mt-2 flex min-h-8 items-center gap-2">
        {preview ? (
          <>
            <span className="text-xs uppercase tracking-widest text-faint">Reads as</span>
            <Tex className="text-lg">{preview}</Tex>
          </>
        ) : null}
      </div>
    </div>
  );
}
