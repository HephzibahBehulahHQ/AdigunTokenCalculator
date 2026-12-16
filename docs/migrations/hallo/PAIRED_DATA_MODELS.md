# Paired-data evaluation

Owned locally by TokenCalculator, inside the existing `ai-model-error-change` workbench. Its original error-count comparison is preserved. No additional calculator card, server analysis, remote data upload or persistence is introduced.

## Real input and output contracts

The paired mode accepts observed y and predicted ŷ (or paired Y for Pearson correlation), with optional shared measurement unit. Paste decimal values separated by commas, semicolons, whitespace or newlines. Missing values, malformed/coerced values and unequal list lengths are rejected. Limits: 2,000 observations, 64,000 characters per list, magnitude zero or 10⁻¹² through 10¹². Lists never truncate or silently drop rows.

- MAE = mean absolute residual: input unit.
- MSE = mean squared residual: squared input unit.
- RMSE = square root of MSE: input unit.
- Ordinary MAPE = mean absolute proportional residual × 100: percent. Any observed zero makes the metric **undefined**. This corrects the donor implementation's zero-as-no-error shortcut.
- Pearson r: unitless centered correlation; undefined for fewer than two pairs or either constant series. Correlation is descriptive and does not establish cause.
- R² = 1 − SSE/SST: unitless prediction score; may be negative. Undefined with fewer than two observations or constant observed values, including perfect constant predictions. It is not assumed to be squared correlation.

A separate SSE/SST mode preserves the donor's direct R² input contract. Both sums use squared measurement units. SSE must be nonnegative and SST strictly positive; nonzero sums range 10⁻²⁴ through 10³⁰. No fitting or significance test is claimed.

## Editing and controls

Each mode keeps its own data/unit/example marker in tab memory only. Edits and mode/language changes clear obsolete output and disable exports until an explicit calculation. Original Reset clears all workbench drafts. Clear affects only the selected mode. Buttons retain native keyboard activation; Ctrl+Enter calculates from multiline data fields while plain Enter inserts a newline. JSON contains actual supplied data, sums, metric values or explicit nulls, units, scope and example/user provenance. A download happens only on the user's Export action.

## Source contracts

Donor `hallo` at bfad3633b8f2ffcbe14935f3d0f03343a086e9bf, `cross-domain/legacy-source/mega-tools.js`: MAE, MSE, RMSE, MAPE, Correlation, R Squared. These are native replacements, not imported generic arithmetic or evaluated donor code. Production acceptance is recorded separately after release.
