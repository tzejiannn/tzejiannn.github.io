// projects.js
// Listed in this order on the site.
// gh: null hides the GitHub link. Never use '#'.

const PROJECTS = [
  {
    slug: 'self-healing-workato',
    name: 'Agentic Self-Healing Database',
    tagline: 'Agents that detects when upstream data drifts, trace downstream for breaks, and proposes fixes for me to review.',
    year: '2026',
    desc: `At Workato, 900+ people ask questions of company data in plain language. When a table
            underneath changes, answers can go wrong without anyone noticing. I developed
            the system that prevents that: deterministic checks find the upstream change, LLM agents that handle
            judgment calls, and a human at the end to approve every fix before its deployed to production.`,
    metrics: ['900+ users protected', 'Impact analysis: days to minutes', '20 seeded test scenarios', 'Rollback on every change'],
    stack: ['MCP', 'LLM Agents', 'SQL', 'Snowflake', 'Slack', 'GitHub'],
    gh: null,
  },
  {
    slug: 'sign-language-recognition',
    name: 'Skeleton-Based Sign Language Recognition',
    tagline: 'Honours thesis on why a model that scores 74% in testing drops to 44% on real-world video, and how to win some of it back.',
    year: '2026',
    desc: `Built an end-to-end PyTorch pipeline over 3,300+ videos, from pose estimation to a
            spatio-temporal graph network (ST-GCN). Testing on a second dataset exposed a 30-point
            accuracy drop that standard held-out testing had hidden. Thirteen controlled preprocessing
            experiments recovered 13.7 points without touching the model architecture.`,
    metrics: ['3,300+ videos', '30-point hidden drop exposed', '44.1% → 57.8% on unseen data', '13 experiments × 3 seeds'],
    stack: ['Python', 'PyTorch', 'ST-GCN', 'MediaPipe', 'OpenHands'],
    gh: null,
  },
  {
    slug: 'frisbee-object-detection',
    name: 'Ultimate Frisbee Analytics System',
    tagline: 'A disc detector trained on footage I filmed and labelled myself, on its way to becoming a throwing coach.',
    year: 'Ongoing',
    desc: `Coaching is hard to come by in Singapore's Ultimate community, so I started building my own.
            I recorded and labelled throwing footage, grew it to a 5,800+ image dataset through
            augmentation, and fine-tuned YOLO26s to find the disc in each frame. Pose estimation for
            throwing mechanics is next.`,
    metrics: ['5,800+ images', '95.3% precision', '85.7% recall', '90.2% mAP@50'],
    stack: ['Python', 'PyTorch', 'YOLO26s', 'OpenCV', 'Roboflow'],
    gh: null,
  },
  {
    slug: 'freewheel-revenue-forecasting',
    name: 'APAC Revenue Forecasting & Reporting',
    tagline: 'A forecast for 20 ad networks, chosen by testing three methods side by side instead of trusting the most sophisticated one.',
    year: '2026',
    desc: `At FreeWheel (Comcast), I automated the data preparation behind APAC revenue reporting and
            built a forecasting pipeline for 20 networks. A custom trend method beat both the legacy
            linear extrapolation and an off-the-shelf time-series model, and informed the Commercial
            Director's quarterly planning.`,
    metrics: ['20 APAC networks', '3 methods compared', '~10 hours/week saved', 'Used in quarterly planning'],
    stack: ['Python', 'SQL', 'Snowflake', 'Looker', 'Power BI', 'Excel'],
    gh: null,
  },
  {
    slug: 'imdb-spoiler-detection',
    name: 'IMDb Spoiler Detection',
    tagline: 'A classifier for 573K+ movie reviews, where who wrote the review mattered more than what it said.',
    year: '2025',
    desc: `Built a spoiler classifier on 573K+ IMDb reviews with five engineered features drawn from
            review text and from user and movie history. Compared Logistic Regression, XGBoost and
            Random Forest with 3-fold grid search. Random Forest performed best, and behavioural
            features outweighed text features.`,
    metrics: ['573K+ reviews', 'Macro F1 0.76', 'AUC 0.82', '3 models compared'],
    stack: ['Python', 'Scikit-learn', 'XGBoost', 'SMOTE', 'TF-IDF', 'spaCy', 'Pandas'],
    gh: null,
  },
  {
    slug: 'fixed-income-derivatives',
    name: 'Fixed Income Derivatives Modelling',
    tagline: 'An Excel and VBA toolkit for SOFR term structures, FRA pricing and interest rate swap valuation.',
    year: '2025',
    desc: `Built a fixed income toolkit in Excel and VBA using CME futures data and historical USD LIBOR
            rates. It constructs implied forward SOFR term structures from 38 quarterly futures
            contracts, prices 360 deferred FRA contracts across start and tenor combinations, and tracks
            the monthly mark-to-market value of one-year interest rate swaps.`,
    metrics: ['38 SOFR contracts', '360 FRA rates', '12 LIBOR maturities', 'Actual/360 convention'],
    stack: ['Excel', 'VBA', 'CME SOFR Futures', 'USD LIBOR'],
    gh: null,
    report: '/fixed-income-derivatives/JoelAngTzeJian_QF3101AssignmentReport.pdf',
  },
  {
    slug: 'website',
    name: 'This Website',
    tagline: 'Designed and built from scratch with React, Vite and custom CSS. It started in MS Paint.',
    year: '2026',
    desc: `A custom portfolio with no UI component library. The homepage is a 3D desk
            based on my real one, and picking things up takes you around the site. Project and blog pages are written in Markdown.
            Hosted on GitHub Pages.`,
    metrics: ['No UI library', 'Hand-coded 3D desk', 'Markdown-driven', 'Mobile responsive'],
    stack: ['React', 'Three.js', 'Vite', 'JavaScript', 'CSS', 'React Router', 'GitHub Pages'],
    gh: 'https://github.com/tzejiannn/tzejiannn.github.io',
  },
]

export default PROJECTS
