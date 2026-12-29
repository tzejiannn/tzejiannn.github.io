var e=`## The problem\r
\r
FreeWheel is Comcast's advertising technology business. I joined the APAC team as a data analyst intern supporting the sales team and the Commercial Director.\r
\r
Two things were slowing the team down. First, daily revenue reporting depended on hours of manual spreadsheet work: unzipping emailed CSV exports, stripping malformed headers, fixing quoted currency strings, pasting rows into a shared tracker, and refreshing pivot tables by hand. Second, the revenue forecast was a simple linear extrapolation that broke whenever a network had a one-day spike or seasonal dip.\r
\r
---\r
\r
## Automating the daily pipeline\r
\r
Every morning, settled publisher revenue arrived as a zipped CSV export backdated by two days. I replaced that manual routine with a two-step, idempotent Python pipeline (\`pandas\` + \`xlwings\`), packaged so anyone on the team could run it with a double-click — cutting roughly 10 hours a week of manual prep down to a single run.\r
\r
![Diagram of the two-step FreeWheel revenue pipeline: daily_clean.py extracts and cleans T-2 daily zip exports with duplicate checks, merge.py appends only the 5 raw input columns via xlwings and refreshes pivot tables, downstream formulas compute multi-channel net revenue and forecasts, feeding executive dashboards and weekly reports.](/viz/freewheel-pipeline.svg)\r
*How daily emailed exports flow cleanly into the master tracker and executive views*\r
\r
### Built to survive real-world handoffs\r
\r
1. **Extract & clean (\`daily_clean.py\`):** Parses the timestamp from each zip filename, backdates it by two days to match settled data, strips extra header rows, normalises quoted comma-formatted numbers and blank cells, archives the original CSV to \`raw/\`, and writes a clean daily file to \`clean_unmerged/\`.\r
2. **Dedupe & merge (\`merge.py\`):** Reads existing dates from the SharePoint-synced master workbook, skips any date already loaded, appends **only the first five raw input columns** via \`xlwings\` so Excel's downstream \`SUMIFS\`, revenue-share, and forecasting formula columns expand untouched, refreshes every pivot table headlessly, and moves processed files to \`clean_merged/\`.\r
3. **Three layers of duplicate protection & easy recovery:** Duplicate zips are caught at extraction, already-cleaned dates are skipped during cleaning, and overlapping dates are blocked at merge. If a date ever needs to be re-merged, moving its file back from \`clean_merged/\` to \`clean_unmerged/\` and re-running handles it cleanly — with explicit checks for open-file locks and unsynced OneDrive paths.\r
\r
---\r
\r
## Multi-channel tracking & forecasting\r
\r
The cleaned feed powered a 14-sheet APAC revenue tracker alongside a **Looker** APAC Revenue Dashboard and **Power BI** views covering **20+ active publisher and ad-network streams** across three sales channels (direct, private marketplace, and programmatic).\r
\r
For every daily row appended by \`merge.py\`, Excel automatically computes:\r
- **Gross → Net revenue** across all three channels using partner-specific revenue-share rates\r
- **Day-over-day change and a rolling 7-day Z-score** to flag sudden dips or spikes early\r
- **Multi-horizon target pacing** — combining an in-month recursive 7-day rolling daily projection, a 28-day run-rate projection for quarterly targets, and a 90-day run-rate projection for annual targets\r
\r
To replace the legacy monthly forecast, I tested three approaches side by side:\r
\r
1. **Legacy linear extrapolation**, the existing 7-day / all-time average projections\r
2. **Hierarchical AutoARIMA** (via Nixtla, with MinTrace OLS reconciliation) alongside Excel exponential smoothing\r
3. **A custom range method**, designed with the international data science team, pairing the recursive 7-day rolling projection with a 6-month trend / \`FORECAST.ETS\` check to set an expected range per network\r
\r
![Animation: a 6-month trend line and a 7-day extrapolation are extended into the future, and the area between them becomes the expected range.](/viz/forecast-range.mp4)\r
*How the custom method sets a range, shown with illustrative data*\r
\r
The custom range method won — not just on accuracy, but because account managers could actually reason about it. Instead of a single black-box number, each network had a clear range, and newly onboarded or low-volume streams were held conservative rather than letting automated smoothing over-extrapolate. Outliers, seasonality, and known publisher launches were adjusted explicitly.\r
\r
Downstream, everything surfaced into three executive views:\r
- **Looker APAC Revenue Dashboard:** Actual vs. projected scorecards for Monthly, Quarterly (Q1–Q4), and Yearly targets, daily net revenue trends, and ranked breakdowns split between **Ad Networks** and **Owned & Operated (O&O)** publishers across sales channels.\r
- **Network Watch:** Dynamic Excel \`LET\`/\`INDEX\` formulas comparing the latest 7 days vs. the prior 7 days and the latest 30 days vs. the prior 30 days to surface top movers and sudden drops each week.\r
- **Weekly Leadership Deck:** Pacing vs. elapsed time in the quarter and year, feeding directly into the Commercial Director's quarterly planning.\r
\r
I wrote more about the modelling detours — including the model I originally expected to win — in [Becoming a Psychic Revenue Wizard](/blog/forecasting).\r
\r
---\r
\r
## Beyond revenue: APAC CTV market research\r
\r
Outside of the revenue stack, I analysed consumer viewing and Connected TV (CTV) data across nine APAC markets — covering viewing channels, device ownership, streaming habits, and audience profiles — and turned those findings into tailored ad-format mock-ups and strategy decks that publishers and agencies adopted for testing.\r
\r
---\r
\r
## What I took from it\r
\r
Two habits stuck from this internship: **automate around how a team actually works** (guardrails, duplicate protection, and a clear README matter as much as the script), and **choose a forecast by whether people can trust and act on it**, not by how sophisticated the algorithm sounds.\r
\r
*This describes internal work at FreeWheel (Comcast), so revenue figures, client/publisher names, and proprietary schemas are omitted.*\r
`;export{e as default};