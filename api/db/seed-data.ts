export interface SeedSkill {
  name: string;
  category: 'Web Development' | 'Design' | 'Data' | 'Business/Office';
  resources: Array<{ title: string; url: string }>;
}

export const SEED_SKILLS: SeedSkill[] = [
  // Web Development (14)
  {
    name: 'HTML',
    category: 'Web Development',
    resources: [
      { title: 'MDN — Structuring the Web with HTML', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content' },
      { title: 'freeCodeCamp — Responsive Web Design (HTML)', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' },
    ],
  },
  {
    name: 'CSS',
    category: 'Web Development',
    resources: [
      { title: 'MDN — CSS Styling Basics & Flexbox/Grid', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics' },
      { title: 'web.dev — Learn CSS Free Course', url: 'https://web.dev/learn/css' },
    ],
  },
  {
    name: 'JavaScript',
    category: 'Web Development',
    resources: [
      { title: 'The Modern JavaScript Tutorial (javascript.info)', url: 'https://javascript.info/' },
      { title: 'MDN — JavaScript Dynamic Scripting Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
      { title: 'freeCodeCamp — JavaScript Algorithms & Data Structures', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/' },
    ],
  },
  {
    name: 'TypeScript',
    category: 'Web Development',
    resources: [
      { title: 'Official TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
      { title: 'Total TypeScript — Beginners Tutorial', url: 'https://www.totaltypescript.com/tutorials/beginners-typescript' },
    ],
  },
  {
    name: 'React',
    category: 'Web Development',
    resources: [
      { title: 'React Official Docs — Quick Start & Thinking in React', url: 'https://react.dev/learn' },
      { title: 'Full Stack Open — Introduction to React', url: 'https://fullstackopen.com/en/part1' },
    ],
  },
  {
    name: 'Next.js',
    category: 'Web Development',
    resources: [
      { title: 'Next.js Learn — Official Interactive Course', url: 'https://nextjs.org/learn' },
      { title: 'Next.js App Router Documentation', url: 'https://nextjs.org/docs/app' },
    ],
  },
  {
    name: 'Tailwind CSS',
    category: 'Web Development',
    resources: [
      { title: 'Tailwind CSS Core Concepts & Utility-First Fundamentals', url: 'https://tailwindcss.com/docs/utility-first' },
      { title: 'Tailwind CSS Responsive Design Guide', url: 'https://tailwindcss.com/docs/responsive-design' },
    ],
  },
  {
    name: 'Node.js',
    category: 'Web Development',
    resources: [
      { title: 'Node.js Official Learn Guide', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs' },
      { title: 'The Odin Project — NodeJS Path', url: 'https://www.theodinproject.com/paths/full-stack-javascript/courses/nodejs' },
    ],
  },
  {
    name: 'Express',
    category: 'Web Development',
    resources: [
      { title: 'Express.js Official Getting Started & Routing', url: 'https://expressjs.com/en/starter/installing.html' },
      { title: 'MDN — Express Web Framework (Node.js/JavaScript)', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs' },
    ],
  },
  {
    name: 'REST APIs',
    category: 'Web Development',
    resources: [
      { title: 'MDN — HTTP Overview & RESTful Design', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview' },
      { title: 'Microsoft REST API Design Best Practices', url: 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design' },
    ],
  },
  {
    name: 'Git & GitHub',
    category: 'Web Development',
    resources: [
      { title: 'GitHub Skills — Interactive Courses', url: 'https://skills.github.com/' },
      { title: 'Pro Git Book (Free Online Edition)', url: 'https://git-scm.com/book/en/v2' },
    ],
  },
  {
    name: 'GraphQL',
    category: 'Web Development',
    resources: [
      { title: 'Introduction to GraphQL (graphql.org)', url: 'https://graphql.org/learn/' },
      { title: 'Full Stack Open — GraphQL Module', url: 'https://fullstackopen.com/en/part8' },
    ],
  },
  {
    name: 'Docker',
    category: 'Web Development',
    resources: [
      { title: 'Docker Official Get Started Guide', url: 'https://docs.docker.com/get-started/' },
      { title: 'DevOps with Docker — University of Helsinki', url: 'https://devopswithdocker.com/' },
    ],
  },
  {
    name: 'Testing & QA',
    category: 'Web Development',
    resources: [
      { title: 'Jest Official Getting Started Guide', url: 'https://jestjs.io/docs/getting-started' },
      { title: 'JavaScript Testing Best Practices (Yoni Goldberg)', url: 'https://github.com/goldbergyoni/javascript-testing-best-practices' },
    ],
  },

  // Design (8)
  {
    name: 'Graphic Design',
    category: 'Design',
    resources: [
      { title: 'GCFGlobal — Beginning Graphic Design Fundamentals', url: 'https://edu.gcfglobal.org/en/beginning-graphic-design/' },
      { title: 'Canva Design School — Typography & Color Theory', url: 'https://www.canva.com/designschool/' },
    ],
  },
  {
    name: 'Figma',
    category: 'Design',
    resources: [
      { title: 'Figma Learn — Design Basics & Auto Layout', url: 'https://help.figma.com/hc/en-us/categories/360002051613-Get-started' },
      { title: 'Figma YouTube — Figma for Beginners Course', url: 'https://www.youtube.com/playlist?list=PLXDU_eVOJTx7QHLShNqIXL1Cgbxj7HlN4' },
    ],
  },
  {
    name: 'UI/UX Design',
    category: 'Design',
    resources: [
      { title: 'Laws of UX — Core Heuristics & Psychology', url: 'https://lawsofux.com/' },
      { title: 'Nielsen Norman Group — UX Research & Design Articles', url: 'https://www.nngroup.com/articles/' },
      { title: 'web.dev — Learn Accessibility & Inclusive Design', url: 'https://web.dev/learn/accessibility' },
    ],
  },
  {
    name: 'Wireframing',
    category: 'Design',
    resources: [
      { title: 'Figma Wireframing Guide & Best Practices', url: 'https://www.figma.com/resource-library/what-is-wireframing/' },
      { title: 'Usability.gov — Wireframing Methods', url: 'https://www.usability.gov/how-to-and-tools/methods/wireframing.html' },
    ],
  },
  {
    name: 'Prototyping',
    category: 'Design',
    resources: [
      { title: 'Figma — Guide to Interactive Prototyping', url: 'https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma' },
      { title: 'Interaction Design Foundation — Prototyping Basics', url: 'https://www.interaction-design.org/literature/topics/prototyping' },
    ],
  },
  {
    name: 'Design Systems',
    category: 'Design',
    resources: [
      { title: 'Design Systems 101 — Nielsen Norman Group', url: 'https://www.nngroup.com/articles/design-systems-101/' },
      { title: 'Material Design 3 Foundations & Tokens', url: 'https://m3.material.io/foundations' },
    ],
  },
  {
    name: 'Brand Identity',
    category: 'Design',
    resources: [
      { title: 'Figma Resource Library — Brand Design Guide', url: 'https://www.figma.com/resource-library/what-is-brand-design/' },
      { title: 'OpenBrand — Visual Identity Principles', url: 'https://edu.gcfglobal.org/en/beginning-graphic-design/branding-and-identity/1/' },
    ],
  },
  {
    name: 'User Research',
    category: 'Design',
    resources: [
      { title: 'Maze — UX Research Field Guide', url: 'https://maze.co/guides/ux-research/' },
      { title: 'Nielsen Norman Group — User Interviews 101', url: 'https://www.nngroup.com/articles/user-interviews/' },
    ],
  },

  // Data (10)
  {
    name: 'Excel',
    category: 'Data',
    resources: [
      { title: 'Microsoft Excel Video Training & PivotTables', url: 'https://support.microsoft.com/en-us/excel' },
      { title: 'GCFGlobal — Excel Formulas & Functions', url: 'https://edu.gcfglobal.org/en/excelformulas/' },
    ],
  },
  {
    name: 'SQL',
    category: 'Data',
    resources: [
      { title: 'SQLBolt — Interactive SQL Lessons', url: 'https://sqlbolt.com/' },
      { title: 'Select Star SQL — Interactive Book', url: 'https://selectstarsql.com/' },
      { title: 'Mode SQL Tutorial for Data Analysis', url: 'https://mode.com/sql-tutorial' },
    ],
  },
  {
    name: 'PostgreSQL',
    category: 'Data',
    resources: [
      { title: 'PostgreSQL Exercises (pgexercises.com)', url: 'https://pgexercises.com/' },
      { title: 'PostgreSQL Official Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
    ],
  },
  {
    name: 'Python',
    category: 'Data',
    resources: [
      { title: 'Official Python Tutorial (docs.python.org)', url: 'https://docs.python.org/3/tutorial/' },
      { title: 'Kaggle Learn — Intro to Python', url: 'https://www.kaggle.com/learn/python' },
    ],
  },
  {
    name: 'Pandas',
    category: 'Data',
    resources: [
      { title: 'Kaggle Learn — Pandas Micro-Course', url: 'https://www.kaggle.com/learn/pandas' },
      { title: 'Pandas Official 10 Minutes to Pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html' },
    ],
  },
  {
    name: 'Data Analysis',
    category: 'Data',
    resources: [
      { title: 'freeCodeCamp — Data Analysis with Python', url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/' },
      { title: 'Kaggle Learn — Data Cleaning', url: 'https://www.kaggle.com/learn/data-cleaning' },
    ],
  },
  {
    name: 'Power BI',
    category: 'Data',
    resources: [
      { title: 'Microsoft Learn — Get Started with Power BI', url: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi' },
      { title: 'SQLBI — Introduction to DAX', url: 'https://www.sqlbi.com/guides/dax/' },
    ],
  },
  {
    name: 'Tableau',
    category: 'Data',
    resources: [
      { title: 'Tableau Public Free Training Videos', url: 'https://public.tableau.com/app/learn/how-to-videos' },
      { title: 'Storytelling with Data — Chart Guide', url: 'https://www.storytellingwithdata.com/chart-guide' },
    ],
  },
  {
    name: 'Machine Learning',
    category: 'Data',
    resources: [
      { title: 'Kaggle Learn — Intro to Machine Learning', url: 'https://www.kaggle.com/learn/intro-to-machine-learning' },
      { title: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' },
    ],
  },
  {
    name: 'Data Storytelling',
    category: 'Data',
    resources: [
      { title: 'Data Visualization Catalogue', url: 'https://datavizcatalogue.com/' },
      { title: 'Fundamentals of Data Visualization (Claus O. Wilke)', url: 'https://clauswilke.com/dataviz/' },
    ],
  },

  // Business/Office (8)
  {
    name: 'Digital Marketing',
    category: 'Business/Office',
    resources: [
      { title: 'HubSpot Academy — Digital Marketing Course', url: 'https://academy.hubspot.com/courses/digital-marketing' },
      { title: 'Google Skillshop — Fundamentals of Digital Marketing', url: 'https://skillshop.withgoogle.com/' },
    ],
  },
  {
    name: 'SEO & Content Strategy',
    category: 'Business/Office',
    resources: [
      { title: 'Google Search Central — SEO Starter Guide', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' },
      { title: 'Ahrefs — Beginner Guide to SEO', url: 'https://ahrefs.com/seo' },
    ],
  },
  {
    name: 'Social Media Management',
    category: 'Business/Office',
    resources: [
      { title: 'HubSpot Academy — Social Media Marketing', url: 'https://academy.hubspot.com/courses/social-media' },
      { title: 'Buffer Library — Social Media Strategy Guide', url: 'https://buffer.com/library/social-media-marketing-strategy/' },
    ],
  },
  {
    name: 'Project Management',
    category: 'Business/Office',
    resources: [
      { title: 'Atlassian Project Management Guide', url: 'https://www.atlassian.com/work-management/project-management' },
      { title: 'PMI Kickoff — Free 45-Minute Project Management Course', url: 'https://www.pmi.org/kickoff' },
    ],
  },
  {
    name: 'Agile & Scrum',
    category: 'Business/Office',
    resources: [
      { title: 'Official Scrum Guide (scrumguides.org)', url: 'https://scrumguides.org/scrum-guide.html' },
      { title: 'Atlassian Agile Coach', url: 'https://www.atlassian.com/agile' },
    ],
  },
  {
    name: 'Technical Writing',
    category: 'Business/Office',
    resources: [
      { title: 'Google Technical Writing Courses for Engineers', url: 'https://developers.google.com/tech-writing' },
      { title: 'Write the Docs — Documentation Guide', url: 'https://www.writethedocs.org/guide/' },
    ],
  },
  {
    name: 'Financial Modeling',
    category: 'Business/Office',
    resources: [
      { title: 'Corporate Finance Institute — Free Financial Modeling Intro', url: 'https://corporatefinanceinstitute.com/resources/financial-modeling/' },
      { title: 'Khan Academy — Finance & Capital Markets', url: 'https://www.khanacademy.org/economics-finance-domain/core-finance' },
    ],
  },
  {
    name: 'Product Management',
    category: 'Business/Office',
    resources: [
      { title: 'Atlassian Product Management Guide', url: 'https://www.atlassian.com/agile/product-management' },
      { title: 'Mind the Product — Product Management Fundamentals', url: 'https://www.mindtheproduct.com/what-exactly-is-a-product-manager/' },
    ],
  },
];

// [skillName, requiresSkillName] => requiresSkillName MUST come before skillName
export const SEED_PREREQUISITES: Array<[string, string]> = [
  ['JavaScript', 'HTML'],
  ['JavaScript', 'CSS'],
  ['Tailwind CSS', 'CSS'],
  ['TypeScript', 'JavaScript'],
  ['React', 'JavaScript'],
  ['Next.js', 'React'],
  ['Node.js', 'JavaScript'],
  ['Express', 'Node.js'],
  ['REST APIs', 'Express'],
  ['GraphQL', 'REST APIs'],
  ['Testing & QA', 'JavaScript'],
  ['PostgreSQL', 'SQL'],
  ['Pandas', 'Python'],
  ['Data Analysis', 'Python'],
  ['Data Analysis', 'Excel'],
  ['Power BI', 'Data Analysis'],
  ['Tableau', 'Data Analysis'],
  ['Machine Learning', 'Pandas'],
  ['Data Storytelling', 'Data Analysis'],
  ['UI/UX Design', 'Figma'],
  ['UI/UX Design', 'Graphic Design'],
  ['Prototyping', 'Wireframing'],
  ['Design Systems', 'UI/UX Design'],
  ['SEO & Content Strategy', 'Digital Marketing'],
  ['Social Media Management', 'Digital Marketing'],
  ['Agile & Scrum', 'Project Management'],
  ['Product Management', 'Agile & Scrum'],
  ['Financial Modeling', 'Excel'],
];

export const SEED_CAREER_PATHS = [
  {
    name: 'Frontend Developer',
    description:
      'Build accessible, fast, mobile-first web interfaces for African startups and global remote teams.',
    skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Git & GitHub'],
  },
  {
    name: 'Backend Developer',
    description:
      'Architect reliable APIs, payment integrations, and relational databases powering digital services.',
    skills: ['JavaScript', 'TypeScript', 'Node.js', 'Express', 'REST APIs', 'SQL', 'PostgreSQL', 'Docker', 'Testing & QA'],
  },
  {
    name: 'Full-Stack Developer',
    description:
      'Deliver end-to-end web products from PostgreSQL schemas and Express APIs to polished React UIs.',
    skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express', 'PostgreSQL', 'Git & GitHub'],
  },
  {
    name: 'Data Analyst',
    description:
      'Turn raw operational, fintech, and agricultural datasets into actionable business decisions and dashboards.',
    skills: ['Excel', 'SQL', 'PostgreSQL', 'Python', 'Pandas', 'Data Analysis', 'Power BI', 'Data Storytelling'],
  },
  {
    name: 'UI/UX Designer',
    description:
      'Research user needs and craft intuitive, low-friction digital experiences and reusable design systems.',
    skills: ['Graphic Design', 'Figma', 'Wireframing', 'Prototyping', 'User Research', 'UI/UX Design', 'Design Systems'],
  },
  {
    name: 'Digital Marketer',
    description:
      'Grow product adoption across African and global markets through SEO, content, brand storytelling, and analytics.',
    skills: ['Digital Marketing', 'SEO & Content Strategy', 'Social Media Management', 'Brand Identity', 'Data Storytelling', 'Technical Writing'],
  },
];

export interface SeedUser {
  handle: string;
  email: string;
  bio: string;
  experience_level: 'beginner' | 'intermediate' | 'advanced';
  offered: string[];
  wanted: string[];
}

export const SEED_USERS: SeedUser[] = [
  {
    handle: 'amina_dev',
    email: 'amina@demo.skillswap.africa',
    bio: 'Frontend engineer in Nairobi building mobile-first fintech & civic web apps. Happy to mentor in React & Tailwind while leveling up my Node/Postgres backend skills.',
    experience_level: 'intermediate',
    offered: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Git & GitHub'],
    wanted: ['Node.js', 'Express', 'PostgreSQL', 'UI/UX Design', 'Next.js'],
  },
  {
    handle: 'kwame_backend',
    email: 'kwame@demo.skillswap.africa',
    bio: 'Backend & payments engineer in Accra working with Node.js, Express, and PostgreSQL. Looking to sharpen my React and Tailwind CSS skills for indie projects.',
    experience_level: 'advanced',
    offered: ['Node.js', 'Express', 'PostgreSQL', 'SQL', 'REST APIs', 'Docker', 'TypeScript'],
    wanted: ['React', 'Tailwind CSS', 'UI/UX Design'],
  },
  {
    handle: 'zawadi_ux',
    email: 'zawadi@demo.skillswap.africa',
    bio: 'Product & UI/UX designer in Nairobi focused on inclusive mobile interfaces. Excited to trade Figma & design systems mentorship for React and CSS.',
    experience_level: 'advanced',
    offered: ['Figma', 'UI/UX Design', 'Graphic Design', 'Wireframing', 'Prototyping', 'Design Systems'],
    wanted: ['HTML', 'CSS', 'React', 'Tailwind CSS'],
  },
  {
    handle: 'tunde_data',
    email: 'tunde@demo.skillswap.africa',
    bio: 'Data analyst at a Lagos logistics startup using SQL, PostgreSQL, and Python daily. Learning JavaScript and React to build interactive internal tools.',
    experience_level: 'intermediate',
    offered: ['Python', 'SQL', 'PostgreSQL', 'Data Analysis', 'Power BI', 'Excel', 'Pandas'],
    wanted: ['JavaScript', 'React', 'Git & GitHub'],
  },
  {
    handle: 'nia_design',
    email: 'nia@demo.skillswap.africa',
    bio: 'UX researcher & brand designer based in Kigali. Helping founders understand users first; eager to learn HTML, CSS, and JavaScript.',
    experience_level: 'intermediate',
    offered: ['UI/UX Design', 'Figma', 'User Research', 'Brand Identity', 'Graphic Design'],
    wanted: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    handle: 'kofi_fullstack',
    email: 'kofi@demo.skillswap.africa',
    bio: 'Full-stack engineer in Kumasi shipping Next.js and Express services. Happy to pair on Next.js & Node.js in exchange for Tailwind CSS and Figma polish.',
    experience_level: 'advanced',
    offered: ['Next.js', 'Node.js', 'Express', 'TypeScript', 'GraphQL', 'JavaScript'],
    wanted: ['Tailwind CSS', 'Figma', 'Testing & QA'],
  },
  {
    handle: 'chidi_pm',
    email: 'chidi@demo.skillswap.africa',
    bio: 'Agile product manager in Abuja transitioning edtech teams from chaos to clear sprints. Looking to learn SQL, Data Analysis, and React fundamentals.',
    experience_level: 'intermediate',
    offered: ['Product Management', 'Agile & Scrum', 'Project Management', 'Technical Writing'],
    wanted: ['SQL', 'Data Analysis', 'React'],
  },
  {
    handle: 'fatima_growth',
    email: 'fatima@demo.skillswap.africa',
    bio: 'Digital marketer & SEO strategist in Mombasa helping SMEs grow organically. Wanting to learn HTML, CSS, and Data Analysis for campaign tracking.',
    experience_level: 'intermediate',
    offered: ['Digital Marketing', 'SEO & Content Strategy', 'Social Media Management', 'Technical Writing'],
    wanted: ['HTML', 'CSS', 'Graphic Design', 'Data Analysis'],
  },
  {
    handle: 'lerato_bi',
    email: 'lerato@demo.skillswap.africa',
    bio: 'Business intelligence & financial modeling analyst in Johannesburg. Happy to teach Excel, Power BI, and Tableau while learning Python and PostgreSQL.',
    experience_level: 'advanced',
    offered: ['Excel', 'Financial Modeling', 'Tableau', 'Power BI', 'Data Storytelling'],
    wanted: ['Python', 'SQL', 'PostgreSQL'],
  },
  {
    handle: 'baraka_jr',
    email: 'baraka@demo.skillswap.africa',
    bio: 'Computer science student in Dar es Salaam passionate about open-source documentation. Offering HTML, CSS, and Technical Writing while learning JS & React.',
    experience_level: 'beginner',
    offered: ['HTML', 'CSS', 'Technical Writing'],
    wanted: ['JavaScript', 'React', 'Git & GitHub', 'Node.js'],
  },
];

export const SEED_CHALLENGES = [
  {
    userHandle: 'amina_dev',
    skillName: 'React',
    title: 'Preventing sluggish re-renders on low-end Android browsers',
    problem:
      'Users in rural Kenya testing our savings tracker on budget Android phones experienced 400ms input lag whenever typing into a search filter over 600 items.',
    solution:
      'Separated the raw input state from the filtered query using debounced state updates, memoized the filtered list with useMemo, and replaced heavy inline SVG icons in every row with lightweight CSS badges.',
  },
  {
    userHandle: 'amina_dev',
    skillName: 'Tailwind CSS',
    title: 'Keeping touch targets accessible on compact 360px mobile screens',
    problem:
      'Action buttons and skill filter chips looked fine on a laptop monitor but caused frequent mis-taps on 360px mobile viewports.',
    solution:
      'Standardized minimum 44x44px touch targets (min-h-[44px] px-3.5), switched dense horizontal button rows to flex-wrap with gap-2, and added clear focus-visible rings.',
  },
  {
    userHandle: 'kwame_backend',
    skillName: 'PostgreSQL',
    title: 'Fixing serverless connection exhaustion under traffic bursts',
    problem:
      'Deploying our Express API to serverless functions opened a fresh PostgreSQL connection pool per cold start and quickly hit the max_connections ceiling.',
    solution:
      'Switched DATABASE_URL to the transaction connection pooler on port 6543, capped pg Pool max at 5 with a 10s idleTimeoutMillis, and reused a module-scoped singleton pool across warm invocations.',
  },
  {
    userHandle: 'kwame_backend',
    skillName: 'Express',
    title: 'Eliminating race conditions in duplicate swap/payment submissions',
    problem:
      'Double-clicks on slow 3G connections sent two identical POST requests within 80ms, bypassing a naive SELECT-then-INSERT check.',
    solution:
      'Wrapped the check and insert inside a database transaction and added PostgreSQL UNIQUE constraints plus a 23505 conflict error mapper returning clean 409 responses.',
  },
  {
    userHandle: 'zawadi_ux',
    skillName: 'UI/UX Design',
    title: 'Redesigning a 9-field onboarding form with 62% drop-off',
    problem:
      'First-time learners abandoned onboarding halfway through because asking for bio, experience, offered skills, and wanted skills on one tall screen felt overwhelming.',
    solution:
      'Split onboarding into a 3-step progressive stepper with clear progress indicators, searchable skill chips, and motivating micro-copy—boosting completion in usability tests from 38% to 89%.',
  },
  {
    userHandle: 'tunde_data',
    skillName: 'Pandas',
    title: 'Cleaning inconsistent mobile-money CSV timestamps across timezones',
    problem:
      'Exported transaction logs mixed DD/MM/YYYY and MM/DD/YYYY strings with missing EAT/WAT timezone offsets, skewing daily cohort retention charts.',
    solution:
      'Built an explicit ingestion validator using pd.to_datetime with format_mixed=False per provider source, normalized everything to UTC on load, and added row-count assertions before dashboard refresh.',
  },
  {
    userHandle: 'kofi_fullstack',
    skillName: 'Next.js',
    title: 'Solving hydration mismatches caused by locale date formatting',
    problem:
      'Server-rendered timestamps formatted in UTC clashed with the browser locale in Accra/Nairobi, triggering React hydration warnings.',
    solution:
      'Passed ISO-8601 strings in props and formatted relative dates inside a client-safe hook after mount with a deterministic server fallback.',
  },
  {
    userHandle: 'lerato_bi',
    skillName: 'Power BI',
    title: 'Cutting Power BI report load times from 18 seconds to 2 seconds',
    problem:
      'Calculated columns over 1.2M invoice rows bloated model memory and made regional filter slicers freeze during executive reviews.',
    solution:
      'Pushed row-level transformations upstream into SQL views, converted wide tables into a clean star schema, and rewrote heavy calculated columns as explicit DAX measures.',
  },
];

export interface SeedOpportunity {
  title: string;
  company: string;
  description: string;
  url: string;
  type: 'job' | 'internship' | 'gig' | 'scholarship' | 'hackathon';
  location: string;
  source: 'seeded' | 'user';
  postedByHandle?: string;
  skills: string[];
}

export const SEED_OPPORTUNITIES: SeedOpportunity[] = [
  {
    title: 'Junior Frontend Engineer (React & Tailwind)',
    company: 'M-KOPA',
    description:
      'Build responsive customer and agent web portals powering inclusive digital asset financing across Kenya, Uganda, Nigeria, and Ghana.',
    url: 'https://m-kopa.com/careers/',
    type: 'job',
    location: 'Nairobi, Kenya (Hybrid)',
    source: 'seeded',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Git & GitHub'],
  },
  {
    title: 'Full-Stack Software Engineer (Node.js & React)',
    company: 'Paystack',
    description:
      'Design merchant dashboard features and reliable backend APIs helping African businesses accept online and offline payments.',
    url: 'https://paystack.com/careers',
    type: 'job',
    location: 'Lagos, Nigeria / Remote Africa',
    source: 'seeded',
    skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'PostgreSQL'],
  },
  {
    title: 'Backend API Engineer (Node.js / PostgreSQL)',
    company: 'Flutterwave',
    description:
      'Build high-throughput settlement APIs, webhook services, and PostgreSQL data pipelines for cross-border payments.',
    url: 'https://flutterwave.com/us/careers',
    type: 'job',
    location: 'Nairobi / Lagos (Remote)',
    source: 'seeded',
    skills: ['Node.js', 'Express', 'REST APIs', 'SQL', 'PostgreSQL', 'Docker'],
  },
  {
    title: 'Software Engineering Graduate Internship',
    company: 'Safaricom PLC',
    description:
      'Six-month paid engineering rotation working alongside digital channels and M-Pesa web ecosystem squads in Nairobi.',
    url: 'https://www.safaricom.co.ke/careers',
    type: 'internship',
    location: 'Nairobi, Kenya',
    source: 'seeded',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git & GitHub'],
  },
  {
    title: 'Product Designer (UI/UX & Design Systems)',
    company: 'Andela',
    description:
      'Craft intuitive talent matching workflows, conduct user interviews, and maintain shared Figma component libraries.',
    url: 'https://www.andela.com/careers',
    type: 'job',
    location: 'Remote (Africa)',
    source: 'seeded',
    skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'Design Systems', 'User Research'],
  },
  {
    title: 'Data Analyst — Financial Inclusion Insights',
    company: 'Mercy Corps AgriFin',
    description:
      'Analyze smallholder farmer adoption metrics, build Power BI dashboards, and author clear impact reports.',
    url: 'https://www.mercycorpsagrifin.org/',
    type: 'job',
    location: 'Nairobi, Kenya (Hybrid)',
    source: 'seeded',
    skills: ['SQL', 'Python', 'Excel', 'Data Analysis', 'Power BI', 'Data Storytelling'],
  },
  {
    title: 'Africa Developer Ecosystem Hackathon',
    company: "Africa's Talking",
    description:
      '48-hour pan-African build sprint solving community commerce and agritech problems using SMS, USSD, voice, and web APIs.',
    url: 'https://africastalking.com/',
    type: 'hackathon',
    location: 'Nairobi, Lagos, Kampala & Online',
    source: 'seeded',
    skills: ['JavaScript', 'Node.js', 'Express', 'REST APIs', 'React'],
  },
  {
    title: 'Outreachy Open-Source Paid Remote Internship',
    company: 'Outreachy',
    description:
      'Paid 3-month remote open-source internship ($7,000 stipend) supporting underrepresented contributors in tech across Africa and globally.',
    url: 'https://www.outreachy.org/',
    type: 'internship',
    location: 'Remote (Global / Africa)',
    source: 'seeded',
    skills: ['JavaScript', 'Python', 'Git & GitHub', 'Technical Writing'],
  },
  {
    title: 'ALX Data Science & Analytics Scholarship',
    company: 'ALX Africa',
    description:
      'Sponsored career accelerator equipping African youth with practical SQL, Python, data storytelling, and workplace readiness.',
    url: 'https://www.alxafrica.com/',
    type: 'scholarship',
    location: 'Nairobi, Kigali, Accra, Lagos & Online',
    source: 'seeded',
    skills: ['Excel', 'SQL', 'Python', 'Data Analysis', 'Data Storytelling'],
  },
  {
    title: 'Contract UI/UX Redesign for Agri-Marketplace',
    company: 'Twiga Ecosystem Partner',
    description:
      '6-week paid gig auditing mobile ordering flows, producing interactive Figma prototypes, and testing with retail vendors.',
    url: 'https://twiga.com/',
    type: 'gig',
    location: 'Nairobi, Kenya / Remote',
    source: 'user',
    postedByHandle: 'zawadi_ux',
    skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'User Research'],
  },
  {
    title: 'Frontend Next.js Landing & Docs Revamp (Contract Gig)',
    company: 'Savannah Civic Tech Lab',
    description:
      '4-week remote contract building an accessible bilingual documentation portal and landing site using React, Next.js, and Tailwind CSS.',
    url: 'https://ihub.co.ke/',
    type: 'gig',
    location: 'Remote (East Africa)',
    source: 'user',
    postedByHandle: 'kwame_backend',
    skills: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript', 'Technical Writing'],
  },
  {
    title: 'Junior Business Intelligence Analyst',
    company: 'Cellulant',
    description:
      'Support merchant analytics across 18 African countries with PostgreSQL queries, Excel financial models, and Tableau dashboards.',
    url: 'https://www.cellulant.io/careers/',
    type: 'job',
    location: 'Nairobi, Kenya / Lagos, Nigeria',
    source: 'seeded',
    skills: ['Excel', 'SQL', 'PostgreSQL', 'Tableau', 'Financial Modeling'],
  },
  {
    title: 'Digital Growth & SEO Specialist',
    company: 'Wasoko',
    description:
      'Lead organic acquisition, content strategy, and campaign analytics for B2B retail e-commerce across East Africa.',
    url: 'https://www.wasoko.com/',
    type: 'job',
    location: 'Nairobi, Kenya / Zanzibar',
    source: 'seeded',
    skills: ['Digital Marketing', 'SEO & Content Strategy', 'Social Media Management', 'Data Storytelling'],
  },
  {
    title: 'Associate Product Manager Intern',
    company: 'Moniepoint',
    description:
      'Work with engineering and UX squads to write crisp product specs, run Agile ceremonies, and analyze feature adoption.',
    url: 'https://moniepoint.com/careers',
    type: 'internship',
    location: 'Lagos, Nigeria / Remote',
    source: 'seeded',
    skills: ['Product Management', 'Agile & Scrum', 'Project Management', 'SQL'],
  },
  {
    title: 'Google Generation Scholarship (Computer Science)',
    company: 'Google Africa',
    description:
      'Academic scholarship and mentorship program supporting aspiring computer scientists and software engineers.',
    url: 'https://buildyourfuture.withgoogle.com/scholarships',
    type: 'scholarship',
    location: 'EMEA & Africa',
    source: 'seeded',
    skills: ['Python', 'JavaScript', 'Git & GitHub'],
  },
  {
    title: 'Pan-African Climate & FinTech AI Hackathon',
    company: 'Deep Learning Indaba',
    description:
      'Build practical machine learning and data visualization prototypes addressing African climate resilience and credit access.',
    url: 'https://deeplearningindaba.com/',
    type: 'hackathon',
    location: 'Kigali, Rwanda & Online',
    source: 'seeded',
    skills: ['Python', 'Pandas', 'Data Analysis', 'Machine Learning'],
  },
  {
    title: 'QA & Automated Testing Engineer',
    company: 'Chipper Cash',
    description:
      'Strengthen API and web release confidence with Jest/Supertest integration suites and CI pipelines.',
    url: 'https://chippercash.com/careers',
    type: 'job',
    location: 'Remote (Africa)',
    source: 'seeded',
    skills: ['JavaScript', 'TypeScript', 'Testing & QA', 'REST APIs', 'Git & GitHub'],
  },
  {
    title: 'Technical Documentation Writer (Freelance Gig)',
    company: 'Open Source Africa Community',
    description:
      'Paid documentation sprint creating developer quickstarts and REST API tutorials for African developer tools.',
    url: 'https://oscafrica.org/',
    type: 'gig',
    location: 'Remote (Africa)',
    source: 'seeded',
    skills: ['Technical Writing', 'HTML', 'REST APIs', 'Git & GitHub'],
  },
  {
    title: 'Junior UI Graphic & Brand Designer Intern',
    company: 'CcHUB (Co-Creation Hub)',
    description:
      'Design startup incubation brand kits, social campaign visuals, and clean Figma wireframes across Nairobi and Lagos hubs.',
    url: 'https://cchub.africa/',
    type: 'internship',
    location: 'Nairobi / Lagos / Kigali',
    source: 'seeded',
    skills: ['Graphic Design', 'Brand Identity', 'Figma', 'Social Media Management'],
  },
  {
    title: 'GraphQL & Full-Stack TypeScript Engineer',
    company: 'Yoco',
    description:
      'Build fast merchant web tools using React, TypeScript, GraphQL, and Dockerized Node.js microservices.',
    url: 'https://www.yoco.com/za/careers/',
    type: 'job',
    location: 'Johannesburg / Cape Town / Remote',
    source: 'seeded',
    skills: ['TypeScript', 'React', 'Node.js', 'GraphQL', 'Docker'],
  },
];
