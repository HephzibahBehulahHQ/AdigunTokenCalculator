# Reuse quantity editors; preserve thermal direction

Four pending hallo names map to existing native editors: Density, Heat Transfer, Thermal Expansion and Ohm Law. The manifest identifies their quantities, units, sample inputs, expected results and limits. There are no new cards or analysis modes; the catalogue remains 292 cards and 286 reading entries. No retained source variant is retired by this batch.

Sensible heat transfer uses `P = ṁ cp (Tout − Tin)`. Mass flow is in kg/s, specific heat capacity in J/(kg K) and temperature change in K. A negative temperature change now gives negative heat transfer for cooling. Constant heat capacity and no phase change are explicit assumptions; this is not equipment sizing.

Linear expansion uses `ΔL = α L0 ΔT`, with initial length in m, coefficient in 1/K and temperature difference in K. Both coefficient and temperature change retain their sign, so cooling and materials with a negative coefficient work without manually discarding direction. This is a constant-coefficient approximation for small dimensional changes, not a temperature-dependent material model. Zero transfer/expansion is normalised to zero. Negative mass, length, heat capacity and invalid/nonfinite or excessive outputs are rejected.

The existing density and DC editors gain clearer quantity labels in English, German, Yoruba and Nigerian Pidgin. Density retains its positive volume requirement; the quick DC form retains its positive resistance requirement. The already released advanced DC editor provides other known pairs and an explicit signed convention.

The Ohm Law search alias identifies the existing DC editor. The related series-circuit result remains separate: it models multiple resistors and their drops. A related search result is not a duplicate card, and this batch does not create another circuit editor.

Validation covers known heating/cooling values, negative expansion coefficients, zero/divisor/domain boundaries, actual labelled browser inputs and results, stale-result clearing, four locales/themes and fixed desktop/mobile layouts. The donor names remain pending until the receiving release passes CI, deployment and live verification. `engineering-library.js` still needs its separate complete contract review; this name-level batch is not whole-source acceptance.
