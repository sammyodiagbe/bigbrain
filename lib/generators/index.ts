/**
 * Generator registry: ladder rung id -> problem generator.
 *
 * Coverage is deliberately partial and grows over time. `generatorFor` falls
 * back to the nearest *lower* covered rung rather than failing, so a day always
 * has ten problems and never serves work above what the learner has reached.
 */

import type { Generator } from "../types";
import { LADDER, rungIndex } from "../ladder";
import { build, xPower } from "./shared";
import { ADVANCED_GENERATORS } from "./advanced";

const CORE_GENERATORS: Record<string, Generator> = {
  "arith.multiplication": (rng, day, index) => {
    const a = rng.int(6, 12);
    const b = rng.int(6, 12);
    return build("arith.multiplication", "math", day, index, {
      prompt: `Compute $${a} \\times ${b}$.`,
      answer: { kind: "number", value: a * b },
      solution: (() => {
        // Anchor on ten and correct: b >= 10 adds the excess, b < 10 subtracts
        // the shortfall. Both are easier mentally than the raw product.
        const offset = b - 10;
        const adjust = Math.abs(offset) * a;
        return [
          `Multiplying by $10$ is easy, so start there and correct afterwards.`,
          `$${a} \\times 10 = ${a * 10}$.`,
          offset === 0
            ? `Here $${b}$ *is* $10$, so no correction is needed.`
            : `$${b}$ is $${Math.abs(offset)}$ ${offset > 0 ? "more" : "less"} than $10$, so ${offset > 0 ? "add" : "subtract"} $${a} \\times ${Math.abs(offset)} = ${adjust}$.`,
          `$${a * 10} ${offset > 0 ? "+" : "-"} ${adjust} = ${a * b}$.`,
          `$${a} \\times ${b} = ${a * b}$.`,
        ];
      })(),
    });
  },

  "arith.negatives": (rng, day, index) => {
    const a = rng.int(3, 15);
    const b = rng.int(3, 15);
    const subtracting = rng.bool();
    const value = subtracting ? -a - -b : -a + -b;
    return build("arith.negatives", "math", day, index, {
      prompt: subtracting
        ? `Compute $-${a} - (-${b})$.`
        : `Compute $-${a} + (-${b})$.`,
      answer: { kind: "number", value },
      solution: [
        subtracting
          ? `Two signs sit next to each other: $- (-${b})$. Subtracting a negative is the same as adding, so they collapse to a $+$.`
          : `Two signs sit next to each other: $+ (-${b})$. Adding a negative is the same as subtracting, so they collapse to a $-$.`,
        subtracting
          ? `The expression becomes $-${a} + ${b}$.`
          : `The expression becomes $-${a} - ${b}$.`,
        subtracting
          ? `Starting at $-${a}$ and moving ${b} to the right on the number line lands on $${value}$.`
          : `Starting at $-${a}$ and moving ${b} further left on the number line lands on $${value}$.`,
        `$= ${value}$`,
      ],
      hint: "Two signs in a row collapse into one.",
    });
  },

  "arith.order-of-ops": (rng, day, index) => {
    const a = rng.int(2, 12);
    const b = rng.int(2, 8);
    const c = rng.int(2, 8);
    const d = rng.int(2, 6);
    const value = a + b * c - d;
    return build("arith.order-of-ops", "math", day, index, {
      prompt: `Compute $${a} + ${b} \\times ${c} - ${d}$.`,
      answer: { kind: "number", value },
      solution: [
        `Scan the expression for multiplication or division first — those bind more tightly than $+$ and $-$.`,
        `The only one here is $${b} \\times ${c}$, so evaluate it: $${b} \\times ${c} = ${b * c}$.`,
        `Rewrite with that replaced: $${a} + ${b * c} - ${d}$.`,
        `Now only addition and subtraction remain, so work left to right: $${a} + ${b * c} = ${a + b * c}$.`,
        `Then $${a + b * c} - ${d} = ${value}$.`,
      ],
      hint: "Multiplication and division come before addition and subtraction.",
    });
  },

  "arith.fractions": (rng, day, index) => {
    const b = rng.choice([3, 4, 5, 6, 8]);
    const d = rng.choice([2, 3, 4, 6]);
    const a = rng.int(1, b - 1);
    const c = rng.int(1, d - 1);
    const value = a / b + c / d;
    return build("arith.fractions", "math", day, index, {
      prompt: `Compute $\\frac{${a}}{${b}} + \\frac{${c}}{${d}}$. Give a fraction or a decimal.`,
      answer: { kind: "number", value },
      solution: [
        `Fractions can only be added when they are cut into the same size pieces, so both need the same denominator.`,
        `Multiplying the denominators always gives a common one: $${b} \\times ${d} = ${b * d}$.`,
        `Rewrite the first: multiply top and bottom by $${d}$, giving $\\frac{${a}}{${b}} = \\frac{${a * d}}{${b * d}}$.`,
        `Rewrite the second: multiply top and bottom by $${b}$, giving $\\frac{${c}}{${d}} = \\frac{${c * b}}{${b * d}}$.`,
        `Now the denominators match, so add the numerators: $\\frac{${a * d}}{${b * d}} + \\frac{${c * b}}{${b * d}} = \\frac{${a * d + c * b}}{${b * d}}$.`,
        `As a decimal that is $${Number(value.toFixed(6))}$.`,
      ],
      hint: "Rewrite both fractions over the same denominator first.",
    });
  },

  "arith.decimals": (rng, day, index) => {
    const total = rng.int(20, 400);
    const percent = rng.choice([5, 10, 12, 15, 20, 25, 40]);
    const value = (total * percent) / 100;
    return build("arith.decimals", "math", day, index, {
      prompt: `Find $${percent}\\%$ of $${total}$.`,
      answer: { kind: "number", value },
      solution: [
        `"Per cent" means "per hundred", so $${percent}\\%$ is $${percent}$ out of every $100$.`,
        `Write it as a fraction: $\\frac{${percent}}{100}$, which as a decimal is $${percent / 100}$.`,
        `"Of" means multiply, so the calculation is $${percent / 100} \\times ${total}$.`,
        `$${percent / 100} \\times ${total} = ${value}$.`,
      ],
      hint: "Per cent means 'out of a hundred' — turn it into a decimal first.",
    });
  },

  "arith.powers": (rng, day, index) => {
    const base = rng.int(2, 9);
    const exponent = rng.int(2, 4);
    return build("arith.powers", "math", day, index, {
      prompt: `Compute $${base}^{${exponent}}$.`,
      answer: { kind: "number", value: base ** exponent },
      solution: [
        `An exponent counts how many times the base is used as a factor — $${base}^{${exponent}}$ means $${exponent}$ copies of $${base}$ multiplied together.`,
        `Write it out: $${Array(exponent).fill(base).join(" \\times ")}$.`,
        `Multiply step by step, keeping a running total: ${Array.from({ length: exponent - 1 }, (_unused, i) => `$${base ** (i + 2)}$`).join(", then ")}.`,
        `$${base}^{${exponent}} = ${base ** exponent}$.`,
      ],
    });
  },

  "algebra.evaluate": (rng, day, index) => {
    const a = rng.int(2, 7);
    const b = rng.nonZeroInt(-9, 9);
    const x = rng.int(2, 9);
    const value = a * x * x + b;
    return build("algebra.evaluate", "math", day, index, {
      prompt: `Evaluate $${a}x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}$ when $x = ${x}$.`,
      answer: { kind: "number", value },
      solution: [
        `Substituting means replacing every $x$ with $${x}$, then following the order of operations.`,
        `The expression becomes $${a}(${x})^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}$.`,
        `Powers come before multiplication, so square first: $(${x})^2 = ${x * x}$.`,
        `Now multiply: $${a} \\times ${x * x} = ${a * x * x}$.`,
        `Finally ${b < 0 ? "subtract" : "add"}: $${a * x * x} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${value}$.`,
      ],
      hint: "Square before you multiply.",
    });
  },

  "algebra.one-step": (rng, day, index) => {
    const a = rng.int(2, 9);
    const x = rng.int(2, 12);
    return build("algebra.one-step", "math", day, index, {
      prompt: `Solve for $x$: $${a}x = ${a * x}$.`,
      answer: { kind: "number", value: x },
      solution: [
        `$x$ is currently multiplied by $${a}$. To undo a multiplication, divide.`,
        `Whatever is done to one side must be done to the other, or the equation stops being true.`,
        `Divide both sides by $${a}$: $\\frac{${a}x}{${a}} = \\frac{${a * x}}{${a}}$.`,
        `The left side simplifies to $x$, giving $x = ${x}$.`,
      ],
    });
  },

  "algebra.multi-step": (rng, day, index) => {
    const a = rng.int(2, 8);
    const x = rng.int(2, 12);
    const b = rng.nonZeroInt(-12, 12);
    const c = a * x + b;
    return build("algebra.multi-step", "math", day, index, {
      prompt: `Solve for $x$: $${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${c}$.`,
      answer: { kind: "number", value: x },
      solution: [
        `The goal is to get $x$ on its own. Undo the operations in reverse order — the $${b < 0 ? "-" : "+"} ${Math.abs(b)}$ comes off first, then the $\\times ${a}$.`,
        `${b < 0 ? "Add" : "Subtract"} $${Math.abs(b)}$ ${b < 0 ? "to" : "from"} **both** sides to keep the equation balanced:`,
        `$${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)} ${b < 0 ? "+" : "-"} ${Math.abs(b)} = ${c} ${b < 0 ? "+" : "-"} ${Math.abs(b)}$, which leaves $${a}x = ${a * x}$.`,
        `Now $x$ is multiplied by $${a}$, so divide both sides by $${a}$:`,
        `$x = \\frac{${a * x}}{${a}} = ${x}$.`,
        `Check by substituting back: $${a}(${x}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${a * x} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${c}$. ✓`,
      ],
      hint: "Undo the addition first, then the multiplication.",
    });
  },

  "algebra.expanding": (rng, day, index) => {
    const p = rng.nonZeroInt(-6, 6);
    const q = rng.nonZeroInt(-6, 6);
    const linear = p + q;
    const constant = p * q;
    return build("algebra.expanding", "math", day, index, {
      prompt: `Expand $(x ${p < 0 ? "-" : "+"} ${Math.abs(p)})(x ${q < 0 ? "-" : "+"} ${Math.abs(q)})$. Give a polynomial in $x$.`,
      answer: { kind: "expression", value: `x^2 + (${linear})*x + (${constant})`, vars: ["x"] },
      solution: [
        `Every term in the first bracket must multiply every term in the second — four products in total.`,
        `First terms: $x \\times x = x^2$.`,
        `Outer terms: $x \\times (${q}) = ${q}x$.`,
        `Inner terms: $(${p}) \\times x = ${p}x$.`,
        `Last terms: $(${p}) \\times (${q}) = ${constant}$.`,
        `Add them: $x^2 ${q < 0 ? "-" : "+"} ${Math.abs(q)}x ${p < 0 ? "-" : "+"} ${Math.abs(p)}x ${constant < 0 ? "-" : "+"} ${Math.abs(constant)}$.`,
        `The two middle terms are like terms, so combine them: $${q}x + ${p}x = ${linear}x$.`,
        `$x^2 ${linear < 0 ? "-" : "+"} ${Math.abs(linear) === 1 ? "" : Math.abs(linear)}x ${constant < 0 ? "-" : "+"} ${Math.abs(constant)}$`,
      ],
      hint: "Every term in the first bracket multiplies every term in the second.",
    });
  },

  "algebra.factoring": (rng, day, index) => {
    const [p, q] = rng.sample([2, 3, 4, 5, 6, 7], 2).sort((m, n) => m - n);
    return build("algebra.factoring", "math", day, index, {
      prompt: `Solve $x^2 + ${p + q}x + ${p * q} = 0$. Give the **larger** root.`,
      answer: { kind: "number", value: -p },
      solution: [
        `Two numbers multiplying to $${p * q}$ and adding to $${p + q}$: $${p}$ and $${q}$.`,
        `$(x + ${p})(x + ${q}) = 0$, so $x = -${p}$ or $x = -${q}$.`,
        `The larger is $-${p}$.`,
      ],
      hint: "Find two numbers that multiply to the constant and add to the middle coefficient.",
    });
  },

  "algebra.quadratics": (rng, day, index) => {
    // Built from known roots so the discriminant is always a perfect square.
    const a = rng.int(1, 3);
    const r1 = rng.nonZeroInt(-6, 6);
    let r2 = rng.nonZeroInt(-6, 6);
    if (r2 === r1) r2 = r1 + 1;
    const larger = Math.max(r1, r2);
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    const term = (coefficient: number, symbol: string) =>
      `${coefficient < 0 ? "-" : "+"} ${Math.abs(coefficient)}${symbol}`;
    return build("algebra.quadratics", "math", day, index, {
      prompt: `Solve $${a === 1 ? "" : a}x^2 ${term(b, "x")} ${term(c, "")} = 0$. Give the **larger** root.`,
      answer: { kind: "number", value: larger },
      solution: [
        `Read off the coefficients: $a = ${a}$, $b = ${b}$, $c = ${c}$.`,
        `The quadratic formula is $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.`,
        `Compute the discriminant first — it decides how many real roots there are: $b^2 - 4ac = (${b})^2 - 4(${a})(${c}) = ${b * b} - ${4 * a * c} = ${b * b - 4 * a * c}$.`,
        `It is positive, so there are two real roots. Its square root is $\\sqrt{${b * b - 4 * a * c}} = ${Math.sqrt(b * b - 4 * a * c)}$.`,
        `Substitute in: $x = \\frac{${-b} \\pm ${Math.sqrt(b * b - 4 * a * c)}}{${2 * a}}$.`,
        `Taking the $+$ branch gives one root and the $-$ branch the other: $x = ${Math.max(r1, r2)}$ and $x = ${Math.min(r1, r2)}$.`,
        `The larger root is $${larger}$.`,
      ],
      hint: "The quadratic formula always works, even when factoring is awkward.",
    });
  },

  "algebra.systems": (rng, day, index) => {
    const x = rng.nonZeroInt(-6, 6);
    const y = rng.nonZeroInt(-6, 6);
    const a = rng.int(1, 5);
    const b = rng.nonZeroInt(-5, 5);
    const c = rng.int(1, 5);
    const d = rng.nonZeroInt(-5, 5);
    // Guard against a singular system, which would have no unique solution.
    if (a * d - b * c === 0) {
      return CORE_GENERATORS["algebra.multi-step"](rng, day, index);
    }
    return build("algebra.systems", "math", day, index, {
      prompt: `Solve the system and give $x$:\n\n$$${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}y = ${a * x + b * y}$$\n$$${c}x ${d < 0 ? "-" : "+"} ${Math.abs(d)}y = ${c * x + d * y}$$`,
      answer: { kind: "number", value: x },
      solution: [
        `Two unknowns need two equations. The plan is to combine them so that one unknown cancels, leaving a single equation in the other.`,
        `Multiply the first equation by $${d}$ and the second by $${b}$ — chosen so the $y$ coefficients become equal in size.`,
        `Subtract one from the other. The $y$ terms cancel, leaving only $x$.`,
        `Solving that gives $x = ${x}$.`,
        `Substituting $x = ${x}$ back into either original equation gives $y = ${y}$.`,
        `Check in the first equation: $${a}(${x}) ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${y}) = ${a * x + b * y}$. ✓`,
      ],
      hint: "Multiply one equation through so one variable cancels when you add or subtract.",
    });
  },

  "geom.pythagoras": (rng, day, index) => {
    const [a, b, c] = rng.choice([
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
      [9, 12, 15],
    ]);
    const findHypotenuse = rng.bool(0.6);
    return build("geom.pythagoras", "math", day, index, {
      prompt: findHypotenuse
        ? `A right-angled triangle has legs $${a}$ and $${b}$. Find the hypotenuse.`
        : `A right-angled triangle has hypotenuse $${c}$ and one leg $${a}$. Find the other leg.`,
      figure: {
        kind: "right-triangle",
        a,
        b,
        labelA: String(a),
        labelB: findHypotenuse ? String(b) : "?",
        labelC: findHypotenuse ? "?" : String(c),
      },
      answer: { kind: "number", value: findHypotenuse ? c : b },
      solution: findHypotenuse
        ? [
            `Pythagoras' theorem: in a right-angled triangle, $a^2 + b^2 = c^2$, where $c$ is the hypotenuse (the side opposite the right angle).`,
            `Square each leg: $${a}^2 = ${a * a}$ and $${b}^2 = ${b * b}$.`,
            `Add them: $${a * a} + ${b * b} = ${c * c}$. This is $c^2$, not $c$.`,
            `Take the square root to undo the squaring: $c = \\sqrt{${c * c}} = ${c}$.`,
          ]
        : [
            `Pythagoras' theorem: $a^2 + b^2 = c^2$, with $c = ${c}$ the hypotenuse and $a = ${a}$ the known leg.`,
            `Here the hypotenuse is known and a leg is missing, so rearrange to $b^2 = c^2 - a^2$ — subtract, don't add.`,
            `Square the known sides: $${c}^2 = ${c * c}$ and $${a}^2 = ${a * a}$.`,
            `Subtract: $b^2 = ${c * c} - ${a * a} = ${b * b}$.`,
            `Take the square root: $b = \\sqrt{${b * b}} = ${b}$.`,
          ],
      hint: "The square on the hypotenuse equals the sum of the squares on the legs.",
    });
  },

  "trig.right-triangle": (rng, day, index) => {
    const angle = rng.choice([30, 45, 60]);
    const hypotenuse = rng.int(4, 20);
    const wantOpposite = rng.bool();
    const radians = (angle * Math.PI) / 180;
    const value = hypotenuse * (wantOpposite ? Math.sin(radians) : Math.cos(radians));
    return build("trig.right-triangle", "math", day, index, {
      prompt: `A right-angled triangle has hypotenuse $${hypotenuse}$ and an angle of $${angle}^\\circ$. Find the length of the side **${wantOpposite ? "opposite" : "adjacent to"}** that angle. Round to 3 decimal places.`,
      answer: { kind: "number", value, tolerance: 1e-3 },
      solution: [
        `Label the sides relative to the $${angle}^\\circ$ angle: the hypotenuse is $${hypotenuse}$, and we want the **${wantOpposite ? "opposite" : "adjacent"}** side.`,
        `SOH-CAH-TOA picks the ratio: ${wantOpposite ? "sine uses opposite over hypotenuse" : "cosine uses adjacent over hypotenuse"}, and both of those are what we have.`,
        wantOpposite
          ? `$\\sin ${angle}^\\circ = \\frac{\\text{opposite}}{\\text{hypotenuse}} = \\frac{\\text{opposite}}{${hypotenuse}}$`
          : `$\\cos ${angle}^\\circ = \\frac{\\text{adjacent}}{\\text{hypotenuse}} = \\frac{\\text{adjacent}}{${hypotenuse}}$`,
        `Rearrange to isolate the unknown: multiply both sides by $${hypotenuse}$.`,
        `$${hypotenuse} \\times ${wantOpposite ? "\\sin" : "\\cos"} ${angle}^\\circ = ${hypotenuse} \\times ${(wantOpposite ? Math.sin((angle * Math.PI) / 180) : Math.cos((angle * Math.PI) / 180)).toFixed(4)} = ${value.toFixed(3)}$`,
      ],
      hint: "SOH-CAH-TOA: pick the ratio that uses the hypotenuse and the side you want.",
    });
  },

  "calc.derivatives": (rng, day, index) => {
    const k = rng.int(2, 9);
    const n = rng.int(2, 6);
    const m = rng.nonZeroInt(-9, 9);
    return build("calc.derivatives", "math", day, index, {
      prompt: `Differentiate $y = ${k}x^{${n}} ${m < 0 ? "-" : "+"} ${Math.abs(m)}x$. Give $\\frac{dy}{dx}$ in terms of $x$.`,
      answer: { kind: "expression", value: `${k * n}*x^${n - 1} + (${m})`, vars: ["x"] },
      solution: [
        `Differentiation is linear, so each term can be handled on its own and the results added.`,
        `The power rule says $\\frac{d}{dx}(ax^n) = anx^{n-1}$ — multiply by the power, then drop the power by one.`,
        `First term: $a = ${k}$ and $n = ${n}$, so $\\frac{d}{dx}(${k}x^{${n}}) = ${k} \\times ${n} \\, x^{${n}-1} = ${k * n}${xPower(n - 1)}$.`,
        `Second term: $${m < 0 ? "-" : "+"}${Math.abs(m)}x$ is $x$ to the power $1$, so the rule gives $${m} \\times 1 \\, x^{0} = ${m}$ — the derivative of a straight line is just its slope.`,
        `Add the two: $\\frac{dy}{dx} = ${k * n}${xPower(n - 1)} ${m < 0 ? "-" : "+"} ${Math.abs(m)}$.`,
      ],
      hint: "Differentiate each term separately; the derivative of $mx$ is just $m$.",
    });
  },

  "calc.chain-rule": (rng, day, index) => {
    const a = rng.int(2, 6);
    const b = rng.nonZeroInt(-8, 8);
    const n = rng.int(2, 5);
    return build("calc.chain-rule", "math", day, index, {
      prompt: `Differentiate $y = (${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)})^{${n}}$. Give $\\frac{dy}{dx}$ in terms of $x$.`,
      answer: {
        kind: "expression",
        value: `${n * a}*(${a}*x + (${b}))^${n - 1}`,
        vars: ["x"],
      },
      solution: (() => {
        const bracket = `(${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)})`;
        // A trailing `^1` is correct but reads as unfinished working, in the
        // substituted form and in terms of u alike.
        const dropExponent = n - 1 === 1;
        const power = dropExponent ? bracket : `${bracket}^{${n - 1}}`;
        const uPower = dropExponent ? "u" : `u^{${n - 1}}`;
        return [
          `This is a function inside another function, so the chain rule applies.`,
          `Name the inside: let $u = ${a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}$. The problem becomes $y = u^{${n}}$.`,
          `The chain rule says $\\frac{dy}{dx} = \\frac{dy}{du} \\times \\frac{du}{dx}$ — differentiate the outer function, then multiply by the derivative of the inner one.`,
          `Outer: $\\frac{dy}{du} = ${n}${uPower}$ by the power rule.`,
          `Inner: $\\frac{du}{dx} = ${a}$, since the derivative of $${a}x$ is $${a}$ and the constant vanishes.`,
          `Multiply: $\\frac{dy}{dx} = ${n}${uPower} \\times ${a} = ${n * a}${uPower}$.`,
          `Substitute $u$ back: $\\frac{dy}{dx} = ${n * a}${power}$.`,
        ];
      })(),
      hint: "Differentiate the bracket as a whole, then multiply by the derivative of what is inside it.",
    });
  },

  "calc.integrals": (rng, day, index) => {
    const k = rng.int(2, 9);
    const n = rng.int(1, 5);
    const upper = rng.int(1, 4);
    const value = (k * upper ** (n + 1)) / (n + 1);
    return build("calc.integrals", "math", day, index, {
      prompt: `Evaluate $\\int_0^{${upper}} ${k}x^{${n}}\\,dx$.`,
      answer: { kind: "number", value },
      solution: [
        `Find the antiderivative first, then evaluate it at the limits.`,
        `The power rule for integration reverses differentiation: raise the power by one and divide by the new power.`,
        `$\\int ${k}x^{${n}}\\,dx = \\frac{${k}}{${n + 1}}x^{${n + 1}}$.`,
        `For a definite integral, evaluate at the top limit and subtract the value at the bottom.`,
        `At $x = ${upper}$: $\\frac{${k}}{${n + 1}} \\times ${upper ** (n + 1)} = ${value}$.`,
        `At $x = 0$ every term has a factor of $0$, so it contributes nothing.`,
        `The integral is $${value} - 0 = ${value}$.`,
      ],
      hint: "Raise the power by one and divide by the new power.",
    });
  },

  "phys.kinematics-1d": (rng, day, index) => {
    const u = rng.int(0, 20);
    const a = rng.int(1, 10);
    const t = rng.int(2, 12);
    const v = u + a * t;
    return build("phys.kinematics-1d", "physics", day, index, {
      prompt: `An object starts at $${u}\\ \\mathrm{m/s}$ and accelerates uniformly at $${a}\\ \\mathrm{m/s^2}$ for $${t}\\ \\mathrm{s}$. Find its final speed, in m/s.`,
      answer: { kind: "number", value: v, unit: "m/s" },
      solution: [
        `List what is known: initial speed $u = ${u}\\ \\mathrm{m/s}$, acceleration $a = ${a}\\ \\mathrm{m/s^2}$, time $t = ${t}\\ \\mathrm{s}$. The final speed $v$ is wanted.`,
        `The equation linking exactly those four is $v = u + at$ — no distance appears, which is why this one fits.`,
        `Acceleration is the gain in speed each second, so $at$ is the total speed gained: $${a} \\times ${t} = ${a * t}\\ \\mathrm{m/s}$.`,
        `Add that to the speed it already had: $v = ${u} + ${a * t} = ${v}\\ \\mathrm{m/s}$.`,
      ],
      hint: "Which equation links initial speed, acceleration, time and final speed?",
    });
  },

  "ee.ohms-law": (rng, day, index) => {
    const resistance = rng.choice([100, 220, 470, 1000, 2200, 4700]);
    const currentMa = rng.int(1, 50);
    const volts = (resistance * currentMa) / 1000;
    return build("ee.ohms-law", "ee", day, index, {
      prompt: `A current of $${currentMa}\\ \\mathrm{mA}$ flows through a $${resistance}\\ \\Omega$ resistor. Find the voltage across it, in volts.`,
      answer: { kind: "number", value: volts, unit: "V" },
      solution: [
        `Ohm's law relates the three quantities: $V = IR$.`,
        `The units must agree before multiplying. Ohm's law needs amps, but the current is given in milliamps.`,
        `Convert: $${currentMa}\\ \\mathrm{mA} = \\frac{${currentMa}}{1000} = ${currentMa / 1000}\\ \\mathrm{A}$.`,
        `Substitute: $V = ${currentMa / 1000} \\times ${resistance}$.`,
        `$V = ${volts}\\ \\mathrm{V}$.`,
        `Sanity check: milliamps through kilo-ohms lands in volts, so the size is believable.`,
      ],
      hint: "Convert the current to amps before multiplying.",
    });
  },

  "ee.series-parallel": (rng, day, index) => {
    const r1 = rng.choice([100, 220, 470, 1000]);
    const r2 = rng.choice([100, 220, 470, 1000]);
    const parallel = rng.bool();
    const value = parallel ? (r1 * r2) / (r1 + r2) : r1 + r2;
    return build("ee.series-parallel", "ee", day, index, {
      prompt: `Two resistors, $${r1}\\ \\Omega$ and $${r2}\\ \\Omega$, are connected in **${parallel ? "parallel" : "series"}**. Find the total resistance, in ohms.`,
      answer: { kind: "number", value, unit: "ohm", tolerance: 1e-3 },
      solution: parallel
        ? [
            `$\\frac{1}{R} = \\frac{1}{${r1}} + \\frac{1}{${r2}}$`,
            `$R = \\frac{${r1} \\times ${r2}}{${r1} + ${r2}} = ${value.toFixed(3)}\\ \\Omega$`,
          ]
        : [
            `In series there is only one path, so the same current passes through both resistors.`,
            `Each resistor drops its own voltage, and those drops add — which means the resistances add too.`,
            `$R = R_1 + R_2 = ${r1} + ${r2}$.`,
            `$R = ${value}\\ \\Omega$. Note it is larger than either resistor alone, as series resistance always is.`,
          ],
      hint: parallel ? "The product over the sum works for exactly two resistors." : undefined,
    });
  },
};

/**
 * Core plus advanced. Split across files only for readability — the registry is
 * a single flat map from rung id to generator.
 */
const GENERATORS: Record<string, Generator> = { ...CORE_GENERATORS, ...ADVANCED_GENERATORS };

/** Rung ids that currently have a real generator, in ladder order. */
export const COVERED_RUNGS: readonly string[] = LADDER.map((r) => r.id).filter(
  (id) => id in GENERATORS,
);

/**
 * The generator for a rung, or the nearest covered rung *below* it.
 *
 * Falling back downward rather than upward matters: serving something easier
 * than the target wastes a slot, while serving something harder presents
 * material the learner has not reached yet.
 */
export function generatorFor(rungId: string): { generate: Generator; actualRung: string } {
  if (rungId in GENERATORS) return { generate: GENERATORS[rungId], actualRung: rungId };

  const target = rungIndex(rungId);
  for (let i = target - 1; i >= 0; i--) {
    const candidate = LADDER[i].id;
    if (candidate in GENERATORS) {
      return { generate: GENERATORS[candidate], actualRung: candidate };
    }
  }

  // Nothing below is covered either; the lowest rung always is.
  const first = COVERED_RUNGS[0];
  return { generate: GENERATORS[first], actualRung: first };
}

export function hasGenerator(rungId: string): boolean {
  return rungId in GENERATORS;
}
