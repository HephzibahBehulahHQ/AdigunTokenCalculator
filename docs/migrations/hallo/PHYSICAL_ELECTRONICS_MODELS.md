# Physical electronics and mechanical relationships

Fourteen native modes cover fourteen source features in ten existing workbenches. LED Power and Diode Power share one dissipation mode; Reactance has two explicit modes so the legacy inductive-first branch does not hide capacitive calculation. The shipped manifest has 15 source-to-mode records, 14 distinct source names and 14 distinct new mode IDs. Catalogue cards remain 291; the combined electrical editor has 32 modes in 19 parent workbenches.

| Contract | Named inputs | Principal result |
| --- | --- | --- |
| LED / diode forward dissipation | Vf (V), I (A) | P = Vf I (W) |
| No-load Zener resistance | Vs (V), Vz (V), Iz (A) | R = (Vs−Vz)/Iz (Ω) |
| Duty cycle | ton (s), T (s) | 100ton/T (%), ton/T (fraction) |
| PWM mean voltage | D (fraction 0–1), Vs (V) | Vavg = D Vs (V) |
| Motor shaft speed | mechanical P (W), τ (N·m) | n = 60P/(2πτ) (rpm) |
| Gear speed ratio | Nin and Nout (positive rpm) | Nin/Nout (unitless) |
| Generator electrical frequency | even whole magnetic poles P, rotor N (rpm) | f = PN/120 (Hz) |
| Instantaneous PV conversion | irradiance G (W/m²), active area A (m²), η (fraction) | P = GAη (W) |
| RC cutoff | R (Ω), C (F) | fc = 1/(2πRC) (Hz), τ = RC (s) |
| RL cutoff | R (Ω), L (H) | fc = R/(2πL) (Hz), τ = L/R (s) |
| Non-inverting op-amp | Rf, Rg (Ω) | Av = 1+Rf/Rg (V/V) |
| Inverting op-amp | Rf, Rin (Ω) | Av = −Rf/Rin (V/V) |
| Inductive reactance magnitude | f (Hz), L (H) | XL = 2πfL (Ω) |
| Capacitive reactance magnitude | f (Hz), C (F) | XC = 1/(2πfC) (Ω) |

## Physical constraints and source corrections

All quantities are finite, with nonzero magnitudes 10⁻¹² through 10¹² unless a smaller declared maximum applies. These are ideal magnitude models; only the declared amplifier output is signed. Frequency, denominators, panel area, capacitance and filter resistance/inductance must be positive. Forward device current/voltage, PWM on-time, rotor speed, shaft power, inductance in XL and irradiance may be zero.

- A passive no-load Zener estimate requires Vs > Vz > 0 and Iz > 0. Negative or zero-headroom resistance from the legacy formula is rejected. No load sharing, dynamic impedance, tolerance or thermal rating is inferred.
- 0 ≤ ton ≤ T and T > 0. D and η are fractions 0–1, not percentages. Mean voltage, RMS voltage and mean resistive power remain distinct. The original PWM RMS/heating calculation is preserved.
- Shaft conversion assumes steady mechanical P = τω, not electrical motor input power or efficiency. Gear ratio uses positive speed magnitudes; no direction, stopped-shaft, tooth-count, torque or efficiency inference is made.
- Magnetic poles must be even whole counts from 2 through 128. Frequency is synchronous: induction slip and inverter control are not modelled. A stopped rotor yields 0 Hz.
- PV output is instantaneous watts, not daily energy. Supplied irradiance and fractional conversion efficiency are ideal inputs; temperature, spectrum, wiring/inverter losses and yield guarantees are excluded. The original daily-energy mode remains separate.
- Cutoffs assume unloaded first-order ideal networks, excluding parasitics, tolerances and loading. Op-amp gains assume ideal negative feedback, excluding rails, saturation, bandwidth, bias and output-current limits.
- Reactance outputs are magnitudes. Capacitive imaginary X is negative in Z = R+jX; its displayed XC magnitude is positive. Both inductive and capacitive contracts are directly selectable.

All original modes, IDs and equations remain available. Translated titles describe the expanded workbenches. Four-language fields/scopes, isolated volatile drafts, explicit calculation, per-mode Clear, original Reset, marked examples, validation, native keyboard controls and scoped JSON exports reuse the existing editor. No generic A/B evaluator, network analysis service, data upload, persistence or new dependency is introduced.

Source: hallo bfad3633b8f2ffcbe14935f3d0f03343a086e9bf, cross-domain/legacy-source/mega-tools.js. Production acceptance is recorded separately after CI, security checks and verified deployment.
