# Local visual-test fixtures

Backstop selects these payloads through the standalone development proxy. Fixture
keywords describe deterministic test states, not current production API behavior.
No live APIs were queried to add this coverage.

## Original coverage fixtures (2026-12-02)

- Spanish plain results use `investigación del cáncer`: its search payload is a
  copy of the existing Spanish `tumor_0-20.json` (same first 20 records and total).
  Empty best-bets and glossary fixtures intentionally produce neither panel.
- `xyz` has explicit `{ "results": [], "totalResults": 0 }` search payloads for
  each of the six preview configurations, plus empty featured payloads wherever
  those APIs are enabled. DCCPS uses the `9_xyz_0-20.json` multisite convention.
- Other missing featured fixtures are explicitly empty for the selected result
  keywords. Best bets use `[]`; glossary responses use an empty `results` array
  and zero `meta.totalResults`. They do not change optional API configuration.
- Autosuggest `cgov/en/bre.json` is reused for `doc/en`. Both Spanish collections
  use three synthetic matching strings: `brecha aniónica`, `brecha de cobertura`,
  and `brecha de salud`. These are UI fixtures, not claims about production search
  recommendations. `xyz` returns no suggestions in every collection/language.
- Spanish `carcinoma_0-20.json` contained 21 records despite a page size of 20.
  It now preserves only the first 20, without changing `totalResults` or those
  records. Additional changes for the updated ticket are described below.

The configuration tests require files for every selected enabled endpoint and
validate their result/panel combinations. This prevents missing-file fallback
responses in the existing development proxy from silently satisfying coverage.
Unknown autosuggest terms, collections, and languages return 404.

## Updated-ticket terms (2026-12-03)

| State                          | English                        | Spanish                        |
| ------------------------------ | ------------------------------ | ------------------------------ |
| Cancer.gov best bets only      | `cancer risk assessment tools` | `Medicamentos para el cancer`  |
| Cancer.gov definition only     | `breast cancer`                | `cáncer de mama`               |
| Cancer.gov combined panels     | `tumor`                        | `carcinoma`                    |
| DCEG                           | `cancer`                       | Not configured in this preview |
| Multisite/DCCPS                | `tumor`                        | Not configured in this preview |
| Rare-brain/spine (NCI-Connect) | `cancer risk assessment tools` | `cancer risk assessment tools` |

The ticket does not specify plain-result terms. Existing English `dceg` and
synthetic Spanish `investigación del cáncer` cases are retained as supplemental
coverage, including their use as Cancer.gov interaction starting states.

### Synthetic additions and repairs

- Both Cancer.gov definition-search `_0-20.json` payloads previously had one
  placeholder record despite totals of 20,180 (English) and 1,520 (Spanish).
  Each retains that first record verbatim and adds 19 deterministic mock records
  with unique `/mock/` URLs. Added Spanish titles/descriptions are localized;
  the original English placeholder is deliberately preserved. Totals are
  unchanged. These are **synthetic UI fixtures**, not real search results.
- The English `breast cancer` glossary fixture contains two sentences of visibly
  marked, nonclinical mock text. `termId: 0` is a synthetic placeholder, not an
  official term identifier; pronunciation is null and media/related resources
  are empty. No audio URL, pronunciation key, or clinical definition was invented.
  The Spanish `cáncer de mama` glossary payload is reused unchanged.
- Explicit empty best-bets responses for both definition terms and an empty
  English risk-assessment glossary response ensure the exact panel combinations.
  Existing English risk-assessment search and best-bets payloads are reused.
- English NCI-Connect's risk-assessment fixture preserves its existing first 20
  records and total of 1,652, removing only the extra 21st record. The source was
  byte-identical to the DCEG risk-assessment fixture; that DCEG file remains
  untouched. These results do **not** demonstrate microsite-specific relevance.
- Spanish NCI-Connect's literal `cancer risk assessment tools` query maps to a
  copy of its existing Spanish `tumor_0-20.json` (20 records, total 21). This is a
  documented synthetic query mapping, not a translation or real API snapshot.
- Only selected first-page fixtures changed. Older unused term fixtures and
  later-page data remain untouched. The suite tests pagination hover, not page-two
  navigation; it does not claim those later pages form complete realistic data.

All data is served locally through the unchanged development proxy; no live APIs
were queried. Standalone preview configuration coverage does not validate actual
Drupal embedding, which remains a separate follow-up.
