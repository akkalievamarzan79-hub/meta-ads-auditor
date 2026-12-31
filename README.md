# Meta Ads Auditor

## v0.5.0

- Import CSV and single-sheet, values-only XLSX exports in Russian or English.
- Compare two consecutive seven-day periods from a daily report with at least 14 consecutive valid dates. Without stable ad IDs, rows are grouped by name and delivery status; these groups are not individual ads.
- Review spend, impressions, results, cost per result and reported new messaging contacts; missing metrics remain unavailable. Contact counts are not deduplicated people or confirmed purchases.
- Generate a printable client report locally with the browser’s Save as PDF option.
- All processing is local. No Meta API or AI model is connected; recommendations are rule-based and never change campaigns.

The calculation engine passed regression tests. CSV/XLSX import and daily comparison were tested in a desktop browser; mobile compatibility and XLSX variants may need further testing.

[Инструкция на русском](README.ru.md) · [Roadmap](ROADMAP.md) · [Sample report](examples/demo.csv)

Independent, privacy-first campaign audit dashboard for CSV and single-sheet XLSX exports from Meta Ads Manager. Designed for freelancers and small advertising teams. Russian and English UI.

## Quick start

Download [index.html](index.html) and open it in a modern browser. No installation, accounts, API key, or network connection is necessary. The dashboard opens with fictional demo data. To use your own data:

1. Export a CSV or single-sheet XLSX report from Meta Ads Manager, containing campaign name, amount spent, impressions and a single consistent result event (e.g., leads). Optional columns: **link** clicks (for CTR/CPC), revenue, currency, result type, reporting dates, ad ID, delivery status and new messaging contacts.
2. Use a single reporting level and non-overlapping dates; omit subtotal and total rows. Do not combine reports that count the same impressions, clicks, or results more than once.
3. Select the currency, result event, target cost per result, and numeric format. Check the column mapping, then run the audit.
4. Export the calculated campaign metrics as CSV, or print a client report to PDF. An optional analysis prompt replaces campaign names with numbers for manual review.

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
| Cost per reported new contact | Spend / sum of reported new contacts |

For daily comparisons, weekly ratios use totals within each week, not averages of daily ratios. Missing contact counts are flagged; cost per reported new contact uses all included spend and can overstate the cost when contacts are missing. Revenue is optional; ROAS is omitted if any contributing revenue cell is missing. Results and cost per result can represent different funnel events in different reports, so check the event before comparing separate reports. ROAS is not profit or ROI.

The initial review rules are deliberately conservative heuristics, not causal conclusions or automated actions:
- Review if spend reaches 2× target and results are zero.
- Review if at least 3 results have been observed and cost per result exceeds 125% of target.
- Flag as within target if there are at least 5 results, cost per result is at or below target and no rows were rejected for invalid numbers.
- Otherwise observe. Without a target, no thresholds are applied.

These are configurable in the source and are not universal Meta benchmarks. Always account for the reporting period, attribution window, conversion lag, lead quality, budget changes and learning status.

## Data validation

The dashboard rejects mixed currencies or result types when those columns are mapped, rejects malformed records and warns about missing values, and temporarily excludes exact duplicate rows and obvious summary rows. Exact duplicate detection can inadvertently exclude legitimate rows with identical values; verify the warning. Some Meta export layouts and languages may need manual column mapping. Blank result values are excluded by default, with an explicit opt-in to treat blank results as zero. Numbers must follow the chosen dot/comma decimal convention. UTF-8 and BOM-marked UTF-16 are supported. Currency conversion, external API connections, ad account management and automated ad changes are not implemented.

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
- `src/xlsx.js`: local XLSX parser with size limits and no external dependencies.
- `src/index.html`, `src/style.css`: interface source.
- `index.html`: standalone, generated distributable (no build required).
- `examples/demo.csv`: fully fictional demo data.
- `tests/core.test.js`: dependency-free regression checks.

## Roadmap and contributions

See the [development roadmap](ROADMAP.md) for planned features and verification criteria. Please use synthetic data in contributions and issue reports. Keep tokens and client data out of the repository.

Independent project, unaffiliated with Meta or OpenAI. Licensed under [MIT](LICENSE).
