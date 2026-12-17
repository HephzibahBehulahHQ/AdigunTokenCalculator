# Exact binary operations without duplicate conversion cards

Eight pending catalogue names receive eleven explicit operations inside the existing base-conversion workbench. No new card, global menu or account service is added. Integer base conversion remains the original mode, with its draft and results preserved when switching operations.

The models use bounded BigInt arithmetic, actual binary words and explicit widths of 1–256 bits. Addition/subtraction distinguish the wrapped word from the full mathematical result and report unsigned carry/borrow. Two’s-complement encoding rejects values outside the declared signed range; decoding explains zero-extension. Reflected Gray code converts in both directions. Unsigned 8421 BCD preserves leading decimal zeros and rejects invalid nibbles, with a 64-digit / 256-bit limit.

The common local-operation editor is reused by Text and Bases with independent per-tool/per-mode tab-memory sessions. Text keeps its existing controls, copy and JSON shape. Both editors provide named inputs, limits, four locale labels/scopes, keyboard actions, marked examples, invalid-input focus, stale-output invalidation and real exports. Clear/reset and language changes do not leak or clear the other tool’s draft.

Tests cover exhaustive 4-bit arithmetic and 8-bit signed/Gray domains, 256-bit exact values beyond floating-point precision, BCD validation/leading zeros, JSON-safe output, all eleven actual browser operations in four locales at desktop/320px, canonical source-name search, original converter behavior and the existing Text regression matrix. Production integrity and all native workflow gates remain required before any hallo row is removed.
