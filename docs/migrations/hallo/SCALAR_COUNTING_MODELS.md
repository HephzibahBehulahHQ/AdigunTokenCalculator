# Named scalar, dataset, geometry and exact-counting models

Eighteen native modes cover eighteen source features inside eleven existing workbenches. Percent Change/Growth Rate share one signed-baseline model. Pull-Down Resistor has separate maximum-bound and chosen-resistor modes so its optional source branch is retained. The manifest contains 19 source-to-mode records. Catalogue cards remain 291; the combined explicit-quantity editor has 50 modes.

## Real contracts

| Feature | Named inputs | Result |
| --- | --- | --- |
| Demand factor | Maximum active demand Pmax (W), connected rated load (W) | Pmax/Pconnected |
| Absolute tolerance band | Nominal x₀, absolute Δ in the same unit u | x₀−Δ, x₀+Δ |
| Signed-baseline growth/change | Nonzero initial x₀, final x₁ in one unit u | 100(x₁−x₀)/x₀ (%) |
| Period ROI | Positive initial cost, gross ending return in one currency | 100(return−cost)/cost (%) |
| Supplied z-score | Observation x, supplied mean μ and positive σ in one unit u | (x−μ)/σ |
| Byte units | Whole bytes B | KiB, MiB, kB, MB with correct divisors |
| Pixel aspect | Positive whole W/H in pixels | Exact gcd-reduced W:H and decimal W/H |
| Right-triangle hypotenuse | Nonnegative leg a/b in m | hypot(a,b), m |
| Sphere volume | Nonnegative radius r in m | 4πr³/3, m³ |
| Missing/duplicate/distinct rates | Named whole count and positive total rows | 100count/rows (%) |
| Supplied min-max scaling | x, xmin, xmax in one unit u; xmin < xmax | (x−xmin)/(xmax−xmin) |
| Equal-outcome probability | Whole favourable k and total N; 0 ≤ k ≤ N, N > 0 | k/N and percent |
| Combinations/permutations | Whole 0 ≤ r ≤ n ≤ 1,000 | Exact C(n,r) / P(n,r) |
| Pull-down leakage limit | Positive VCC (V), 0 ≤ VIL(max) ≤ VCC (V), positive Ileak (µA) | Rmax (Ω) |
| Chosen pull-down check | Above plus positive chosen Rpd (Ω) | Rmax, Iclosed (A), estimated low voltage (V), boolean leakage check |

## Important distinctions

- Input-unit `u` means the same user-consistent measurement unit for all related values; it is not an inferred SI unit or automatic conversion. Monetary inputs similarly use the same currency; no currency conversion occurs.
- Absolute tolerance is not a percentage or confidence interval. Signed-baseline change intentionally retains the donor denominator, including the sign of a negative initial value; the original percentage calculator's absolute-baseline mode remains available separately.
- Gross ROI input includes principal/ending value, not profit alone. Negative ending values represent liabilities and may produce returns below −100%. No cash-flow timing, annualisation or risk estimate is inferred.
- Dataset rates use supplied counts, not uploaded-file analysis. Counts cannot exceed rows. Duplicate rows exclude first occurrences. Distinct-value cardinality/rows is not the fraction of singleton rows. No missing-value policy is inferred.
- Min-max scaling does not clip results outside 0–1 or fit dataset bounds. A supplied z-score does not infer a p-value or distribution.
- Decimal kB/MB use 1,000/1,000,000 bytes; binary KiB/MiB use 1,024/1,048,576. The donor's binary KB/MB labels are corrected. Byte and pixel inputs must be whole: no silent fractional rounding. Zero geometry inputs describe degenerate cases.
- Combinatorics uses BigInt without replacement. C is unordered and P is ordered; empty selection counts as 1, including n=r=0. Up to 1,000 objects bounds CPU and output size. The exact integer is exported as a decimal string, never coerced through floating point. The UI formats BigInt directly; 1,000! has 2,568 digits.
- Pull-down leakage is converted from µA to A. Rmax = VIL/(Ileak × 10⁻⁶); Iclosed = VCC/Rchosen. A real boolean reports whether chosen R ≤ Rmax. Rmax=0 means no positive resistor meets that leakage bound. This is a conservative DC bound, not a logic/transient simulation or approval of noise margin, input capacitance, VIH, switching current or component ratings.

Nonzero scalar magnitudes are bounded to 10⁻¹² through 10¹² unless a tighter field limit applies. Whole count fields explicitly allow zero only where defined. Existing positive turns/pole/count constraints remain intact. Signed outputs, exact integers and boolean decisions are explicitly typed; all other existing outputs retain finite numeric validation.

Original modes and calculations remain unchanged. After restoring the original scientific operation, its existing change handler refreshes unary/binary labels and input requiredness before normal draft capture resumes; this is specific to the scientific mode and does not reset unit-converter selections. The shared four-language editor keeps volatile per-mode drafts, explicit calculation, stale clearing, per-mode Clear, original Reset, marked examples, native keyboard controls and JSON downloads. Header/search/account/theme behavior is untouched. No upload, persistence, runtime API, generic A/B evaluator or new dependency is introduced. Reports use the neutral HB model filename prefix.

Source: hallo bfad3633b8f2ffcbe14935f3d0f03343a086e9bf, cross-domain/legacy-source/mega-tools.js. Production acceptance is recorded separately after required CI, security checks and verified live deployment.
