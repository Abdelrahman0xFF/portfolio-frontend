export interface NavItem {
  id: string;
  label: string;
  sublabel: string;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface TraitItem {
  id: string;
  label: string;
  value: string;
}

export type SkillCategory = "all" | "frontend" | "backend" | "tools";

export interface SkillMeta {
  name: string;
  category: Exclude<SkillCategory, "all">;
  color: string;
  role: string;
  summary: string;
}

export interface ExperienceChapter {
  code: string;
  chapter: string;
  title: string;
  company: string;
  period: string;
  description: string;
  achievements: string[];
  status: "CURRENT QUEST" | "COMPLETED";
}

export interface ProjectItem {
  id: number;
  name: string;
  codename: string;
  objective: string;
  tech: string[];
  difficulty: number;
  status: string;
  xp: number;
  accent: string;
  github?: string;
  live?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "about", label: "Character", sublabel: "About Me" },
  { id: "skills", label: "Arsenal", sublabel: "Skills" },
  { id: "experience", label: "Map", sublabel: "Experience" },
  { id: "projects", label: "Missions", sublabel: "Projects" },
  { id: "contact", label: "Safe House", sublabel: "Contact" },
];

export const HERO_STATS: StatItem[] = [
  { label: "LVL", value: "5+" },
  { label: "XP", value: "∞" },
  { label: "MISSIONS", value: "20+" },
];

export const MARQUEE_BAND_ITEMS = [
  "FULL-STACK",
  "REACT",
  "ANGULAR",
  "TYPESCRIPT",
  "NODE.JS",
  "EXPRESS",
  "MONGODB",
  "SQL SERVER",
  "DOCKER",
  "CLEAN CODE",
];

export const ABOUT_TRAITS: TraitItem[] = [
  {
    id: "clean-code",
    label: "Clean Code",
    value: "Passionate about writing maintainable, scalable code",
  },
  {
    id: "gamer",
    label: "Gamer",
    value: "Loves open-world games like GTA and Red Dead Redemption",
  },
  {
    id: "fuel",
    label: "Fuel",
    value: "Coffee-powered development sessions",
  },
  {
    id: "learner",
    label: "Fast Learner",
    value: "Always exploring new technologies",
  },
];

export const SKILL_CATEGORIES: { id: SkillCategory; name: string }[] = [
  { id: "all", name: "All Arsenal" },
  { id: "frontend", name: "Frontend" },
  { id: "backend", name: "Backend" },
  { id: "tools", name: "Tools & DevOps" },
];

// Exact 19 skills from d53c572 with Arsenal HUD metadata
export const TRACK_ONE_SKILLS: SkillMeta[] = [
  {
    name: "HTML5",
    category: "frontend",
    color: "#FF5722",
    role: "Semantic Markup",
    summary: "Accessible document structure, landmarks, and SEO-ready DOM foundations.",
  },
  {
    name: "CSS3",
    category: "frontend",
    color: "#1E90FF",
    role: "Layout & Motion",
    summary: "Modern Grid, Flexbox, custom properties, and GPU-composited animations.",
  },
  {
    name: "JavaScript",
    category: "frontend",
    color: "#FFD700",
    role: "Core Runtime",
    summary: "Asynchronous ES2024+ logic, DOM orchestration, and browser performance.",
  },
  {
    name: "TypeScript",
    category: "frontend",
    color: "#3B82F6",
    role: "Type Safety",
    summary: "Strict end-to-end static typing across UI modules and API contracts.",
  },
  {
    name: "React",
    category: "frontend",
    color: "#61DAFB",
    role: "UI Architecture",
    summary: "Reusable component systems, reactive state management, and Next.js SPAs.",
  },
  {
    name: "Angular",
    category: "frontend",
    color: "#DD0031",
    role: "Enterprise SPA",
    summary: "Modular TypeScript web applications with structured routing and RxJS.",
  },
  {
    name: "Tailwind CSS",
    category: "frontend",
    color: "#14B8A6",
    role: "Design System",
    summary: "Utility-first styling with design tokens, dark themes, and responsive grids.",
  },
  {
    name: "Figma",
    category: "tools",
    color: "#FF3B30",
    role: "UI Prototyping",
    summary: "Component specs, wireframes, and high-fidelity design handoffs.",
  },
  {
    name: "Vercel",
    category: "tools",
    color: "#FFFFFF",
    role: "Edge Hosting",
    summary: "Zero-config preview deployments, production builds, and web analytics.",
  },
];

export const TRACK_TWO_SKILLS: SkillMeta[] = [
  {
    name: "Node.js",
    category: "backend",
    color: "#39D353",
    role: "Server Runtime",
    summary: "Event-driven backend services, REST pipelines, and scalable API servers.",
  },
  {
    name: "Express",
    category: "backend",
    color: "#FFFFFF",
    role: "API Framework",
    summary: "Lightweight routing middleware, request validation, and error handling.",
  },
  {
    name: "MongoDB",
    category: "backend",
    color: "#47A248",
    role: "NoSQL Store",
    summary: "Document schemas, aggregation pipelines, and indexed query performance.",
  },
  {
    name: "SQL Server",
    category: "backend",
    color: "#CC292B",
    role: "Relational DB",
    summary: "Normalized schemas, joins, stored procedures, and transactional integrity.",
  },
  {
    name: "JWT",
    category: "backend",
    color: "#FF3D00",
    role: "Stateless Auth",
    summary: "Signed bearer token verification, session guards, and role access control.",
  },
  {
    name: "Git",
    category: "tools",
    color: "#E84D31",
    role: "Version Control",
    summary: "Clean commit histories, branching workflows, and conflict resolution.",
  },
  {
    name: "GitHub",
    category: "tools",
    color: "#FFFFFF",
    role: "Code Collaboration",
    summary: "Pull requests, issue tracking, and automated CI workflows.",
  },
  {
    name: "Linux",
    category: "tools",
    color: "#FCC624",
    role: "Systems & Shell",
    summary: "CLI tooling, process management, permissions, and server administration.",
  },
  {
    name: "Docker",
    category: "tools",
    color: "#2496ED",
    role: "Containerization",
    summary: "Reproducible multi-service containers for local dev and production parity.",
  },
  {
    name: "Postman",
    category: "tools",
    color: "#FF6C37",
    role: "API Testing",
    summary: "Endpoint collections, environment variables, and payload verification.",
  },
];

export const ARSENAL_SKILLS: SkillMeta[] = [
  ...TRACK_ONE_SKILLS.filter((skill) => skill.category === "frontend"),
  ...TRACK_TWO_SKILLS.filter((skill) => skill.category === "backend"),
  ...TRACK_TWO_SKILLS.filter((skill) => skill.category === "tools"),
  ...TRACK_ONE_SKILLS.filter((skill) => skill.category === "tools"),
];

export const EXPERIENCES: ExperienceChapter[] = [
  {
    code: "01",
    chapter: "Chapter 1",
    title: "Computer Engineering Student",
    company: "Faculty of Engineering, Helwan University",
    period: "2023 - 2028",
    description:
      "Pursuing a degree in Computer Engineering with a focus on software development and systems architecture. Engaging in various projects and internships to enhance practical skills.",
    achievements: ["Distinction Grade", "Mentor at FEHU-CPC"],
    status: "CURRENT QUEST",
  },
  {
    code: "02",
    chapter: "Chapter 2",
    title: "Freelance Web Developer",
    company: "Self-Employed",
    period: "2025 - Currently",
    description:
      "Providing web development services to clients, focusing on building responsive and user-friendly websites using modern technologies.",
    achievements: [
      "Client satisfaction",
      "Diverse project experience",
      "Time management",
    ],
    status: "CURRENT QUEST",
  },
  {
    code: "03",
    chapter: "Chapter 3",
    title: "MEAN Stack Developer",
    company: "National Technology Institute (NTI)",
    period: "JUL 2026",
    description:
      "Specializing in the MEAN stack (MongoDB, Express.js, Angular, Node.js) for full-stack web development. Gained experience in building scalable and maintainable web applications.",
    achievements: [
      "Angular development",
      "Freelancing experience",
      "Project deployment",
    ],
    status: "COMPLETED",
  },
  {
    code: "04",
    chapter: "Chapter 4",
    title: "React Frontend Developer",
    company: "Digital Egypt Pioneers Initiative (DEPI)",
    period: "JUN 2025 - DEC 2025",
    description:
      "Learned about React and frontend development through hands-on projects and mentorship. Contributed to building user interfaces for web applications.",
    achievements: [
      "Team collaboration",
      "UI/UX best practices",
      "Project deployment",
    ],
    status: "COMPLETED",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 1,
    name: "Nexus Academy",
    codename: "PROJECT: SCHOLAR",
    objective:
      "A modern Learning Management System (LMS) designed to deliver structured online courses, manage instructors and students, and track learning progress.",
    tech: ["React.js", "Tailwind CSS", "Express.js", "SQL Server"],
    difficulty: 5,
    status: "COMPLETED",
    xp: 5500,
    accent: "#d97706",
    github: "https://github.com/Abdelrahman0xFF/nexus-academy",
    live: "https://nexus-academy-ashy.vercel.app/",
  },
  {
    id: 2,
    name: "Maqhaa",
    codename: "OPERATION: CAFFEINE",
    objective:
      "Web and Windows application for a coffee shop, enabling customers to browse the menu, place orders, and make payments.",
    tech: [
      "React.js",
      "Express.js",
      "Supabase",
      "Electron.js",
      "sqlite3",
      "Tailwind CSS",
    ],
    difficulty: 5,
    status: "COMPLETED",
    xp: 5000,
    accent: "#b87643",
    github: "https://maqhaa.abdelrahmanashraf.dev/",
    live: "https://maqhaa.abdelrahmanashraf.dev/",
  },
  {
    id: 3,
    name: "Medicare",
    codename: "PROJECT: PULSE",
    objective:
      "A full-stack clinic appointment system enabling patients to book appointments seamlessly while providing admins with a robust dashboard to manage schedules, patients, and queue entries.",
    tech: ["Angular", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
    difficulty: 4,
    status: "COMPLETED",
    xp: 4500,
    accent: "#52b4a0",
    github: "https://github.com/Abdelrahman0xFF/clinic-appointment",
    live: "https://medicare-ashy-one.vercel.app",
  },
  {
    id: 4,
    name: "My Portfolio",
    codename: "OPERATION: SHOWCASE",
    objective:
      "Full-stack portfolio website to showcase skills, projects, and experience as a developer.",
    tech: ["Next.js", "MongoDB", "Tailwind CSS"],
    difficulty: 4,
    status: "COMPLETED",
    xp: 4500,
    accent: "#e17a57",
    live: "https://abdelrahmanashraf.dev",
  },
  {
    id: 5,
    name: "SpaceX",
    codename: "MISSION: ORBIT",
    objective:
      "A web application designed to manage and enhance workspace experiences for both users and administrators.",
    tech: ["React.js", "Xano API", "Bootstrap", "Vercel", "TypeScript"],
    difficulty: 4,
    status: "COMPLETED",
    xp: 3000,
    accent: "#7799db",
    github: "https://github.com/abdelrahman0xff/Workspace",
    live: "https://workspace-alpha-sage.vercel.app/",
  },
  {
    id: 6,
    name: "MovieGo",
    codename: "PROJECT: CINEMA",
    objective:
      "A React movie app using TMDB API. Browse popular movies, search, view details, and save your favorites. Deployed on Vercel.",
    tech: ["React.js", "Tailwind CSS", "TMDB API"],
    difficulty: 3,
    status: "COMPLETED",
    xp: 2500,
    accent: "#cf6580",
    github: "https://github.com/abdelrahman0xff/movie-go",
    live: "https://movie-go-flame.vercel.app/",
  },
  {
    id: 7,
    name: "FlavorFinds",
    codename: "OPERATION: GOURMET",
    objective:
      "Made modern, responsive web application for discovering, organizing, and sharing delicious recipes.",
    tech: ["HTML5", "CSS3", "Bootstrap"],
    difficulty: 2,
    status: "COMPLETED",
    xp: 1200,
    accent: "#97a85d",
    github: "https://github.com/abdelrahman0xff/FlavorFinds",
    live: "https://abdelrahman0xff.github.io/FlavorFinds/",
  },
  {
    id: 8,
    name: "Portfolio",
    codename: "PROJECT: GENESIS",
    objective:
      "A personal portfolio website to showcase my skills, projects, and experience as a developer.",
    tech: ["HTML5", "CSS3", "JavaScript"],
    difficulty: 1,
    status: "COMPLETED",
    xp: 1000,
    accent: "#a487df",
    github: "https://github.com/abdelrahman0xff/portfolio",
    live: "https://abdelrahman0xff.github.io/portfolio/",
  },
];

export const SOCIAL_LINKS = [
  { id: "github", label: "GitHub", href: "https://github.com/abdelrahman0xff" },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/abdelrahman-ashraf-fathey/",
  },
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/+201123593773" },
  {
    id: "email",
    label: "Email",
    href: "mailto:abdelrahmanashraf6000@gmail.com",
  },
  {
    id: "resume",
    label: "Resume",
    href: "https://drive.google.com/file/d/1qlFz9Cpf5D93c3yv2t0GjBQf9Ic6K0J1/view?usp=sharing",
  },
] as const;

