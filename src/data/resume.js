// resume.js
// Content for the Resume panel. Keep in sync with the Job Application Desk tracker.

const EXPERIENCE = [
  {
    type: 'work',
    period: 'Jun 2026 – Present',
    role: 'Analytics Engineer Intern',
    org: 'Workato · Singapore',
    pts: [
      'Sole developer of the self-healing system behind an internal LLM-powered analytics tool with 900+ users: it detects upstream data changes, works out what they break, and proposes fixes',
      'Designed a hybrid MCP server that pairs deterministic tools (registry sync, column diffing, rename detection) with LLM agents reserved for judgment calls, cutting per-table impact analysis from days to minutes',
      'Orchestrated specialised agents into one report per table, with automated weekly full sweeps, daily re-checks and Slack alerts',
      'Built a human-in-the-loop remediation flow that validates SQL fixes, blocks unsafe changes, runs only reviewer-approved statements and logs each one with its own rollback',
      'Built an evaluation harness of 20 seeded drift scenarios, each run 3 times and scored with confidence intervals, which caught a fix that would have silently returned wrong results before it reached production',
      'Automated table onboarding with agents that generate joins, metrics and verified queries, improving retrieval and join accuracy',
      'First point of contact for data requests from Product, Marketing and Business Operations',
    ],
  },
  {
    type: 'work',
    period: 'Jan 2026 – Jun 2026',
    role: 'APAC Data Analyst Intern',
    org: 'FreeWheel (Comcast) · Singapore',
    pts: [
      'Automated extraction, cleaning and loading of Snowflake revenue and inventory data with Python and SQL, replacing about 10 hours a week of manual preparation with a single on-demand run',
      'Built a revenue forecasting pipeline for 20 APAC networks, comparing three approaches side by side; the chosen model informed the Commercial Director\'s quarterly planning',
      'Built Looker, Power BI and Excel dashboards tracking revenue against monthly, quarterly and annual targets, with forecasts to flag at-risk targets early',
      'Produced weekly executive reporting on revenue-to-target and publisher performance',
      'Analysed consumer data across 9 APAC markets and turned it into ad format recommendations and mock-ups that publishers adopted for testing',
    ],
  },
  {
    type: 'work',
    period: 'Aug 2024 – Dec 2024',
    role: 'Business Analyst Intern',
    org: 'Accenture · Singapore',
    pts: [
      'Owned end-to-end resolution of 50+ incidents for government clients, meeting every SLA, from root-cause diagnosis through testing, UAT and production checks to presenting the findings to clients',
      'Gathered requirements for implementation projects, explained technical scope and cost trade-offs in terms clients could evaluate, and negotiated workable compromises with delivery constraints',
    ],
  },
]

const EDUCATION = [
  {
    type: 'edu',
    period: 'Aug 2022 – Dec 2026',
    role: 'B.Sc. Data Science and Analytics, Honours (Distinction)',
    org: 'National University of Singapore',
    pts: [
      'Minor in Quantitative Finance',
      'Honours thesis: Skeleton-Based Sign Language Recognition',
      'Relevant courses: Data Structures & Algorithms, Machine Learning, Investment Instruments & Risk Management',
    ],
  },
  {
    type: 'edu',
    period: 'Dec 2024 – Apr 2025',
    role: 'Student Exchange Program, Statistics & Data Science',
    org: 'University of California, Santa Barbara',
    pts: [
      'Relevant courses: Regression Analysis, Mathematical Finance, Optimisation',
    ],
  },
]

const SKILLS = [
  { label: 'Languages', items: ['Python', 'SQL', 'R'] },
  { label: 'Libraries & Frameworks', items: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'XGBoost', 'OpenCV', 'YOLO', 'Pandas', 'NumPy'] },
  { label: 'Data Engineering & Analytics', items: ['ETL', 'REST API', 'LLM APIs', 'MCP Server Development', 'Agentic Workflow Automation'] },
  { label: 'ML Techniques', items: ['Time-Series Forecasting', 'Prompt Engineering', 'RAG', 'LLM Evaluation'] },
  { label: 'Tools & Visualisation', items: ['Snowflake', 'Power BI', 'Looker', 'Tableau', 'Excel', 'Git', 'React', 'Claude Code'] },
]

const LEADERSHIP = [
  {
    type: 'leadership',
    period: '2023 – Present',
    role: 'Team Manager',
    org: 'Ultimate Frisbee National Team Youth Program',
    pts: [
      'Oversee logistics, administration and player management for the national youth training programme',
    ],
  },
  {
    type: 'leadership',
    period: '2024 – 2025',
    role: 'Coach',
    org: 'Eusoff Hall Ultimate Frisbee',
    pts: [
      'Coached the team to a championship win at the Inter-Hall Games 2025',
    ],
  },
  {
    type: 'leadership',
    period: '2023 – 2024',
    role: 'Captain',
    org: 'NUS Varsity Ultimate Frisbee',
    pts: [
      'Led the varsity team through the 2023/24 season: training, strategy and player development',
    ],
  },
  {
    type: 'leadership',
    period: '2022 – 2023',
    role: 'Captain',
    org: 'Ultimate Frisbee Under-24 National Team',
    pts: [
      'Captained the Singapore U-24 National Team at the World Ultimate Under-24 Championships',
    ],
  },
]

export { EXPERIENCE, EDUCATION, SKILLS, LEADERSHIP }
