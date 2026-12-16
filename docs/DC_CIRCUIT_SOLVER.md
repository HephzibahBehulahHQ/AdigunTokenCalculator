# DC circuit quantities

The existing Ohm current, voltage and resistance tools retain their quick calculation forms. Their alternate DC circuit solver accepts exactly two known quantities, with explicit SI units: voltage V (V), current I (A), resistance R (Ω), power P (W). This adds no duplicate catalogue cards.

| Known | Derived relationships |
| --- | --- |
| V, I | P = VI; R = V/I |
| V, R | I = V/R; P = V²/R |
| I, R | V = IR; P = I²R |
| V, P | I = P/V; R = V²/P |
| I, P | V = P/I; R = P/I² |
| R, P | I = √(P/R); V = √(PR) |

Scope is an ideal passive steady-state DC relationship, using nonnegative magnitudes. It does not model AC, transients, active devices or a connected circuit. A denominator must be positive. With V > 0 and I = 0, resistance has no finite value (open-circuit limit); at V = I = 0 it cannot be inferred. No invented zero resistance is returned for these cases.

Inputs accept zero or finite SI magnitudes from 10⁻¹² through 10¹². Derived results above Number.MAX_SAFE_INTEGER are rejected. Switching known quantities or editing inputs clears stale outputs and disables export. Load example explicitly supplies 24 V, 4 A, 6 Ω, 96 W and labels its provenance. JSON exports contain model scope, SI units, known pair, source and results; indeterminate resistance is null with a reason.

Drafts remain only in the current tab's memory. No remote calculation, telemetry, browser storage or new account dependency is introduced. Language switching preserves the draft. Existing form reset removes it. English, German, Yoruba and Nigerian Pidgin controls are provided with scoped styles and the product's violet accent.

Validation includes independently specified results for all six pairs, fractional cases, power identities, zero/invalid/range boundaries, actual quantity labels, all three routes, four locales, themes, mobile fixed layout, quick-form reset, stale-result clearing and JSON download provenance. The existing full calculator and deployment verification gates remain required.
