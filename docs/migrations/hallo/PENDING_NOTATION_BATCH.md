# Number notation belongs in one converter

Three legacy rows (Scientific Notation once, Engineering Notation twice) map to two output choices in the existing unit converter. No separate calculator card, extra submit button or second results panel is created. For a plain scalar, choose dimensionless fractions with fraction → fraction; the same controls also format actual converted physical quantities without changing their units or equations.

Scientific output uses a decimal exponent with one leading digit. Engineering output uses an exponent divisible by three, including rounding through a power-of-1000 boundary. The significant-digits control supports 1–15 displayed digits and is hidden/disabled in the unchanged standard format. E notation is explained in all four languages. Displayed significant digits do not certify measurement accuracy or increase the precision of the underlying finite JavaScript number.

Standard results retain the existing grouping, eight fractional-digit limit and small-nonzero scientific fallback. Locale changes preserve the selected physical quantity, units, format and significant-digit draft, including a temporarily blank draft. Format/digit changes invalidate stale results. Reset restores the original length/m→m/standard state. Negative values, zero, extreme finite numbers and tiny nonzero values are covered.

The manifest retains both original Engineering Notation source categories/rows while naming only one canonical implementation. The unit/decibel/matrix releases must complete in order, and these source rows remain in hallo until the receiving release passes live verification. No source-execution engine, account service or external formatting API is introduced.

## Five statistical names reuse verified native calculations

True Positive Rate and Sensitivity are aliases of the existing binary recall calculation. Precision Recall resolves to the same counts editor and its independent precision/recall outputs. Specificity already uses TN/(TN+FP). Undefined denominators stay explicit; none of these names adds a second form or implies a PR/ROC curve or multiclass aggregate.

Pearson Correlation resolves to the existing paired-data mode, which computes centered Pearson r from actual supplied series. Constant columns produce undefined correlation rather than a plausible zero. This does not claim causal inference or model calibration.

The combined batch accounts for eight source rows and seven distinct names. Number-format choices remain in Units; all classification aliases share one existing classification card, and paired correlation shares its existing data-workbench card. Independent numerical checks and the established four-language classification/paired-data browser regressions verify these contracts.
