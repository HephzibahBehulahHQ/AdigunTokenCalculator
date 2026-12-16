# Explicit electrical ratios and R/X impedance

Five source relationships from hallo bfad3633b8f2ffcbe14935f3d0f03343a086e9bf are integrated into three existing workbenches. No additional calculator card or generic arithmetic evaluator is introduced. Original RLC, voltage-dB and cable calculations remain unchanged in their original modes.

| Source | Explicit inputs | Output | Existing workbench |
| --- | --- | --- | --- |
| Impedance | real R (Ω), signed reactance X (Ω) | hypot(R,X), Ω | Impedance: R/X or series RLC |
| Current Gain | signed Iout and nonzero Iin, A | Ai=Iout/Iin, unitless | Electrical gain ratios and dB |
| Voltage Gain | signed Vout and nonzero Vin, V | Av=Vout/Vin, unitless | Electrical gain ratios and dB |
| Power Gain | signed Pout and nonzero Pin, W | Ap=Pout/Pin, unitless | Electrical gain ratios and dB |
| Voltage Drop Percent | signed Vdrop (V), positive Vs (V) | 100Vdrop/Vs, % | DC cable voltage drop |

## Correct physical distinctions

- R/X describes supplied real/imaginary impedance at one frequency. X may be inductive positive or capacitive negative. Negative R is an active equivalent, not a passive resistor; no frequency/component/harmonic model is inferred. Zero R and X gives zero magnitude.
- Gains are algebraic same-unit ratios, including direction signs. They are neither decibel outputs nor promises of physical efficiency. Zero numerator is valid; zero denominator is undefined and rejected with a field error.
- Known-drop percentages may be negative (rise in the chosen reference direction) or exceed 100%. This input contract differs from deriving cable voltage drop using resistance/length/load and is not a compliance determination.
- Nonzero input magnitudes are bounded to 10⁻¹² through 10¹². Signed values are supported only in declared fields; original magnitude-only models continue rejecting negative inputs. Only explicitly signed outputs permit negative results.

The existing four-language native mode selector, isolated tab-memory drafts, real field units/bounds, stale-result clearing, reset, keyboard controls, examples and scoped JSON reports apply unchanged. No data uploads, persistent storage, server execution or new dependencies are added. The shipped manifest maps all five source names to their actual mode and output. Production acceptance is separate from this documentation.
