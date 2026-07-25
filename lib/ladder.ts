/**
 * The skill ladder.
 *
 * The 100 days are not a fixed map of topics. They are a *window* onto this
 * ordered list of skills: day 1 places you on a rung, and the remaining 99 days
 * are spread from that rung to the top. Whatever your starting point, day 100
 * lands on advanced material — placing well compresses the early rungs rather
 * than lowering the ceiling.
 *
 * Order is the contract here. A rung may only depend on rungs above it in this
 * array, because that is the only guarantee the learner has already met the
 * prerequisite.
 *
 * Every rung carries `what` and `uses`. Practising a technique without knowing
 * what it is *for* is the fastest way to stop caring about it, so each rung has
 * to answer "why am I doing this" in concrete terms. `uses` should name places
 * the idea genuinely does the work — not motivational filler.
 */

import type { Subject } from "./types";

export type Rung = {
  id: string;
  subject: Subject;
  label: string;
  /** Shown on the dashboard as the phase the learner is currently in. */
  phase: string;
  /** What the idea actually is, in a sentence or two. No jargon unexplained. */
  what: string;
  /** Concrete places it is genuinely used. Specific beats grand. */
  uses: readonly string[];
};

/*
 * Order note.
 *
 * The whole of mathematics comes first, so a learner meets physics and
 * electrical engineering only once the maths those subjects lean on is already
 * in hand — never a physics rung wedged between two maths ones. Foundations
 * (arithmetic → trigonometry) land by roughly day 36, calculus runs to about
 * day 52, physics follows, and circuits close the programme. The advanced
 * maths that only earns its keep in an application — complex numbers, ODEs,
 * Fourier — is the one exception: it sits beside the physics or circuit rung
 * that finally puts it to work, rather than in an abstract block far earlier.
 */
export const LADDER: readonly Rung[] = [
  // — Arithmetic —————————————————————————————————————————————
  {
    id: "arith.multiplication",
    subject: "math",
    label: "Multiplication",
    phase: "Arithmetic",
    what: "Repeated addition, compressed. Multiplying is how you scale a quantity without counting it out one piece at a time.",
    uses: [
      "Checking a bill or an invoice line before you pay it",
      "Scaling a recipe, a paint estimate, or a materials order",
      "Judging whether a subscription's monthly price is worth it annually",
    ],
  },
  {
    id: "arith.negatives",
    subject: "math",
    label: "Negative numbers",
    phase: "Arithmetic",
    what: "Numbers below zero, and the rules for combining them. A negative represents a direction or a deficit, not just a smaller amount.",
    uses: [
      "Bank balances, overdrafts, and debt",
      "Temperatures below freezing, and altitude below sea level",
      "Any measurement with a reference point: profit and loss, gain and attenuation",
    ],
  },
  {
    id: "arith.order-of-ops",
    subject: "math",
    label: "Order of operations",
    phase: "Arithmetic",
    what: "The agreed order for evaluating an expression, so that everyone reading it gets the same answer.",
    uses: [
      "Writing spreadsheet formulas that compute what you intended",
      "Reading any code, since programming languages follow the same precedence",
      "Interpreting a pricing formula with discounts and tax applied in a set order",
    ],
  },
  {
    id: "arith.fractions",
    subject: "math",
    label: "Fractions",
    phase: "Arithmetic",
    what: "Exact parts of a whole. Unlike decimals, a fraction keeps a value like a third exact rather than rounding it.",
    uses: [
      "Splitting a bill, a shift rota, or an inheritance fairly",
      "Reading imperial measurements and drill or spanner sizes",
      "Musical rhythm, where notes are literally halves and quarters of a beat",
    ],
  },
  {
    id: "arith.decimals",
    subject: "math",
    label: "Decimals and percentages",
    phase: "Arithmetic",
    what: "Two ways of writing parts of a whole in tenths and hundredths. A percentage is just a fraction with 100 fixed as the denominator.",
    uses: [
      "Interest rates, tips, VAT, and sale discounts",
      "Reading a battery indicator, a download bar, or a test score",
      "Comparing two offers that are quoted in different forms",
    ],
  },
  {
    id: "arith.powers",
    subject: "math",
    label: "Powers and roots",
    phase: "Arithmetic",
    what: "Repeated multiplication, and the operation that undoes it. Powers describe growth that compounds rather than adds.",
    uses: [
      "Compound interest, where money grows on the growth",
      "File sizes and storage, which double in powers of two",
      "Areas and volumes, which scale with the square and cube of length",
    ],
  },

  // — Algebra ————————————————————————————————————————————————
  {
    id: "algebra.evaluate",
    subject: "math",
    label: "Evaluating expressions",
    phase: "Algebra",
    what: "Substituting known values into a formula to get a number out. This is the step where an abstract rule becomes a concrete answer.",
    uses: [
      "Using any formula at all: mortgage payments, dosage, fuel consumption",
      "Building a spreadsheet model where one cell feeds another",
      "Converting units, from currency to temperature",
    ],
  },
  {
    id: "algebra.one-step",
    subject: "math",
    label: "One-step equations",
    phase: "Algebra",
    what: "Finding an unknown by undoing a single operation. The core idea is balance: whatever you do to one side you do to the other.",
    uses: [
      "Working backwards from a total to a unit price",
      "Finding the original price when you only know the sale price",
      "Rearranging any two-quantity relationship, like distance and time",
    ],
  },
  {
    id: "algebra.multi-step",
    subject: "math",
    label: "Multi-step equations",
    phase: "Algebra",
    what: "Isolating an unknown buried under several operations, by undoing them in reverse order.",
    uses: [
      "Working out how many months until a loan is cleared",
      "Break-even analysis: how many units must sell to cover fixed costs",
      "Converting between temperature scales, or any offset-and-scale relationship",
    ],
  },
  {
    id: "algebra.expanding",
    subject: "math",
    label: "Expanding brackets",
    phase: "Algebra",
    what: "Multiplying out a product of sums into a single polynomial, so terms can be collected and compared.",
    uses: [
      "Working out total cost when both price and quantity vary",
      "Deriving area formulas when a shape's dimensions both change",
      "Simplifying an expression before differentiating or solving it",
    ],
  },
  {
    id: "algebra.factoring",
    subject: "math",
    label: "Factoring",
    phase: "Algebra",
    what: "The reverse of expanding: rewriting an expression as a product. Factored form exposes the values that make it zero.",
    uses: [
      "Finding when a projectile hits the ground, or profit hits zero",
      "Simplifying fractions in algebra, where common factors cancel",
      "Breaking a hard problem into independent smaller ones",
    ],
  },
  {
    id: "algebra.quadratics",
    subject: "math",
    label: "Quadratic equations",
    phase: "Algebra",
    what: "Equations with a squared term. Their graph is a parabola, so they describe anything with a single peak or trough.",
    uses: [
      "The path of anything thrown, kicked, or launched",
      "Maximising revenue when raising price reduces demand",
      "Satellite dishes and headlight reflectors, which are parabolic by design",
    ],
  },
  {
    id: "algebra.systems",
    subject: "math",
    label: "Simultaneous equations",
    phase: "Algebra",
    what: "Two or more conditions that must hold at once, solved together. Each equation constrains the answer until only one remains.",
    uses: [
      "Splitting a total bill when you know two people's separate rates",
      "Circuit analysis, where every loop and junction adds a condition",
      "Mixing two ingredients to hit both a target volume and a target strength",
    ],
  },
  {
    id: "algebra.inequalities",
    subject: "math",
    label: "Inequalities",
    phase: "Algebra",
    what: "Relationships that give a range rather than a single value — at least, at most, between.",
    uses: [
      "Budget limits and credit thresholds",
      "Engineering tolerances: a part must fall within a permitted range",
      "Deciding which of two tariffs is cheaper above a certain usage",
    ],
  },
  {
    id: "algebra.exponentials",
    subject: "math",
    label: "Exponentials and logarithms",
    phase: "Algebra",
    what: "Growth that multiplies rather than adds, and the logarithm that inverts it to answer 'how long until?'",
    uses: [
      "Compound interest, inflation, and population growth",
      "Decibels, pH, and the Richter scale, all logarithmic by construction",
      "Half-life, whether of a radioactive isotope or a drug in the bloodstream",
    ],
  },

  // — Geometry and trigonometry ——————————————————————————————
  {
    id: "geom.pythagoras",
    subject: "math",
    label: "Pythagoras",
    phase: "Geometry",
    what: "In a right-angled triangle, the square on the hypotenuse equals the sum of the squares on the other two sides.",
    uses: [
      "Checking a corner is truly square when building or tiling",
      "Straight-line distance between two map points from their coordinates",
      "Working out whether a sofa or a screen fits a given diagonal",
    ],
  },
  {
    id: "geom.area-volume",
    subject: "math",
    label: "Area and volume",
    phase: "Geometry",
    what: "Measuring the space a shape covers or fills, and how those measures scale with size.",
    uses: [
      "Buying the right amount of paint, flooring, turf, or concrete",
      "Sizing a tank, a room's heating, or an air conditioner",
      "Understanding why doubling a pizza's diameter quadruples the food",
    ],
  },
  {
    id: "trig.right-triangle",
    subject: "math",
    label: "Right-triangle trigonometry",
    phase: "Trigonometry",
    what: "Sine, cosine, and tangent relate an angle to the ratios of a right triangle's sides, linking angles to lengths.",
    uses: [
      "Finding a roof pitch, a ramp gradient, or a staircase rise",
      "Surveying a height you cannot climb, from a distance and an angle",
      "Resolving a force or velocity into horizontal and vertical parts",
    ],
  },
  {
    id: "trig.unit-circle",
    subject: "math",
    label: "The unit circle",
    phase: "Trigonometry",
    what: "Extending sine and cosine beyond triangles to any angle, by tracking a point going round a circle.",
    uses: [
      "Describing anything that repeats: tides, seasons, body clocks",
      "Alternating current, which is literally a rotating vector",
      "Animation and game development, for rotation and circular motion",
    ],
  },
  {
    id: "trig.identities",
    subject: "math",
    label: "Trigonometric identities",
    phase: "Trigonometry",
    what: "Equations relating trig functions that hold for every angle, used to simplify expressions that look intractable.",
    uses: [
      "Simplifying signal equations before analysing or integrating them",
      "Audio processing, where sums of waves become products and back",
      "Reducing the arithmetic a computer must do in graphics and DSP",
    ],
  },

  // — Calculus ———————————————————————————————————————————————
  {
    id: "calc.limits",
    subject: "math",
    label: "Limits",
    phase: "Calculus",
    what: "What a quantity approaches as you get arbitrarily close to a point, even where it is undefined exactly there.",
    uses: [
      "Defining instantaneous speed, which is a limit of average speeds",
      "Understanding how numerical methods converge, and when they fail",
      "Reasoning about long-run behaviour: what happens as demand grows without bound",
    ],
  },
  {
    id: "calc.derivatives",
    subject: "math",
    label: "Derivatives",
    phase: "Calculus",
    what: "The instantaneous rate of change of one quantity with respect to another — the slope of a curve at a single point.",
    uses: [
      "Speed is the derivative of position; acceleration of speed",
      "Marginal cost and marginal revenue in economics",
      "Any rate: heating, discharging, infection spread, page-load improvement",
    ],
  },
  {
    id: "calc.chain-rule",
    subject: "math",
    label: "Chain, product and quotient rules",
    phase: "Calculus",
    what: "Rules for differentiating combinations of functions, so rates can be chained through several linked quantities.",
    uses: [
      "Linked rates: how fast a puddle's area grows as its radius does",
      "Training neural networks, which is the chain rule applied at scale",
      "Sensitivity analysis: how an output responds to an input two steps away",
    ],
  },
  {
    id: "calc.optimisation",
    subject: "math",
    label: "Optimisation",
    phase: "Calculus",
    what: "Finding the largest or smallest value something can take, by locating where its rate of change is zero.",
    uses: [
      "Pricing to maximise profit when demand falls as price rises",
      "Minimising material used in packaging for a required volume",
      "Route, schedule, and resource planning in logistics",
    ],
  },
  {
    id: "calc.integrals",
    subject: "math",
    label: "Integration",
    phase: "Calculus",
    what: "Adding up infinitely many infinitesimal pieces — the reverse of differentiation, and the way to get a total from a rate.",
    uses: [
      "Total distance from a varying speed, or total energy from varying power",
      "Areas and volumes of irregular shapes",
      "Accumulated rainfall, dosage over time, or data transferred",
    ],
  },
  {
    id: "calc.integration-techniques",
    subject: "math",
    label: "Integration techniques",
    phase: "Calculus",
    what: "Methods such as substitution and integration by parts, for integrals that resist the basic rules.",
    uses: [
      "Almost every applied integral in engineering and physics",
      "Probability, where distributions must be integrated to get likelihoods",
      "Signal processing and control system analysis",
    ],
  },

  // — Mechanics: the maths is now in hand, so physics can begin ————
  {
    id: "math.vectors",
    subject: "math",
    label: "Vectors",
    phase: "Mechanics",
    what: "Quantities with both size and direction, and the rules for combining them. Direction is what makes them different from ordinary numbers.",
    uses: [
      "Navigation: heading plus wind or current gives your true course",
      "Every video game and 3D application, for position and movement",
      "Combining forces pulling in different directions",
    ],
  },
  {
    id: "phys.units",
    subject: "physics",
    label: "Units and dimensions",
    phase: "Mechanics",
    what: "Tracking what a number measures, and using that to check an equation makes sense before trusting its answer.",
    uses: [
      "Catching mistakes: if the units come out wrong, the working is wrong",
      "Converting safely between metric and imperial, or mA and A",
      "Reading any datasheet, spec, or dosage instruction correctly",
    ],
  },
  {
    id: "phys.kinematics-1d",
    subject: "physics",
    label: "Motion in one dimension",
    phase: "Mechanics",
    what: "How position, velocity, acceleration, and time relate for something moving in a straight line.",
    uses: [
      "Braking distances and safe following gaps when driving",
      "Judging whether you can accelerate onto a motorway before the slip road ends",
      "Lift and train journey times under acceleration limits",
    ],
  },
  {
    id: "phys.kinematics-2d",
    subject: "physics",
    label: "Projectile motion",
    phase: "Mechanics",
    what: "Motion in two dimensions, treated as independent horizontal and vertical problems happening at once.",
    uses: [
      "The arc of any thrown or struck ball, and how to aim it",
      "Sprinkler and hose coverage, and fountain design",
      "Ballistics, fireworks, and stunt planning",
    ],
  },
  {
    id: "phys.newton",
    subject: "physics",
    label: "Newton's laws",
    phase: "Mechanics",
    what: "The relationship between force, mass, and acceleration, and the rule that forces always come in pairs.",
    uses: [
      "Why seatbelts and crumple zones work the way they do",
      "Sizing a motor or an engine for a required load",
      "Understanding friction, traction, and why cars skid",
    ],
  },
  {
    id: "phys.energy",
    subject: "physics",
    label: "Work and energy",
    phase: "Mechanics",
    what: "Energy as the currency of physics: the capacity to do work, convertible between forms but never created or destroyed.",
    uses: [
      "Electricity bills, measured in kilowatt-hours of energy",
      "Why a car's stopping distance quadruples when speed doubles",
      "Battery capacity, calorie intake, and heating requirements",
    ],
  },
  {
    id: "phys.momentum",
    subject: "physics",
    label: "Momentum",
    phase: "Mechanics",
    what: "Mass in motion, and the rule that the total is conserved in any collision.",
    uses: [
      "Vehicle crash analysis and accident reconstruction",
      "Rocket propulsion, which works by throwing mass backwards",
      "Recoil, snooker, and every collision in a physics engine",
    ],
  },

  // — Oscillations, waves and fields ——————————————————————————
  // ODEs sit here, beside the oscillation that first needs them, rather than
  // in an abstract maths block far earlier.
  {
    id: "math.odes",
    subject: "math",
    label: "Differential equations",
    phase: "Waves & fields",
    what: "Equations relating a quantity to its own rate of change — the natural language for anything that evolves over time.",
    uses: [
      "Epidemic models, population dynamics, and drug clearance",
      "Cooling, charging, and discharging, which all follow the same form",
      "Climate, economic, and structural models",
    ],
  },
  {
    id: "phys.oscillations",
    subject: "physics",
    label: "Oscillations",
    phase: "Waves & fields",
    what: "Repetitive motion about an equilibrium, and resonance — the dramatic response when driving matches natural frequency.",
    uses: [
      "Vehicle suspension, and why a damper matters as much as a spring",
      "Why bridges and buildings are designed against resonant frequencies",
      "Clocks, from pendulums to the quartz crystal in your watch",
    ],
  },
  {
    id: "phys.waves",
    subject: "physics",
    label: "Waves",
    phase: "Waves & fields",
    what: "Disturbances that carry energy without carrying matter, described by speed, frequency, and wavelength.",
    uses: [
      "Sound, acoustics, and noise-cancelling headphones",
      "Wi-Fi, radio, and mobile signals, and why walls attenuate them",
      "Ultrasound and sonar imaging",
    ],
  },
  {
    id: "phys.em",
    subject: "physics",
    label: "Electricity and magnetism",
    phase: "Waves & fields",
    what: "Electric and magnetic fields and their deep coupling: a changing one creates the other.",
    uses: [
      "Electric motors and generators, which are the same device reversed",
      "Wireless charging and induction hobs",
      "Hard drives, speakers, and MRI scanners",
    ],
  },

  // — Electrical engineering: circuits ————————————————————————
  {
    id: "ee.ohms-law",
    subject: "ee",
    label: "Ohm's law",
    phase: "Circuits",
    what: "Voltage, current, and resistance in a fixed relationship: V = IR. The single most used equation in electronics.",
    uses: [
      "Choosing a resistor so an LED gets the right current instead of burning out",
      "Diagnosing why a circuit draws too much current",
      "Sizing cable so it carries the load without overheating",
    ],
  },
  {
    id: "ee.series-parallel",
    subject: "ee",
    label: "Series and parallel",
    phase: "Circuits",
    what: "How components combine depending on whether they share one path or split into several.",
    uses: [
      "Why one blown bulb used to kill a whole string of fairy lights",
      "Household wiring, which is parallel so each appliance gets full voltage",
      "Battery packs, wired for either more voltage or more capacity",
    ],
  },
  {
    id: "ee.kirchhoff",
    subject: "ee",
    label: "Kirchhoff's laws",
    phase: "Circuits",
    what: "Charge is conserved at every junction and energy around every loop — the two rules that let any circuit be solved.",
    uses: [
      "Analysing any circuit too complex for series and parallel alone",
      "What every circuit simulator solves internally",
      "Fault-finding by measuring where the expected voltages stop adding up",
    ],
  },
  {
    id: "ee.power",
    subject: "ee",
    label: "Power and energy",
    phase: "Circuits",
    what: "The rate at which electrical energy is converted, and the heat that comes with it.",
    uses: [
      "Why a phone charger and a kettle need very different cables",
      "Choosing component ratings so nothing burns out",
      "Estimating battery life and running costs",
    ],
  },
  {
    id: "ee.dividers",
    subject: "ee",
    label: "Dividers and Thévenin",
    phase: "Circuits",
    what: "Splitting a voltage in a controlled ratio, and reducing any complex circuit to one source and one resistance.",
    uses: [
      "Volume controls and every potentiometer",
      "Scaling a sensor's output to fit a microcontroller's input range",
      "Simplifying a circuit so you can reason about it at all",
    ],
  },
  {
    id: "ee.capacitors",
    subject: "ee",
    label: "Capacitors and inductors",
    phase: "Circuits",
    what: "Components that store energy in electric and magnetic fields, and resist sudden change rather than steady flow.",
    uses: [
      "Smoothing a power supply so electronics see steady voltage",
      "Camera flashes, which dump a capacitor's charge at once",
      "Touchscreens, which sense a change in capacitance from your finger",
    ],
  },
  {
    id: "ee.transients",
    subject: "ee",
    label: "RC and RL transients",
    phase: "Circuits",
    what: "How circuits behave in the moments after a switch flips, before settling to a steady state.",
    uses: [
      "Debouncing a switch so one press does not register as several",
      "Timing circuits, flashing indicators, and delay lines",
      "Why some equipment must not be unplugged immediately after power-off",
    ],
  },

  // — AC and signals: the maths each rung needs sits right beside it ——
  {
    id: "math.complex",
    subject: "math",
    label: "Complex numbers",
    phase: "AC & signals",
    what: "Numbers with a real and an imaginary part, which turn rotation and oscillation into ordinary arithmetic.",
    uses: [
      "AC circuit analysis, where they encode both size and phase",
      "Signal processing and the Fourier transform",
      "Control systems, where stability is read off the complex plane",
    ],
  },
  {
    id: "ee.phasors",
    subject: "ee",
    label: "Phasors and impedance",
    phase: "AC & signals",
    what: "Representing AC voltages and currents as rotating vectors, so circuit analysis becomes algebra rather than calculus.",
    uses: [
      "Designing and analysing anything mains-powered",
      "Power factor, and why industrial users are billed for it",
      "Audio and RF circuit design",
    ],
  },
  {
    id: "ee.ac-analysis",
    subject: "ee",
    label: "AC circuit analysis",
    phase: "AC & signals",
    what: "Applying circuit laws to alternating signals, where magnitude and phase both matter.",
    uses: [
      "Why mains is quoted as 230 V RMS rather than its higher peak",
      "Transformers, motors, and power distribution",
      "Every audio amplifier and power supply",
    ],
  },
  {
    id: "math.linear-algebra",
    subject: "math",
    label: "Linear algebra",
    phase: "AC & signals",
    what: "Vectors and matrices as a language for transformations, and for solving many equations at once.",
    uses: [
      "3D graphics: every rotation and projection is a matrix multiplication",
      "Machine learning, which is largely matrix arithmetic",
      "Solving large systems in structural and circuit analysis",
    ],
  },
  {
    id: "math.fourier",
    subject: "math",
    label: "Fourier analysis",
    phase: "AC & signals",
    what: "Any repeating signal can be built from simple sine waves — and decomposed back into them.",
    uses: [
      "MP3 and JPEG compression, which discard components you cannot perceive",
      "Noise cancellation and audio equalisers",
      "Spectrum analysers, and speech recognition front-ends",
    ],
  },
  {
    id: "ee.filters",
    subject: "ee",
    label: "Frequency response and filters",
    phase: "AC & signals",
    what: "Circuits that pass some frequencies and block others, described by how their response varies with frequency.",
    uses: [
      "Bass and treble controls, and crossovers in speakers",
      "Removing mains hum from a sensitive measurement",
      "Radio tuning, which is a filter selecting one station",
    ],
  },
] as const;

export function rungIndex(id: string): number {
  return LADDER.findIndex((r) => r.id === id);
}

export function rungById(id: string): Rung | undefined {
  return LADDER.find((r) => r.id === id);
}
