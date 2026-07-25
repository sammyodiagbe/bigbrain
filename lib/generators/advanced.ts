/**
 * Generators for the upper ladder: late calculus, mechanics, circuits, and the
 * advanced rungs.
 *
 * These exist because pacing is bounded by how many rungs can actually be
 * taught, not by how many are listed. With only a handful of covered rungs
 * above a strong placement, the schedule had to spend twenty-five days on each
 * one; the fix is more material, not a cleverer scheduler.
 *
 * Every answer here is exactly computable, so each problem can be checked
 * against its own answer key by the test suite.
 */

import type { Generator } from "../types";
import { build, tidy } from "./shared";

export const ADVANCED_GENERATORS: Record<string, Generator> = {
  "calc.limits": (rng, day, index) => {
    const a = rng.int(2, 9);
    return build("calc.limits", "math", day, index, {
      prompt: `Evaluate $\\lim_{x \\to ${a}} \\frac{x^2 - ${a * a}}{x - ${a}}$.`,
      answer: { kind: "number", value: 2 * a },
      solution: [
        `Substituting $x = ${a}$ directly gives $\\frac{0}{0}$, which is indeterminate — it tells us nothing, so the expression must be simplified first.`,
        `The numerator is a difference of two squares: $x^2 - ${a * a} = (x - ${a})(x + ${a})$.`,
        `$\\frac{(x - ${a})(x + ${a})}{x - ${a}}$ — the $(x - ${a})$ factors cancel, valid because $x \\to ${a}$ means $x$ is near $${a}$ but never equal to it.`,
        `That leaves $\\lim_{x \\to ${a}} (x + ${a})$, which is now safe to substitute into.`,
        `$${a} + ${a} = ${2 * a}$.`,
      ],
      hint: "Direct substitution gives 0/0 — factor the numerator first.",
    });
  },

  "calc.optimisation": (rng, day, index) => {
    const perimeter = rng.int(5, 30) * 4;
    const side = perimeter / 4;
    return build("calc.optimisation", "math", day, index, {
      prompt: `A rectangle has a perimeter of $${perimeter}$. What is the largest possible area?`,
      answer: { kind: "number", value: side * side },
      solution: [
        `Call the sides $x$ and $y$. The perimeter fixes them together: $2x + 2y = ${perimeter}$, so $y = ${perimeter / 2} - x$.`,
        `Write the quantity being maximised in one variable: $A = xy = x(${perimeter / 2} - x) = ${perimeter / 2}x - x^2$.`,
        `At a maximum the rate of change is zero, so differentiate and set to zero: $\\frac{dA}{dx} = ${perimeter / 2} - 2x = 0$.`,
        `Solving gives $x = ${side}$, and then $y = ${perimeter / 2} - ${side} = ${side}$ — the optimum is a square.`,
        `$\\frac{d^2A}{dx^2} = -2 < 0$ confirms it is a maximum rather than a minimum.`,
        `$A = ${side} \\times ${side} = ${side * side}$.`,
      ],
      hint: "Express the area in one variable, then differentiate and set to zero.",
    });
  },

  "calc.integration-techniques": (rng, day, index) => {
    const n = rng.int(2, 5);
    // ∫₀¹ 2x(x²+1)ⁿ dx, by u = x²+1, du = 2x dx → ∫₁² uⁿ du
    const value = (2 ** (n + 1) - 1) / (n + 1);
    return build("calc.integration-techniques", "math", day, index, {
      prompt: `Evaluate $\\int_0^1 2x\\,(x^2 + 1)^{${n}}\\,dx$.`,
      answer: { kind: "number", value, tolerance: 1e-4 },
      solution: [
        `The integrand contains a function and (a multiple of) its own derivative, which is the signal for substitution.`,
        `Let $u = x^2 + 1$. Then $\\frac{du}{dx} = 2x$, so $du = 2x\\,dx$ — exactly the leftover factor.`,
        `The limits must change too, since the variable has: when $x = 0$, $u = 1$; when $x = 1$, $u = 2$.`,
        `The integral becomes $\\int_1^2 u^{${n}}\\,du$, which is a basic power rule.`,
        `$\\int u^{${n}}\\,du = \\frac{u^{${n + 1}}}{${n + 1}}$.`,
        `Evaluate: $\\frac{2^{${n + 1}}}{${n + 1}} - \\frac{1^{${n + 1}}}{${n + 1}} = \\frac{${2 ** (n + 1)} - 1}{${n + 1}} = ${tidy(value)}$.`,
      ],
      hint: "Substitute u = x² + 1 and change the limits with it.",
    });
  },

  "phys.energy": (rng, day, index) => {
    const mass = rng.int(1, 20);
    const speed = rng.int(2, 20);
    const value = 0.5 * mass * speed * speed;
    return build("phys.energy", "physics", day, index, {
      prompt: `A mass of $${mass}\\ \\mathrm{kg}$ moves at $${speed}\\ \\mathrm{m/s}$. Find its kinetic energy, in joules.`,
      answer: { kind: "number", value, unit: "J" },
      solution: [
        `Kinetic energy is $E_k = \\tfrac{1}{2}mv^2$.`,
        `The speed is squared, not the mass — square it first: $${speed}^2 = ${speed * speed}$.`,
        `Multiply by the mass: $${mass} \\times ${speed * speed} = ${mass * speed * speed}$.`,
        `Halve it: $E_k = \\tfrac{1}{2} \\times ${mass * speed * speed} = ${value}\\ \\mathrm{J}$.`,
      ],
      hint: "Square the speed before multiplying by the mass.",
    });
  },

  "phys.momentum": (rng, day, index) => {
    const m1 = rng.int(1, 10);
    const v1 = rng.int(2, 15);
    const m2 = rng.int(1, 10);
    // Perfectly inelastic collision with a stationary mass.
    const value = (m1 * v1) / (m1 + m2);
    return build("phys.momentum", "physics", day, index, {
      prompt: `A $${m1}\\ \\mathrm{kg}$ trolley moving at $${v1}\\ \\mathrm{m/s}$ collides with a stationary $${m2}\\ \\mathrm{kg}$ trolley and they stick together. Find their common speed afterwards, in m/s.`,
      answer: { kind: "number", value, unit: "m/s", tolerance: 1e-3 },
      solution: [
        `Momentum is conserved in a collision, even though kinetic energy is not when the objects stick.`,
        `Momentum before: only the moving trolley contributes. $p = ${m1} \\times ${v1} = ${m1 * v1}\\ \\mathrm{kg\\,m/s}$.`,
        `The stationary trolley carries zero momentum, so the total before is $${m1 * v1}\\ \\mathrm{kg\\,m/s}$.`,
        `After sticking they move as one object of mass $${m1} + ${m2} = ${m1 + m2}\\ \\mathrm{kg}$.`,
        `Set before equal to after: $${m1 * v1} = ${m1 + m2}v$, so $v = \\frac{${m1 * v1}}{${m1 + m2}} = ${tidy(value, 3)}\\ \\mathrm{m/s}$.`,
      ],
      hint: "Total momentum before equals total momentum after.",
    });
  },

  "ee.kirchhoff": (rng, day, index) => {
    const supply = rng.choice([5, 9, 12, 24]);
    const r1 = rng.choice([100, 220, 470, 1000]);
    const r2 = rng.choice([100, 330, 680, 1500]);
    const current = supply / (r1 + r2);
    return build("ee.kirchhoff", "ee", day, index, {
      prompt: `A $${supply}\\ \\mathrm{V}$ supply drives $${r1}\\ \\Omega$ and $${r2}\\ \\Omega$ in series. Find the current, in amps.`,
      answer: { kind: "number", value: current, unit: "A", tolerance: 1e-4 },
      solution: [
        `Kirchhoff's voltage law: around any closed loop, the supplied voltage equals the sum of the drops.`,
        `$${supply} = IR_1 + IR_2 = I(R_1 + R_2)$.`,
        `In series there is one path, so the same current $I$ flows through both — that is what lets $I$ be factored out.`,
        `$R_1 + R_2 = ${r1} + ${r2} = ${r1 + r2}\\ \\Omega$.`,
        `$I = \\frac{${supply}}{${r1 + r2}} = ${tidy(current, 6)}\\ \\mathrm{A}$ (about $${tidy(current * 1000, 2)}\\ \\mathrm{mA}$).`,
      ],
      hint: "The same current flows through both resistors in series.",
    });
  },

  "ee.power": (rng, day, index) => {
    const volts = rng.choice([5, 9, 12, 24]);
    const resistance = rng.choice([100, 220, 470, 1000]);
    const value = (volts * volts) / resistance;
    return build("ee.power", "ee", day, index, {
      prompt: `A $${resistance}\\ \\Omega$ resistor has $${volts}\\ \\mathrm{V}$ across it. Find the power dissipated, in watts.`,
      answer: { kind: "number", value, unit: "W", tolerance: 1e-4 },
      solution: [
        `Power is $P = VI$, but the current is not given — so combine it with Ohm's law.`,
        `Ohm's law gives $I = \\frac{V}{R}$. Substituting: $P = V \\times \\frac{V}{R} = \\frac{V^2}{R}$.`,
        `Square the voltage: $${volts}^2 = ${volts * volts}$.`,
        `Divide by the resistance: $P = \\frac{${volts * volts}}{${resistance}} = ${tidy(value, 6)}\\ \\mathrm{W}$.`,
        `That is about $${tidy(value * 1000, 1)}\\ \\mathrm{mW}$ — worth checking against the resistor's rating in practice.`,
      ],
      hint: "Combine P = VI with Ohm's law to remove the unknown current.",
    });
  },

  "ee.dividers": (rng, day, index) => {
    const vin = rng.choice([5, 9, 12, 24]);
    const r1 = rng.choice([1000, 2200, 4700, 10000]);
    const r2 = rng.choice([1000, 3300, 6800, 10000]);
    const value = (vin * r2) / (r1 + r2);
    return build("ee.dividers", "ee", day, index, {
      prompt: `In a voltage divider, $${vin}\\ \\mathrm{V}$ is applied across $R_1 = ${r1}\\ \\Omega$ and $R_2 = ${r2}\\ \\Omega$ in series. Find the voltage across $R_2$, in volts.`,
      answer: { kind: "number", value, unit: "V", tolerance: 1e-4 },
      solution: [
        `The same current flows through both resistors, so each takes a share of the supply in proportion to its resistance.`,
        `The divider rule states $V_2 = V_{in} \\times \\frac{R_2}{R_1 + R_2}$.`,
        `Total resistance: $${r1} + ${r2} = ${r1 + r2}\\ \\Omega$.`,
        `The fraction taken by $R_2$ is $\\frac{${r2}}{${r1 + r2}} = ${tidy(r2 / (r1 + r2), 4)}$.`,
        `$V_2 = ${vin} \\times ${tidy(r2 / (r1 + r2), 4)} = ${tidy(value, 4)}\\ \\mathrm{V}$.`,
        `Sanity check: $V_2$ must be less than $${vin}\\ \\mathrm{V}$, and larger when $R_2$ is the larger resistor.`,
      ],
      hint: "Each resistor takes a share of the supply proportional to its resistance.",
    });
  },

  "ee.capacitors": (rng, day, index) => {
    const microfarads = rng.choice([1, 10, 22, 47, 100]);
    const volts = rng.choice([5, 9, 12, 24]);
    const farads = microfarads * 1e-6;
    const value = 0.5 * farads * volts * volts;
    return build("ee.capacitors", "ee", day, index, {
      prompt: `A $${microfarads}\\ \\mu\\mathrm{F}$ capacitor is charged to $${volts}\\ \\mathrm{V}$. Find the energy stored, in joules.`,
      answer: { kind: "number", value, unit: "J", tolerance: 1e-4 },
      solution: [
        `The energy stored in a capacitor is $E = \\tfrac{1}{2}CV^2$.`,
        `Convert to base units first: $${microfarads}\\ \\mu\\mathrm{F} = ${microfarads} \\times 10^{-6} = ${farads}\\ \\mathrm{F}$.`,
        `Square the voltage: $${volts}^2 = ${volts * volts}$.`,
        `Multiply: $${farads} \\times ${volts * volts} = ${tidy(farads * volts * volts, 9)}$.`,
        `Halve it: $E = ${tidy(value, 9)}\\ \\mathrm{J}$, or about $${tidy(value * 1000, 4)}\\ \\mathrm{mJ}$.`,
      ],
      hint: "Convert microfarads to farads before substituting.",
    });
  },

  "math.complex": (rng, day, index) => {
    const [a, b] = rng.choice([
      [3, 4],
      [6, 8],
      [5, 12],
      [8, 15],
      [7, 24],
    ]);
    return build("math.complex", "math", day, index, {
      prompt: `Find the modulus of the complex number $z = ${a} + ${b}i$.`,
      answer: { kind: "number", value: Math.hypot(a, b) },
      solution: [
        `The modulus $|z|$ is the distance from the origin to the point $(${a}, ${b})$ on the Argand diagram.`,
        `That distance comes straight from Pythagoras: $|z| = \\sqrt{a^2 + b^2}$.`,
        `$a^2 = ${a * a}$ and $b^2 = ${b * b}$.`,
        `$a^2 + b^2 = ${a * a + b * b}$.`,
        `$|z| = \\sqrt{${a * a + b * b}} = ${Math.hypot(a, b)}$.`,
      ],
      hint: "The modulus is the hypotenuse of the triangle formed by the real and imaginary parts.",
    });
  },

  "math.odes": (rng, day, index) => {
    const y0 = rng.int(2, 20) * 10;
    const k = rng.choice([2, 3, 4, 5]);
    const t = rng.int(1, 4);
    // dy/dt = -y/k, so y = y0 e^(-t/k)
    const value = y0 * Math.exp(-t / k);
    return build("math.odes", "math", day, index, {
      prompt: `A quantity decays according to $\\frac{dy}{dt} = -\\frac{y}{${k}}$, with $y = ${y0}$ at $t = 0$. Find $y$ when $t = ${t}$. Round to 3 decimal places.`,
      answer: { kind: "number", value, tolerance: 1e-3 },
      solution: [
        `The rate of change is proportional to the amount present, which always gives exponential behaviour.`,
        `Separate the variables: $\\frac{dy}{y} = -\\frac{dt}{${k}}$.`,
        `Integrate both sides: $\\ln y = -\\frac{t}{${k}} + C$.`,
        `Exponentiate: $y = Ae^{-t/${k}}$, where $A = e^{C}$.`,
        `Apply the initial condition $y(0) = ${y0}$: since $e^0 = 1$, $A = ${y0}$.`,
        `At $t = ${t}$: $y = ${y0}e^{-${t}/${k}} = ${y0} \\times ${tidy(Math.exp(-t / k), 6)} = ${tidy(value, 3)}$.`,
      ],
      hint: "Separate the variables and integrate both sides.",
    });
  },

  "ee.transients": (rng, day, index) => {
    const kohms = rng.choice([1, 4.7, 10, 22]);
    const microfarads = rng.choice([1, 10, 47, 100]);
    const tau = kohms * 1000 * microfarads * 1e-6;
    return build("ee.transients", "ee", day, index, {
      prompt: `An RC circuit has $R = ${kohms}\\ \\mathrm{k\\Omega}$ and $C = ${microfarads}\\ \\mu\\mathrm{F}$. Find the time constant, in seconds.`,
      answer: { kind: "number", value: tau, unit: "s", tolerance: 1e-4 },
      solution: [
        `The time constant is $\\tau = RC$ — the time for the capacitor to reach about $63\\%$ of its final voltage.`,
        `Both quantities must be in base units. $R = ${kohms}\\ \\mathrm{k\\Omega} = ${kohms * 1000}\\ \\Omega$.`,
        `$C = ${microfarads}\\ \\mu\\mathrm{F} = ${microfarads * 1e-6}\\ \\mathrm{F}$.`,
        `$\\tau = ${kohms * 1000} \\times ${microfarads * 1e-6} = ${tidy(tau, 6)}\\ \\mathrm{s}$.`,
        `Ohms times farads gives seconds, which is a useful check that no prefix was dropped.`,
      ],
      hint: "Convert to ohms and farads before multiplying.",
    });
  },

  "phys.oscillations": (rng, day, index) => {
    const mass = rng.choice([0.1, 0.2, 0.5, 1, 2]);
    const k = rng.choice([10, 20, 50, 100]);
    const value = 2 * Math.PI * Math.sqrt(mass / k);
    return build("phys.oscillations", "physics", day, index, {
      prompt: `A mass of $${mass}\\ \\mathrm{kg}$ on a spring of stiffness $${k}\\ \\mathrm{N/m}$ oscillates freely. Find the period, in seconds. Round to 4 decimal places.`,
      answer: { kind: "number", value, unit: "s", tolerance: 1e-3 },
      solution: [
        `For a mass on a spring the period is $T = 2\\pi\\sqrt{\\frac{m}{k}}$.`,
        `A stiffer spring shortens the period and a heavier mass lengthens it, which matches the fraction's layout.`,
        `$\\frac{m}{k} = \\frac{${mass}}{${k}} = ${tidy(mass / k, 6)}$.`,
        `$\\sqrt{${tidy(mass / k, 6)}} = ${tidy(Math.sqrt(mass / k), 6)}$.`,
        `$T = 2\\pi \\times ${tidy(Math.sqrt(mass / k), 6)} = ${tidy(value, 4)}\\ \\mathrm{s}$.`,
      ],
      hint: "Divide mass by stiffness, take the square root, then multiply by 2π.",
    });
  },

  "phys.waves": (rng, day, index) => {
    const frequency = rng.choice([50, 100, 250, 440, 1000]);
    const wavelength = rng.choice([0.5, 0.75, 1.5, 2, 3.4]);
    const value = frequency * wavelength;
    return build("phys.waves", "physics", day, index, {
      prompt: `A wave has frequency $${frequency}\\ \\mathrm{Hz}$ and wavelength $${wavelength}\\ \\mathrm{m}$. Find its speed, in m/s.`,
      answer: { kind: "number", value, unit: "m/s", tolerance: 1e-4 },
      solution: [
        `The wave equation is $v = f\\lambda$.`,
        `Frequency counts how many wave cycles pass each second; wavelength is the length of one cycle.`,
        `Multiplying them gives length per second, which is exactly a speed — a good check the formula is the right way round.`,
        `$v = ${frequency} \\times ${wavelength} = ${tidy(value, 4)}\\ \\mathrm{m/s}$.`,
      ],
      hint: "Speed equals frequency times wavelength.",
    });
  },

  "math.linear-algebra": (rng, day, index) => {
    const a = rng.nonZeroInt(-6, 6);
    const b = rng.nonZeroInt(-6, 6);
    const c = rng.nonZeroInt(-6, 6);
    const d = rng.nonZeroInt(-6, 6);
    const value = a * d - b * c;
    return build("math.linear-algebra", "math", day, index, {
      prompt: `Find the determinant of $\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$.`,
      answer: { kind: "number", value },
      solution: [
        `For a $2 \\times 2$ matrix $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, the determinant is $ad - bc$.`,
        `Multiply the leading diagonal: $${a} \\times ${d} = ${a * d}$.`,
        `Multiply the other diagonal: $${b} \\times ${c} = ${b * c}$.`,
        `Subtract the second from the first: $${a * d} - (${b * c}) = ${value}$.`,
        value === 0
          ? `The determinant is zero, so the matrix is singular — it has no inverse and squashes the plane onto a line.`
          : `It is non-zero, so the matrix is invertible. Its size is the factor by which areas are scaled.`,
      ],
      hint: "Leading diagonal product minus the other diagonal product.",
    });
  },

  "ee.phasors": (rng, day, index) => {
    const resistance = rng.choice([100, 220, 470, 1000]);
    const reactance = rng.choice([100, 150, 300, 600]);
    const value = Math.hypot(resistance, reactance);
    return build("ee.phasors", "ee", day, index, {
      prompt: `A resistor of $${resistance}\\ \\Omega$ is in series with a reactance of $${reactance}\\ \\Omega$. Find the magnitude of the impedance, in ohms. Round to 3 decimal places.`,
      answer: { kind: "number", value, unit: "ohm", tolerance: 1e-3 },
      solution: [
        `Impedance combines resistance and reactance as a complex quantity: $Z = R + jX$.`,
        `They do not simply add, because the voltage across a reactance is a quarter cycle out of step with the voltage across a resistor.`,
        `Being $90^\\circ$ apart, they combine like perpendicular sides of a triangle: $|Z| = \\sqrt{R^2 + X^2}$.`,
        `$R^2 = ${resistance * resistance}$ and $X^2 = ${reactance * reactance}$.`,
        `$R^2 + X^2 = ${resistance * resistance + reactance * reactance}$.`,
        `$|Z| = \\sqrt{${resistance * resistance + reactance * reactance}} = ${tidy(value, 3)}\\ \\Omega$.`,
      ],
      hint: "Resistance and reactance are 90° apart, so combine them with Pythagoras.",
    });
  },

  "ee.ac-analysis": (rng, day, index) => {
    const peak = rng.choice([5, 10, 12, 24, 170]);
    const value = peak / Math.SQRT2;
    return build("ee.ac-analysis", "ee", day, index, {
      prompt: `A sinusoidal voltage has a peak value of $${peak}\\ \\mathrm{V}$. Find its RMS value, in volts. Round to 4 decimal places.`,
      answer: { kind: "number", value, unit: "V", tolerance: 1e-3 },
      solution: [
        `RMS is the equivalent steady voltage that would deliver the same average power to a resistor.`,
        `For a pure sine wave, $V_{rms} = \\frac{V_{peak}}{\\sqrt{2}}$.`,
        `The $\\sqrt{2}$ comes from averaging $\\sin^2$ over a cycle, which is exactly $\\tfrac{1}{2}$.`,
        `$V_{rms} = \\frac{${peak}}{1.41421...} = ${tidy(value, 4)}\\ \\mathrm{V}$.`,
        `RMS is always smaller than the peak, which is the quick sanity check here.`,
      ],
      hint: "Divide the peak by the square root of two.",
    });
  },

  "phys.em": (rng, day, index) => {
    const charge = rng.choice([1, 2, 5]);
    const velocity = rng.choice([100, 200, 500, 1000]);
    const field = rng.choice([0.1, 0.2, 0.5, 1]);
    const coulombs = charge * 1e-6;
    const value = coulombs * velocity * field;
    return build("phys.em", "physics", day, index, {
      prompt: `A charge of $${charge}\\ \\mu\\mathrm{C}$ moves at $${velocity}\\ \\mathrm{m/s}$ perpendicular to a magnetic field of $${field}\\ \\mathrm{T}$. Find the force on it, in newtons.`,
      answer: { kind: "number", value, unit: "N", tolerance: 1e-4 },
      solution: [
        `The magnetic force on a moving charge is $F = qvB\\sin\\theta$.`,
        `The motion is perpendicular to the field, so $\\theta = 90^\\circ$ and $\\sin\\theta = 1$ — the force is at its maximum and the equation reduces to $F = qvB$.`,
        `Convert the charge to coulombs: $${charge}\\ \\mu\\mathrm{C} = ${coulombs}\\ \\mathrm{C}$.`,
        `$F = ${coulombs} \\times ${velocity} \\times ${field}$.`,
        `$F = ${tidy(value, 9)}\\ \\mathrm{N}$.`,
      ],
      hint: "Perpendicular motion means sin θ = 1.",
    });
  },

  "math.fourier": (rng, day, index) => {
    const period = rng.choice([2, 4, 5, 8, 10]);
    const value = 1 / period;
    return build("math.fourier", "math", day, index, {
      prompt: `A periodic signal repeats every $${period}\\ \\mathrm{s}$. Find the fundamental frequency of its Fourier series, in hertz.`,
      answer: { kind: "number", value, unit: "Hz", tolerance: 1e-4 },
      solution: [
        `A Fourier series expresses a periodic signal as a sum of sinusoids whose frequencies are multiples of one fundamental.`,
        `The fundamental is the frequency of the repetition itself: $f_0 = \\frac{1}{T}$.`,
        `$f_0 = \\frac{1}{${period}} = ${tidy(value, 6)}\\ \\mathrm{Hz}$.`,
        `Every other term in the series sits at $2f_0$, $3f_0$ and so on — the harmonics.`,
      ],
      hint: "The fundamental frequency is the reciprocal of the period.",
    });
  },

  "ee.filters": (rng, day, index) => {
    const kohms = rng.choice([1, 4.7, 10, 22]);
    const nanofarads = rng.choice([10, 47, 100, 220]);
    const r = kohms * 1000;
    const c = nanofarads * 1e-9;
    const value = 1 / (2 * Math.PI * r * c);
    return build("ee.filters", "ee", day, index, {
      prompt: `An RC low-pass filter uses $R = ${kohms}\\ \\mathrm{k\\Omega}$ and $C = ${nanofarads}\\ \\mathrm{nF}$. Find the cutoff frequency, in hertz. Round to 2 decimal places.`,
      answer: { kind: "number", value, unit: "Hz", tolerance: 1e-3 },
      solution: [
        `The cutoff is where the output power has halved — the $-3\\ \\mathrm{dB}$ point — which happens when the reactance equals the resistance.`,
        `That condition gives $f_c = \\frac{1}{2\\pi RC}$.`,
        `Convert to base units: $R = ${r}\\ \\Omega$ and $C = ${c}\\ \\mathrm{F}$.`,
        `$RC = ${r} \\times ${c} = ${tidy(r * c, 9)}\\ \\mathrm{s}$ — this is the time constant.`,
        `$2\\pi RC = ${tidy(2 * Math.PI * r * c, 9)}$.`,
        `$f_c = \\frac{1}{${tidy(2 * Math.PI * r * c, 9)}} = ${tidy(value, 2)}\\ \\mathrm{Hz}$.`,
      ],
      hint: "The cutoff is where reactance equals resistance.",
    });
  },
};
