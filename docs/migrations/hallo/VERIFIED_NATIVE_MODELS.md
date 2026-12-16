# Reviewed existing engineering relationships

`verified-native-models.json` records seven hallo relationships that already have independent native calculator implementations in this product. It is a scoped acceptance record, not a claim that the full hallo migration or its 1,088-entry generic catalogue is finished.

| Source relationship | Native calculator | Quantity normalization |
| --- | --- | --- |
| Three-Phase Power | Balanced three-phase power | RMS line voltage/current and PF 0–1; real power readout in W |
| LED Resistor | LED series resistor | Source A converted to native mA; one series LED for the original relationship |
| Reynolds Number | Reynolds number | SI density, speed, diameter and dynamic viscosity; dimensionless result |
| Battery Energy | Battery bank nominal energy | One battery reproduces the source V × Ah result in Wh |
| Battery Runtime | Battery runtime at constant current | Capacity Ah / load A gives hours; ideal constant-current estimate |
| Energy Consumption | Electrical energy and cost | kW × hours gives kWh; tariff changes cost only |
| Coulomb Charge | Charge and energy at constant current | A × seconds gives C; voltage changes energy only |

Every mapping includes the equation, an independently calculated golden case, input units, output index and limits. It retains the existing calculator ID rather than creating duplicate cards. A native calculator can expose additional useful outputs; those inputs must not alter an unrelated source quantity. In particular, changing tariff must not change energy, and changing voltage must not change charge.

The mappings use nonnegative physical magnitudes and each native form's displayed limits. They do not claim every unrestricted signed input accepted by the old JavaScript was physically meaningful. Balanced three-phase power does not establish a current-inverse calculator. Nominal battery energy does not predict actual usable energy; the runtime estimate excludes Peukert effects, ageing and cutoff behavior.

## Shared stale-result correction

Browser regression testing found that the common form edit handler cancelled pending calculations but left the previous successful result visible. Editing any normal calculator form now removes that result immediately. Submitting new valid quantities creates a new result; invalid or blank quantities cannot retain an earlier answer. The change applies to the shared handler, not seven duplicated event handlers.

## Evidence

- `tests/hallo-native-models.test.js`: seven golden contracts in EN/DE/YO/PCM, finite/missing input validation, actual quantity labels, independent auxiliary inputs and physical boundary cases.
- `tests/hallo-native-browser.test.js`: actual fields and output values, four locales, themes, desktop/mobile layout and stale-result removal.
- `verified-native-models.json`: source commit/path and the prior verified production revision containing these existing calculations. The current PR adds the shared result-clearing fix and regression evidence; it does not invent seven newly implemented calculators.

The equations and mapping metadata are locally owned product documentation; no hallo or Global runtime import is introduced. Source retention, licensing and complete per-file retirement remain separate migration gates.
