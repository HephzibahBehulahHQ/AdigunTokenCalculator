# One unit converter, 61 named source entries

The 61 name-only legacy entries in `PENDING_UNIT_BATCH.json` map to the existing `units` workbench. They add no cards, menus or duplicate forms. Opposite conversion directions share the same editable quantity, source-unit and destination-unit controls. The directory already rejects duplicate canonical keys; unit definitions now also reject repeated symbols during composition.

The converter has 30 quantity families. Seventeen new families cover fixed-duration time, acceleration, electrical quantities, magnetic quantities, photometry, angle, temperature differences, fractions and SI prefixes. Existing mechanical, energy, volume and digital choices are expanded. The manifest provides independent numerical examples and explicit source-name search aliases.

Actual dimensions and conventions matter: US liquid gallons and Imperial gallons are distinct; conventional mmHg differs slightly from Torr; BTU uses the International Table convention; mechanical horsepower differs from metric PS; absolute temperatures belong to the existing temperature tool, while this converter uses temperature differences without offsets. Illuminance and luminance remain separate quantities. Fixed days/weeks do not imply civil-calendar or business-day arithmetic. SI prefixes are case-sensitive and include the 2022 additions. Digital conversion distinguishes decimal and binary prefixes and remains scalar floating-point arithmetic.

Nonlinear decibel conversions, sound-level reference calculations, engineering notation, business calendars and unfinished thermal contracts remain pending. A similar name is not evidence of mathematical equivalence.

Numerical tests cover all 61 mapped names, independent reference values, inverse and signed/zero cases, case/dimension errors and numerical underflow/overflow. Browser tests cover every mapped quantity family in EN/DE/YO/PCM at desktop and 320px, one form/equation/result, translated named quantities, stale-output removal and fixed outer-page bounds. Existing unit tests cover reset and language-change draft preservation. The native card count remains 292.

No hallo entry may be removed until the receiving production release has passed its strict artifact, browser, four-language, offline and privacy checks.
