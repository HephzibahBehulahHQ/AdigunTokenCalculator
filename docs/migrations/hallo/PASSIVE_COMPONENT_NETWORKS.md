# Real R/C/L component networks

The existing two-resistor series-circuit card now has one alternate component-network workbench. Its original supply/current/voltage calculation stays the default. The separate parallel-load card retains its distinct source-current calculation. No duplicate calculator cards are introduced.

The workbench accepts 2–32 positive component values with actual quantity labels: R₁…Rₙ in Ω, C₁…Cₙ in µF, L₁…Lₙ in mH. Each family retains its own tab-memory draft. Before the workbench is first opened, quick-form resistor edits may seed its R draft. Once opened, the network is independent: later quick supply/resistor edits must not overwrite a multi-component network or its result. Changing family never silently reinterprets an Ω draft as capacitance or inductance. Clear empties only the selected family; global Reset clears all family drafts and returns to the quick form. Selecting family, connection, editing/removing/adding rows or clearing invalidates results and disables export. Load example explicitly supplies 6 and 3 in the selected unit and marks its provenance.

| Family | Series | Parallel |
| --- | --- | --- |
| R | R_eq = ΣRᵢ | 1/R_eq = Σ(1/Rᵢ) |
| C | 1/C_eq = Σ(1/Cᵢ) | C_eq = ΣCᵢ |
| L | L_eq = ΣLᵢ | 1/L_eq = Σ(1/Lᵢ) |

Scope is ideal positive components; inductors are uncoupled. This is equivalent-parameter calculation, not a transient or device simulation. The advanced network is distinct from the original two-resistor source-current circuit. It does not pretend a multi-component C/L network is that original circuit.

Input magnitudes must be finite and between 10⁻¹² and 10¹² in the displayed unit. A compensated sum and scaled reciprocal calculation avoid unnecessary numerical instability. Results include both the displayed quantity and explicit SI normalization (Ω, F, H). JSON exports preserve family, topology, individual component values, input unit, SI total, equation, scope and example/user provenance. Calculations and drafts stay in the tab; export is explicit. No network service, browser storage or new account dependency is introduced.

English, German, Yoruba and Nigerian Pidgin controls support both themes, keyboard calculation, editable/removable rows and a scrollable bounded component list inside the fixed outer interface. Reset returns to the original quick form. Search descriptions include the real capacitor/inductor network capability.

Validation includes all six family/topology results (6+3 -> sum9 or reciprocal2), SI normalization, vector scaling/permutation/equal-component limits, invalid bounds and row identification. Browser tests exercise four locales, themes, desktop/320px layout, separate family drafts, invalid/stale clearing, JSON download, add/remove, Enter calculation, a three-component parallel result of 1.5 Ω, 32 equal parallel resistors → 0.0625 Ω, maximum-row guard and reset. Required full CI and strict production verification remain unchanged. Six source entries remain open until live verification.

Draft-isolation regression: the initial released view incorrectly replaced a 32-component R draft after quick-form edits. A real-browser test reproduced 2 rows instead of 32; the fix limits quick seeding to resistor fields before the first workbench opening. The same test now preserves all 32 values and the 0.0625 Ω result after changing quick voltage and both resistors. Initial seeding, family drafts, reset and all original focused model/browser checks remain covered.

A second regression reproduced clearing R also erasing the hidden C draft. Clear now affects only the selected family. Browser checks confirm C survives clearing R and global Reset still empties every family.
