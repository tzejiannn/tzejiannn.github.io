var e=`## The problem\r
\r
FreeWheel is Comcast's advertising technology business. I joined the APAC team as a data analyst intern, supporting the sales team and the Commercial Director.\r
\r
Two things needed work. Revenue reporting depended on hours of manual data preparation, and the forecast was a simple linear extrapolation.\r
\r
---\r
\r
## Automating the groundwork\r
\r
I automated the extraction, cleaning and loading of Snowflake revenue and inventory data with Python and SQL. That replaced about 10 hours a week of manual preparation with a single on-demand run.\r
\r
On top of it, I built Looker, Power BI and Excel dashboards tracking revenue across 20 APAC networks against monthly, quarterly and annual targets.\r
\r
---\r
\r
## Choosing a forecast\r
\r
I compared three approaches side by side:\r
\r
1. **Legacy linear extrapolation**, the existing method\r
2. **An off-the-shelf time-series model**\r
3. **A custom trend method**, designed with the international data science team, which compares a 7-day rolling extrapolation with a 6-month trend to set an expected range for each network\r
\r
![Animation: a 6-month trend line and a 7-day extrapolation are extended into the future, and the area between them becomes the expected range.](/viz/forecast-range.mp4)\r
*How the custom method sets a range, shown with illustrative data*\r
\r
The custom method won. It also gave account managers something they could reason about: a range, with a clear explanation behind it. Outliers, seasonality and market news were adjusted by hand.\r
\r
The forecast fed the dashboards and informed the Commercial Director's quarterly planning.\r
\r
I wrote about the modelling journey, including the model I expected to win, in [Becoming a Psychic Revenue Wizard](/blog/forecasting).\r
\r
---\r
\r
## Beyond revenue\r
\r
I also analysed consumer data across nine APAC markets, covering viewing channels, device ownership, streaming time and audience profiles. That became ad format recommendations and mock-ups that publishers adopted for testing.\r
\r
---\r
\r
## What I took from it\r
\r
Choose a model on how it performs against real data and whether people can use it, not on how sophisticated it is.\r
\r
*This describes internal work, so revenue figures and network names are left out.*\r
`;export{e as default};