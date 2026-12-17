# Nonlinear decibel contracts inside existing tools

Five legacy names use six explicit operations within the existing power/voltage dB workbenches, without new cards. Opposite conversion directions share the existing calculation-mode selector and typed model editor.

- Power difference: ratio = 10^(G/10). Existing original mode computes the forward logarithmic ratio from two positive powers.
- Voltage-amplitude difference: magnitude ratio = 10^(G/20). This does not infer power gain across unequal impedances, voltage polarity or phase.
- Absolute power: dBm references 1 mW, with inverse conversions between milliwatts and dBm. Zero power has no finite dBm. Input contracts cover −120 to +120 dBm and 10⁻¹²–10¹² mW; no voltage or antenna gain is inferred.
- Unweighted airborne sound-pressure level: Lp = 20 log10(p / 20 µPa), with inverse conversion to positive RMS pressure. This is not frequency weighting (dBA/dBC), an underwater reference, intensity conversion, exposure assessment or safety certification. Field bounds and the 20 µPa reference remain visible in all four languages.

The existing linear unit converter is not used for these logarithmic operations. Original dB calculations and electrical gain models remain available. Typed inputs, equations, actual units, validation, keyboard calculations, per-mode drafts, stale-result clearing and JSON exports use the established local model editor. No external service or account change is introduced.

Tests include independent reference levels, attenuation, inverse round trips, the distinct factors of 10/20, positive-input constraints, full registry examples, four-language quantities/search and the shared browser workflow for each routed model. Receipts must prove production acceptance before source names are removed from hallo. The unit and repeated-name batches must complete first.
