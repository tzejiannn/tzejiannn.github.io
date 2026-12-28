var e=`## The problem\r
\r
At Workato, more than 900 people use an internal analytics tool that lets them ask questions of company data in plain language. An LLM turns each question into SQL, guided by a semantic layer that describes the tables, how they join, and which queries have been verified.\r
\r
Our semantic layer is built on top of tables maintained by other teams, and changes happen everyday. Drifts come in the form of column renames, table deletions or new columns entirely. Queries that previously worked can break, or worse, keep running and return the wrong answer. Working out the impact of one changed table by hand used to take days.\r
\r
I developed the system that catches those changes and helps fix them autonomously,\r
\r
---\r
\r
## How it works\r
\r
![Animation: a column called amount is renamed to total in the source table. The system detects the mismatch, classifies it as a rename, traces the one query that depends on it, proposes a fix, and applies it after a person approves.](/viz/self-healing-flow.mp4)\r
*A simplified example with made-up tables*\r
\r
1. **Detect.** Scheduled checks compare each table with its upstream source.\r
2. **Classify.** The system sorts out what kind of change it is. A renamed column and a deleted column need very different fixes.\r
3. **Trace the impact.** It finds the downstream queries and definitions that depend on what changed.\r
4. **Report.** Each table gets one structured report. Full sweeps run weekly, re-checks run daily, and alerts go to Slack.\r
5. **Propose a fix.** An agent drafts the SQL and validates it. Unsafe changes are blocked before anyone has to review them.\r
6. **Approve and log.** A person approves each statement. Only approved statements run, and each is logged with its own rollback.\r
\r
---\r
\r
## Design decisions\r
\r
**Use an LLM only where judgment is needed.** Comparing columns has a right answer, so ordinary code does it. LLM agents handle the ambiguous part, such as deciding whether a missing column was renamed or removed.\r
\r
**Make failures loud.** The pipeline runs with nobody watching. Each step hands off in a fixed format, and the run stops early when something looks wrong. A silent error in a data system is worse than a crash.\r
\r
**Keep a person in charge of changes.** I accepted slower fixes in exchange for review and rollback. A fix people don't trust doesn't get used.\r
\r
---\r
\r
## Testing it\r
\r
I built an evaluation harness with 20 seeded drift scenarios. Each runs three times, because an agent can pass once by luck, and results are scored with confidence intervals. A sandbox stage then applies the proposed fixes and checks that queries and rollbacks still work.\r
\r
It caught a fix that would have silently returned wrong results, before it reached production.\r
\r
**A failure I learned from.** Detection relies on a map of where each table's source lives. In testing, one wrong entry meant that columns I had removed on purpose never appeared in the report. The system was comparing against the wrong reference and saying everything was fine. A monitor is only as good as what it compares against.\r
\r
---\r
\r
## What's next\r
\r
I am extending the system so that approved fixes open GitHub pull requests, which puts data changes through the same review as code.\r
\r
*This describes internal work, so there is no public repository. Names and details have been kept general.*\r
`;export{e as default};