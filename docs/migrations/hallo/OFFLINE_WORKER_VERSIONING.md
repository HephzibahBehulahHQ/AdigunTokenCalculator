# Bind offline preparation to the document release

Production verification observed a new document and matching normal asset requests, followed by different bytes for the shared `offline-sw.js` service-worker request. That worker requested the previous release's JavaScript filename, which returned 404. The client correctly refused to declare offline readiness. The underlying reason for the inconsistent server/CDN responses has not been established.

Each build now emits `offline-sw-<24-hex-build-id>.js` alongside the compatibility `offline-sw.js`. The document registers the filename derived from its build metadata with `updateViaCache: none`. The generated files contain the same validated asset manifest; neither generated worker is included recursively in that manifest. This adds one published artifact and does not bypass any asset SHA checks.

Ownership recognises only the compatibility worker or a versioned worker in the exact product origin and scope. Foreign origins, sibling/nested paths, credentials, query strings, fragments and unrelated worker names are rejected. Recognising both owned forms preserves existing-controller and update transitions.

The compatibility endpoint remains for older tabs. Existing CHECK/version rules, cache integrity, scoped pruning, explicit update/reload action, unsaved-entry preservation and multi-tab activation guard remain in force. No forced reload, broad worker unregister, cache wipe, timeout relaxation or acceptance retry is added.

Tests cover versioned naming, strict URL ownership, registration using document build metadata, compatibility controllers, identical generated manifests, all prior offline state transitions and real first-visit/offline behavior. The browser test deliberately serves an unusable compatibility script: the current page must reach offline readiness using its versioned filename without requesting that stale URL.
