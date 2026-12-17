# Final thirteen text/data source contracts

The existing Text card now offers eleven explicit local operations alongside its original statistics. The existing model-error workbench adds population variation and algebraic weighted average. There are no additional duplicate cards or execution services.

Source: hallo `bfad3633b8f2ffcbe14935f3d0f03343a086e9bf`, cross-domain/legacy-source/mega-tools.js. See ORIGINAL_SOURCE_RIGHTS.md for retained donor provenance.

| Source | Existing card | Native mode |
|---|---|---|
| ASCII Converter | text | ascii-code |
| Unicode Code Point | text | unicode-code-point |
| String Length | text | utf16-length |
| Line Count | text | editor-line-count |
| Word Count | text | whitespace-word-count |
| UTF-8 Byte Count | text | utf8-byte-count |
| URL Encoder | text | uri-component-encode |
| URL Decoder | text | uri-component-decode |
| Unix Timestamp | text | unix-seconds-utc |
| Markdown Table | text | markdown-table-header |
| Markdown Link | text | markdown-link |
| Coefficient of Variation | ai-model-error-change | summary |
| Weighted Average | ai-model-error-change | weighted |

ASCII/Unicode take numeric codes; UTF-16 units, whitespace tokens, editor lines and UTF-8 bytes remain distinct. Editor line counting additionally recognises standalone CR. Malformed URI escapes reject; plus is not converted to space. Unix seconds use exact millisecond parsing, UTC and explicit bounds. Markdown is literal escaped output, never rendered or fetched. These distinctions and numeric limits are visible in EN/DE/YO/PCM.

CV uses actual bounded observation lists, population divisor N, and is undefined at zero mean. Weighted average accepts matching signed relative-weight lists with nonzero total. Results report quantities/units and undefined cases, not statistical guarantees. Inputs stay in tab memory; exports contain actual inputs/results and marked-example provenance. Mode drafts are isolated, changes invalidate results, original forms and resets are retained. No account, payment, dependency or backend change.
