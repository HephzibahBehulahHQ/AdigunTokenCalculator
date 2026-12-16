# Offline release diagnostics

The DC solver production run matched all 20 deployed file hashes, then failed the fresh-browser offline-readiness gate. A subsequent TLS-verified probe matched all 19 service-worker manifest assets, including the same-origin HTML redirect. This does not establish a root cause or constitute a runtime fix.

The release verifier now records bounded diagnostics only during initial offline preparation, and prints them only if readiness fails. Records identify whitelisted public artifact paths, HTTP status, service-worker ownership, readable byte count and hash-match outcome, or a bounded network error code. Raw response bodies, headers, cookies, account endpoints, POSTs, query strings and external requests are excluded. At most 48 records and three per asset are retained. The collection stops once initial preparation finishes.

The existing asset-integrity, offline readiness, calculator workflow, privacy and account gates remain unchanged. No application/service-worker behaviour, retry policy, test timeout, account configuration or deployment settings change. Diagnostic output is evidence for investigation, not proof that the underlying failure is fixed.
