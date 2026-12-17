# Actual FPR and SMAPE in existing editors

False Positive Rate adds FPR = 100 FP/(FP+TN) to the existing classification report and JSON metrics. The existing five legacy display values remain unchanged. The live confusion matrix shows one additional FPR readout, invalidated with its parent result. No actual negatives means undefined, with the matching reason code. This is not false-discovery rate FP/(TP+FP).

SMAPE adds a seventh paired-data metric using (200/n) Σ |y−ŷ|/(|y|+|ŷ|). Its range is 0–200%. A both-zero pair contributes zero by the declared convention; all supplied pairs remain in n. Signed values, zero observations, symmetric exchange and scale invariance are tested. The existing MAPE retains its own undefined-zero-observation behavior and is not substituted for SMAPE.

Both metrics use the existing named inputs, calculations, language/theme/draft controls and real JSON export. Four-language notes explain the equations and undefined/zero conventions. No new card, editor, action bar, account service or external calculation dependency is introduced. Model tests and actual browser exports cover the quantities, desktop/320px, four languages and stale-result clearing. Original classification and paired-data browser regressions remain required.

These two source names stay pending until production is accepted. PR103 must first be verified live and cleaned up before this batch is merged.
