# Bidirectional frequency and period

The existing `engineering-plus-frequency-period` form now accepts either frequency in Hz or period in seconds. Editing one updates the other via f = 1/T; the existing Calculate action still provides period and angular frequency. This restores both branches of hallo's “Frequency Period” and “Frequency / Period” entries without introducing duplicate calculator cards. The directory remains 291 calculators.

The reciprocal field uses the same finite positive domain as the native frequency input (10^-12 to 10^12). Invalid period input clears frequency and prevents stale results or calculation. Editing frequency recovers the period field and its validity. Reset and language changes rebuild one clean form. Nothing is persisted or sent to a service.

Focused tests cover reciprocal boundaries, invalid input, forward/inverse editing, stale result removal, recovery, reset, four languages, themes and 320px/desktop layout. All three focused tests passed. The full public-artifact verifier is also run against this batch. The remaining MegaTools audit and hallo retirement are still open.
