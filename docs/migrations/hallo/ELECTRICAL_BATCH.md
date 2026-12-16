# Second native batch: electrical foundations

25 native models consolidate retained electrical, battery/PV, mechanical power, hydraulic-power and volume relationships. Units conversion also gains pressure, power, flow and mm/cm, using the existing converter rather than separate inverse wrapper cards. The resulting directory contains 253 unique tool IDs, including the original 204 and the first 24 HVAC/mechanics models.

All models run in the receiving product, use validated magnitude inputs and display their actual governing equations. Fractions are bounded, denominators must be positive, counts integral and inconsistent input/output powers are rejected. No equipment rating, code compliance or simulation claim is introduced. Pump hydraulic/shaft powers have distinct output identities.

Existing hydraulic, loaded-divider, power-triangle, motor and thermal models remain available; the additions cover materially different input/output contracts. Each new model has an independently calculated reference fixture exercised in four locales. Unit conversion tests check explicit SI factors and cross-group rejection. Browser tests exercise both native migration batches in EN/DE/YO/PCM on desktop/mobile.

This batch does not finish the mixed MegaTools/terminal migration or hallo retirement. The 1,088-entry index is not present in the hallo source. Keep per-file disposition and dependency verification as the completion gate.
