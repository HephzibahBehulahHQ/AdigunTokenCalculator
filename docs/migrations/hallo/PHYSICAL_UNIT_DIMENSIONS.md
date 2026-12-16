# Explicit physical unit dimensions

Extend the existing unit converter rather than create duplicate cards. Its original nine groups and default length/m choices remain. Add force (N, kN, lbf), torque (N·m, ft·lbf), energy (J, kJ, Wh, kWh) and rotational frequency (Hz, rpm). Existing power gains mechanical hp and metric PS; pressure gains psi. Mechanical hp and metric PS are distinct choices.

One immutable definition table now supplies both the calculation scales and selectable units. Cross-dimension conversion, prototype keys, empty/nonfinite quantities, overflow and nonzero underflow are rejected. Signed scalar conversion is supported; this is not physical measurement validation. The selected quantity/unit appears beside the input and a visible equation shows the conversion scale. Drafts remain in tab memory across language changes; reset restores length/m. No account, telemetry, runtime dependency or additional catalogue card is introduced.

The original source's kW↔HP, bar↔psi, rpm↔Hz, N·m↔ft·lbf, N↔lbf and J↔Wh entries use rounded factors. Native values follow standard SI conversions: mechanical hp ≈745.6998715822702 W; metric PS=735.49875 W; psi≈6894.757293168 Pa; lbf=4.4482216152605 N; ft·lbf≈1.3558179483314004 N·m; Wh=3600 J; rpm=1/60 Hz. Hz/rpm describe rotation, not automatic AC generator frequency or pole count.

Reference: NIST SP811, Appendix B, https://physics.nist.gov/Pubs/SP811/appenB.html . Common conversion definitions are numerical relationships; the tool does not copy an external runtime.

EN/DE/YO/PCM unit-group labels belong to the unit controls, separate from mathematical exponentiation. The old electrical-foundation module no longer mutates those labels.

Validation: independent forward/reverse standards cases, all-unit round trips, signed/zero values, mismatched dimensions, prototype keys, invalid input, overflow/underflow; browser calculations for every added dimension in four locales at desktop/320px widths, theme changes, visible units/equations, language preservation and reset. Existing full CI and strict production verification remain required. Do not mark the twelve source conversion entries complete before live verification.
