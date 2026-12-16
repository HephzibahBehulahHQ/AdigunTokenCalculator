# Engineering completion batch

This batch adds 40 real native models and brings the calculator directory to 293 IDs. It covers retained material/geometry calculations, measurement error, factored loads, single-phase motor current, constant-current battery life, imperial ventilation, Hazen–Williams water loss, structural bending, resistor networks, RL/inductor relationships, frequency/wavelength, current division, RLC impedance, conductance and decibel ratios. All earlier product IDs remain unchanged.

## Corrected source issues

- The old duct description contained an extra factor of 60 while its implementation used ft³/min divided by ft/min. The native form explicitly computes ft² with no extra minute conversion.
- The old Hazen–Williams record labelled its 4.52 coefficient result as feet. The new form uses the documented SI relationship 10.67 L Q^1.852/(C^1.852 D^4.87), Q in m³/s, D/L in metres, and labels the result as estimated water head loss in metres. It does not claim general-fluid or design approval. Reference: EPA EPANET hydraulic-model documentation.
- A legacy “square footage” record used unspecified length inputs but labelled m². Its replacement explicitly uses metres and calls itself rectangle area.
- Fixed 1.25 load multiplication is now an explicitly supplied factor rather than a universal code rule. Generator-style margin multiplication is a transparent mathematical model, not equipment selection approval.
- Undefined ratios at a zero reference return null and display an em dash; they are never presented as zero or Infinity.
- Formula strings are repeated correctly in all four locale contracts; absolute-value notation avoids colliding with the locale delimiter.

Each new relationship has an independent reference fixture in the existing native test bank. Additional tests cover dimensional scaling, physical domains, zero limits, invalid denominators and all four locale contracts. The built-artifact verifier exercises every registered calculator, including all new models, with expected numerical results, offline assets, keyboard/mobile and privacy/network checks.

## Catalogue notifier

The existing notifier failed with HTTP 307 because its corporate repository alias was renamed. It now resolves an allowlisted alias through a read and verifies the immutable corporate repository ID 1305781235 before dispatching to that ID. It uses the existing scoped credential; no secret is created, repository setting changed or Admin code accessed. The product runtime remains independent of the catalogue.

## Remaining migration gate

These native additions do not by themselves establish complete parity for the mixed MegaTools implementation, browser terminal workflows, graph behaviours or every retained source record. Keep the per-file migration inventory open until those have verified native or intentionally retired destinations. Do not delete hallo solely on the strength of the numerical directory count.
