# Typed electrical, energy and flow calculations

Thirteen related calculations extend eight existing workbenches. Existing IDs and original forms remain available. No duplicate calculator cards are added: choose a calculation mode above the original form. The directory indexes the new model names and translated quantities so users can find the parent workbench.

| Existing workbench | Added calculation modes |
| --- | --- |
| Ideal transformer turns ratio | Secondary turns from V1/V2/N1; secondary current from I1/V1/V2 |
| Balanced three-phase power | RMS line current from active power, line-to-line RMS voltage and displacement factor |
| Mechanical efficiency | Input power from output/efficiency; output power from input/efficiency |
| Electrical energy and cost | SI work from watts/seconds; mean power from joules/seconds |
| Charge and energy at constant current | Charge capacity in Ah and C from amperes/hours |
| Battery runtime at constant current | Rated-capacity C-rate; ideal constant-current charging time |
| Circular pipe mean velocity | Mean speed from supplied flow/area; flow from mean speed/area without a circular-pipe assumption |
| Single-phase AC power triangle | Reactive power magnitude from apparent/active power |

Every model has dedicated equations, named quantities, units, bounds and output definitions. Native functions are selected from a closed registry; no user input is evaluated as code. Zero is allowed only where meaningful; nonzero inputs use 10⁻¹²–10¹², winding inputs are positive whole turns, and PF/η never exceed 1. Undefined zero-denominator cases are rejected with field feedback. Supported small outputs retain nonzero scientific formatting. Input-power loss uses a stable expression near unit efficiency.

## Model limits

- Transformers use ideal RMS magnitudes. Computed secondary turns are not automatically rounded to a whole winding count; a fractional ideal requirement is not a manufacturing instruction. Core design, magnetising current and losses are excluded.
- Three-phase current assumes a balanced sinusoidal system and line-to-line voltage. The reactive magnitude does not represent harmonic distortion power or leading/lagging sign.
- Efficiency is a fraction, not a percent. Power quantities are nonnegative magnitudes; these are not automatic motor-selection or equipment-approval calculations.
- SI work/power uses seconds and joules; 1 kWh = 3,600,000 J.
- Capacity uses Ah; C-rate has units h⁻¹ and is not coulombs. Charging time is an ideal constant-current accounting model, excluding CC/CV taper, chemistry, losses and cutoffs.
- Flow calculations use a supplied area and nonnegative mean magnitudes. They do not predict pressure loss, pump size or flow regime.

## Interaction and privacy

Only the selected form is visible. Drafts are independent for each model and the original form, remain in tab memory, and survive mode/language navigation. Switching models/languages clears readouts until explicit calculation. The Enter shortcut applies to quantity inputs only; focused action buttons retain their native Enter/Space activation. Editing invalidates results and export. Clear affects only the selected inverse model; the original Reset clears that workbench's saved modes. Examples require the labelled action and are marked in JSON. Exports retain model identity, inputs/results, actual units, equation and scope. No server, Global import, telemetry or automatic saving is introduced.

## Validation and source coverage

The scoped manifest maps 13 donor relationships to existing workbenches and new mode IDs. Independent golden cases cover each equation, SI/Ah/C/kWh normalization, reciprocal relationships, zero/invalid bounds, source-input protection, small values and near-unit efficiency. Browser tests exercise all 13 models in EN/DE/YO/PCM, both themes, desktop/mobile, Enter-to-run, no duplicated submit controls, invalid/stale clearing, isolated drafts, reset, examples and JSON export. Existing native-form regressions remain required. Source audit closure requires strict live deployment evidence; this is not a completion claim for the full hallo catalogue.
