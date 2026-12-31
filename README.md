# Meta Ads Auditor

[Инструкция на русском](README.ru.md) · [Roadmap](ROADMAP.md) · [Sample report](examples/demo.csv)

Independent, privacy-first campaign audit dashboard for CSV exports from Meta Ads Manager. Designed for freelancers and small advertising teams. Russian and English UI.

## Quick start

Download [index.html](index.html) and open it in a modern browser. No installation, accounts, API key, or network connection is necessary. The dashboard opens with fictional demo data. To use your own data:

1. Export a CSV report from Meta Ads Manager, containing campaign name, amount spent, impressions, **link** clicks, and a single consistent result event (e.g., leads). Optional columns: revenue, currency, result type, reporting dates.
2. Use a single reporting level and non-overlapping dates; omit subtotal and total rows. Do not combine reports that count the same impressions, clicks, or results more than once.
3. Select the currency, result event, target cost per result, and numeric format. Check the column mapping, then run the audit.
4. Export the calculated campaign metrics as CSV, or generate an analysis prompt with campaign names replaced by numbers for manual use with your preferred AI service.

All parsing and calculations happen in your browser. There are no trackers, remote assets, or external requests. The AI prompt is optional and never automatically transmitted. Review any data before sharing it externally: event name and numerical metrics remain in the prompt.

## Check the demo

The four fictional campaigns spend KZT 142,000 and generate 65 leads. The blended cost per lead is KZT 2,184.62. Example C has no leads, so its cost per lead is unavailable. Check tracking and conversion lag before acting on this flag. Importing your CSV clears the example target. Enter your own target to enable cost checks.

## Calculations

All aggregate metrics are computed from sums, not from averaged row-level ratios. A zero denominator produces an unavailable metric.

| Metric | Formula |
| --- | --- |
| CPM | Spend / impressions × 1,000 |
| Link CTR | Link clicks / impressions × 100 |
| Link CPC | Spend / link clicks |
| Cost per result | Spend / results |
| ROAS | Attributed revenue / spend |

Revenue is optional; ROAS is omitted if any contributing revenue cell is missing. Results and cost per result can represent different funnel events in different reports, so check the event before comparing separate reports. ROAS is not profit or ROI.

The initial review rules are deliberately conservative heuristics, not causal conclusions or automated actions:
- Review if spend reaches 2× target and results are zero.
- Review if at least 3 results have been observed and cost per result exceeds 125% of target.
- Flag as within target if there are at least 5 results, cost per result is at or below target and no rows were rejected for invalid numbers.
- Otherwise observe. Without a target, no thresholds are applied.

These are configurable in the source and are not universal Meta benchmarks. Always account for the reporting period, attribution window, conversion lag, lead quality, budget changes and learning status.

## Data validation

The dashboard rejects mixed currencies or result types when those columns are mapped, rejects malformed records and warns about missing values, and temporarily excludes exact duplicate rows and obvious summary rows. Exact duplicate detection can inadvertently exclude legitimate rows with identical values; verify the warning. Some Meta export layouts and languages may need manual column mapping. Blank result values are excluded by default, with an explicit opt-in to treat blank results as zero. Numbers must follow the chosen dot/comma decimal convention. UTF-8 and BOM-marked UTF-16 are supported. Currency conversion, XLSX import, external API connections, ad account management and automated ad changes are not implemented.

This tool cannot reliably identify overlapping breakdowns, mismatched attribution windows, or every summary format. Check the export before relying on the results. Rules are elementary, not a substitute for a full audit.

## Development

Requirements for development only: Python 3 and Node.js. Runtime: any current browser.

```sh
python scripts/build.py
node tests/core.test.js
```

Source:
- `src/core.js`: CSV parser, numeric normalization, metric calculations and audit rules.
- `src/app.js`: local UI and prompt/report exports.
- `src/index.html`, `src/style.css`: interface source.
- `index.html`: standalone, generated distributable (no build required).
- `examples/demo.csv`: fully fictional demo data.
- `tests/core.test.js`: dependency-free regression checks.

## Roadmap and contributions

See the [development roadmap](ROADMAP.md) for planned features and verification criteria. Please use synthetic data in contributions and issue reports. Keep tokens and client data out of the repository.

Independent project, unaffiliated with Meta or OpenAI. Licensed under [MIT](LICENSE).
