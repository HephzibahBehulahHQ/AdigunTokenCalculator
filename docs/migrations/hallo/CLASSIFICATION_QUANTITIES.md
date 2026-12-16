# Actual classification quantities

The existing binary-classification calculator keeps its TP, FP, TN and FN count inputs and original precision/recall/specificity/F1 output order. It adds overall accuracy as the fifth score. Inputs are nonnegative whole observation counts, at most 10¹² per field, with at least one observation in total.

| Score | Percent relationship | Undefined when |
| --- | --- | --- |
| Precision P | 100 TP/(TP+FP) | No predicted positives |
| Recall R | 100 TP/(TP+FN) | No actual positives |
| Specificity / TNR | 100 TN/(TN+FP) | No actual negatives |
| F1 | 200 TP/(2TP+FP+FN) | Neither actual nor predicted positives |
| Accuracy / ACC | 100 (TP+TN)/N | Empty dataset, rejected before calculation |

A zero numerator can produce a genuine zero score. An absent denominator instead produces a translated explanation and JSON null with a reason code, never a fabricated zero or bare dash. An entirely empty matrix receives a specific nonempty-dataset error attached to all four count fields. A negative-only dataset can legitimately have 100% accuracy and specificity while positive-class metrics are undefined.

## Direct F1 from provided rates

A separate mode accepts defined precision P (%) and recall R (%) and calculates F1=2PR/(P+R). These are summary rates, not observation counts, and do not reconstruct a confusion matrix. The nonzero calculation uses the equivalent scaled harmonic mean, 2 min(P,R)/(1+min(P,R)/max(P,R)), avoiding underflow in the product of very small rates. When both supplied rates are zero, the tool explicitly reports zero under its declared harmonic-mean convention. Undefined data-derived rates must not be entered as zeros.

Counts and rates retain independent tab-memory inputs and reports. Editing one view does not reinterpret or overwrite the other's data. Clear rates affects only rates; the count form's Reset clears both. Language changes restore the current data/report with translated labels. No browser storage, remote calculation or account change is introduced.

One shared JSON-export control exports only the current valid report. Count reports preserve input counts, total observations, score percentages, nulls and undefined-reason codes, with distinct count/score units. Rates reports preserve P/R/F1 percentages and the zero-convention flag. Explicit example loading is marked in the export; edits clear stale output and disable export until recalculation.

The existing card retains EN/DE/YO/PCM, both themes, keyboard use and the fixed outer interface. No duplicate calculator card is added.

Validation includes independent golden confusion matrices, either absent class, genuine zero scores, empty/invalid/large counts, direct-rate bounds and zero convention, agreement between defined count-derived rates and direct F1, translated undefined explanations, four-locale desktop/320px browser workflows, independent drafts/reports, clear/reset, JSON downloads, language preservation and stale/error handling. Required full CI and strict production verification remain required. Source Accuracy and F1 Score stay open until live verification.
\nA regression reproduced tiny positive rates (10⁻³⁰⁰ each) incorrectly yielding zero with the direct product formula. The scaled form preserves the nonzero result, including the smallest positive IEEE-754 value. Model and four-locale browser checks cover this boundary.\n