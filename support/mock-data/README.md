# Local visual-test fixtures

Backstop selects these payloads through the standalone development proxy. Fixture
keywords describe deterministic test states, not current production API behavior.
No live APIs were queried to add this coverage.

## Additions for the ticket coverage matrix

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
  records. Other existing fixture payloads are unchanged.

The configuration tests require files for every selected enabled endpoint and
validate their result/panel combinations. This prevents missing-file fallback
responses in the existing development proxy from silently satisfying coverage.
Unknown autosuggest terms, collections, and languages return 404.
