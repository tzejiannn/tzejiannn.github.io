// resume.js
// Content for the Resume panel. Keep in sync with the Job Application Desk tracker.
// Each entry has:
//   period, role, org, summary (short 1-line preview shown before expanding)
//   pts: array of either plain strings OR { label, text } (renders label in bold)

const EXPERIENCE = [
  {
    type: 'work',
    period: 'Jun 2026 – Present',
    role: 'Analytics Engineer Intern',
    org: 'Workato · Singapore',
    summary:
      'Made my data tables fix themselves',
    pts: [
      {
        label: 'Self-healing Data System',
        text: 'Built a self-healing system for an internal AI analytics tool with 900+ users: when source data changes, it traces what would break, alerts the team on Slack and opens a GitHub pull request with the proposed fix.',
      },
      {
        label: 'MCP Server Design',
        text: 'Designed the MCP server behind it so that fixed code handles predictable checks, such as comparing columns and spotting renames, and AI agents handle only the judgement calls, cutting impact analysis from days to minutes per table.',
      },
      {
        label: 'Agentic Workflow',
        text: 'Orchestrated an agentic workflow that generates a report per table (what went wrong, the supporting evidence and its impact), with a full check every week, daily re-checks and Slack alerts.',
      },
      {
        label: 'LLM Evaluation',
        text: 'Built an evaluation harness that runs 20 simulated data-change scenarios 3 times each, raising the end-to-end pass rate from 58% to 72% and catching a fix that would have silently returned wrong results in production.',
      },
      {
        label: 'Semantic Layer Curation',
        text: 'Automated table onboarding with agents that generate joins, metrics and verified queries, improving how accurately the tool finds and joins tables.',
      },
      {
        label: 'Stakeholder Support',
        text: 'Served as first point of contact for data requests from Product, Marketing and Business Operations.',
      },
    ],
  },
  {
    type: 'work',
    period: 'Jan 2026 – Jun 2026',
    role: 'APAC Data Analyst Intern',
    org: 'FreeWheel (Comcast) · Singapore',
    summary:
      'Ad Tech-ed',
    pts: [
      {
        label: 'Data Pipeline',
        text: 'Automated a weekly reporting task with a Python script that pulls Snowflake revenue and inventory reports from email, cleans and formats the data, and loads it into Excel, replacing about 10 hours a week of manual preparation with a single run.',
      },
      {
        label: 'Revenue Forecasting',
        text: "Built a revenue forecasting pipeline for 20 APAC networks that informed the Commercial Director's quarterly planning.",
      },
      {
        label: 'Dashboards',
        text: 'Built Looker, Power BI and Excel dashboards tracking revenue against monthly, quarterly and annual targets, with forecasts to flag at-risk targets early.',
      },
      {
        label: 'Executive Reporting',
        text: 'Produced weekly executive reporting on revenue-to-target and publisher performance.',
      },
      {
        label: 'Market Research',
        text: 'Analysed consumer data across 9 APAC markets and turned it into ad format recommendations and mock-ups that publishers adopted for testing.',
      },
    ],
  },
  {
    type: 'work',
    period: 'Aug 2024 – Dec 2024',
    role: 'Business Analyst Intern',
    org: 'Accenture · Singapore',
    summary:
      'Extremely Agile Now',
    pts: [
      {
        label: 'Incident Resolution',
        text: 'Owned end-to-end resolution of 50+ incidents for government clients, meeting every SLA, from root-cause diagnosis through testing, UAT and production checks to presenting the findings to clients.',
      },
      {
        label: 'Requirements Gathering',
        text: 'Gathered requirements for implementation projects, explained technical scope and cost trade-offs in terms clients could evaluate, and negotiated workable compromises with delivery constraints.',
      },
    ],
  },
]

const EDUCATION = [
  {
    type: 'edu',
    period: 'Aug 2022 – Dec 2026',
    role: 'B.Sc. Data Science and Analytics, Honours (Distinction) – Second Upper',
    org: 'National University of Singapore',
    pts: [
      'Minor in Quantitative Finance',
      'Honours Thesis: Skeleton-Based Sign Language Recognition',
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
  {
    label: 'Libraries & Frameworks',
    items: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'XGBoost', 'OpenCV', 'YOLO', 'Pandas', 'NumPy'],
  },
  {
    label: 'Data Engineering & Analytics',
    items: ['ETL', 'REST API', 'LLM APIs', 'MCP Server Development', 'Agentic Workflow Automation'],
  },
  {
    label: 'ML Techniques',
    items: ['Time-Series Forecasting', 'Prompt Engineering', 'RAG', 'LLM Evaluation'],
  },
  {
    label: 'Tools & Visualisation',
    items: ['Snowflake', 'Power BI', 'Looker', 'Tableau', 'Excel', 'Git', 'React', 'Claude Code'],
  },
]

const LEADERSHIP = [
  {
    type: 'leadership',
    period: '2023 – Present',
    role: 'Team Manager',
    org: 'Ultimate Frisbee National Team Youth Program',
    pts: [
      'Oversee logistics, administration and player management for the national youth training programme.',
    ],
  },
  {
    type: 'leadership',
    period: '2024 – 2025',
    role: 'Coach',
    org: 'Eusoff Hall Ultimate Frisbee',
    pts: [
      'Coached the team to a championship win at the Inter-Hall Games 2025.',
    ],
  },
  {
    type: 'leadership',
    period: '2023 – 2024',
    role: 'Captain',
    org: 'NUS Varsity Ultimate Frisbee',
    pts: [
      'Led the varsity team through the 2023/24 season: training, strategy and player development.',
    ],
  },
  {
    type: 'leadership',
    period: '2022 – 2023',
    role: 'Captain',
    org: 'Ultimate Frisbee Under-24 National Team',
    pts: [
      'Captained the Singapore U-24 National Team at the World Ultimate Under-24 Championships.',
    ],
  },
]

export { EXPERIENCE, EDUCATION, SKILLS, LEADERSHIP }
