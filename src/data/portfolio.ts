export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  year: string;
  context: string;
  summary: string;
  stack: string[];
  ctaLabel: string;
  ctaHref: string;
  visualType: "veyra" | "healthcare" | "kolam";
  telemetryLabel: string;
}

export interface CapabilityRow {
  index: string;
  title: string;
  subtitle: string;
  skills: string[];
  description: string;
  turbulenceSeed: number;
}

export const PORTFOLIO_DATA = {
  identity: {
    name: "ANANDARRAMAN",
    fullName: "Anandarraman V M",
    headerRole: "ANANDARRAMAN / AI & FULL-STACK DEVELOPER",
    heroIndex: "01 / INTRO",
    heroSubtitle:
      "COMPUTER SCIENCE ENGINEER & AI DEVELOPER — BUILDING COMPUTER VISION, 3D RECONSTRUCTION & FULL-STACK SYSTEMS.",
  },
  about: {
    index: "/02",
    label: "/02 ABOUT",
    headline: "FROM RESEARCH TO REAL-TIME SYSTEMS.",
    bio: "Computer Science and Engineering student at Hindusthan College of Engineering and Technology focused on Artificial Intelligence, Machine Learning, Data Science, and Full-Stack Development. Experienced in building practical, technology-driven systems across national hackathons (Smart India Hackathon 2025 & 2026) and hands-on industry training.",
    meta: [
      { label: "BASE", value: "Puducherry / Coimbatore, India" },
      {
        label: "FOCUS AREAS",
        value: "Artificial Intelligence & ML · Data Science · Cloud Computing",
      },
      { label: "LANGUAGES", value: "Tamil (Native) · English (Fluent)" },
    ],
    featuredLabel: "FEATURED ENGINE (SIH 2025 — 2026)",
  },
  highlights: [
    { label: "Smart India Hackathon", value: "2025 & 2026" },
    {
      label: "AI in Data Science Internship",
      value: "Certificate of Appreciation",
    },
    { label: "B.E. Computer Science & Engineering", value: "8.00 / 10 CGPA" },
    { label: "Industry Certifications", value: "04 Verified" },
  ],
  projects: [
    {
      id: "veyra",
      index: "03.1",
      title: "VEYRA — AI Spatial Reconstruction Engine",
      shortTitle: "VEYRA 3D",
      year: "SIH 2026",
      context: "SMART INDIA HACKATHON · SPATIAL AI",
      summary:
        "AI-powered spatial reconstruction system transforming raw video footage into dense 3D point clouds and reconstructed 3D models.",
      stack: [
        "Python",
        "PyTorch",
        "OpenCV",
        "YOLO",
        "Depth Estimation",
        "3D Reconstruction",
        "Computer Vision",
      ],
      ctaLabel: "VIEW ON GITHUB ↗",
      ctaHref: "https://github.com/anand590",
      visualType: "veyra",
      telemetryLabel: "DENSE VOXEL CLOUD · 64,000 PTS · DEPTH LOCK",
    },
    {
      id: "healthcare-ai",
      index: "03.2",
      title: "Healthcare AI",
      shortTitle: "HEALTHCARE AI",
      year: "2025 — 2026",
      context: "FULL-STACK TELEMEDICINE & TRIAGE",
      summary:
        "End-to-end AI healthcare platform integrating live hospital discovery, ambulance routing, medicine scanning, appointment booking, and telemedicine.",
      stack: [
        "Next.js",
        "React.js",
        "TypeScript",
        "Node.js",
        "Tailwind CSS",
        "REST API",
        "OpenStreetMap",
        "FHIR",
      ],
      ctaLabel: "VIEW PROJECT ↗",
      ctaHref: "https://github.com/anand590",
      visualType: "healthcare",
      telemetryLabel: "OSM ROUTING MATRIX · FHIR R4 STREAM · LIVE TRIAGE",
    },
    {
      id: "kolam-ai",
      index: "03.3",
      title: "Kolam Pattern Identification & Generation",
      shortTitle: "KOLAM CV",
      year: "SIH 2025",
      context: "SMART INDIA HACKATHON · GENERATIVE CV",
      summary:
        "Computer vision and generative system engineered to recognize, classify, and procedurally generate traditional Kolam geometric patterns.",
      stack: ["Python", "Flask", "OpenCV", "HTML", "CSS", "JavaScript"],
      ctaLabel: "VIEW PROJECT ↗",
      ctaHref: "https://github.com/anand590",
      visualType: "kolam",
      telemetryLabel: "PULLI LATTICE 7×7 · SYMMETRY CLASSIFICATION",
    },
  ] satisfies ProjectItem[],
  capabilities: {
    index: "/04",
    label: "/04 CAPABILITIES",
    headline: "Every layer from neural models to production interfaces.",
    rows: [
      {
        index: "01",
        title: "AI, ML & Computer Vision",
        subtitle: "NEURAL PERCEPTION & 3D SPATIAL PIPELINES",
        skills: [
          "PyTorch",
          "OpenCV",
          "YOLO",
          "Machine Learning",
          "Deep Learning",
          "Depth Estimation",
          "3D Reconstruction",
        ],
        description:
          "Designing real-time vision inference pipelines from monocular depth estimation and object detection to dense spatial point-cloud reconstruction.",
        turbulenceSeed: 1.4,
      },
      {
        index: "02",
        title: "Full-Stack Web & APIs",
        subtitle: "PRODUCTION INTERFACES & INTEROPERABLE SERVICES",
        skills: [
          "Next.js",
          "React.js",
          "TypeScript",
          "Node.js",
          "Flask",
          "Tailwind CSS",
          "REST API",
          "OpenStreetMap",
          "FHIR",
        ],
        description:
          "Engineering high-contrast, resilient web systems integrating geospatial routing, clinical FHIR data standards, and responsive microservice APIs.",
        turbulenceSeed: 2.3,
      },
      {
        index: "03",
        title: "Core Languages",
        subtitle: "SYSTEMS, ALGORITHMIC & WEB FOUNDATIONS",
        skills: [
          "Python",
          "Java",
          "C Programming",
          "TypeScript",
          "JavaScript",
          "SQL",
          "HTML & CSS",
        ],
        description:
          "Fluency across low-level memory discipline, strongly typed application architecture, and rapid scientific computing workflows.",
        turbulenceSeed: 3.1,
      },
      {
        index: "04",
        title: "Data, Databases & CS",
        subtitle: "ANALYTICAL MODELING & CLOUD INFRASTRUCTURE",
        skills: [
          "MySQL & SQL",
          "Data Structures & Algorithms",
          "Data Science",
          "Cloud Computing",
        ],
        description:
          "Applying structured query optimization, algorithmic efficiency, and scalable cloud deployment practices to data-intensive systems.",
        turbulenceSeed: 4.2,
      },
    ] satisfies CapabilityRow[],
  },
  credentials: {
    index: "/05",
    label: "/05 CREDENTIALS",
    experience: [
      {
        organization: "MC Technologies & Solutions",
        role: "AI in Data Science Intern",
        period: "May — June 2026",
        summary:
          "Completed an intensive one-month internship focused on Artificial Intelligence and Data Science; executed hands-on project-based tasks, technical training, and analytical problem-solving; awarded a Certificate of Appreciation.",
      },
    ],
    education: [
      {
        institution: "Hindusthan College of Engineering and Technology",
        location: "Coimbatore, Tamil Nadu",
        degree: "B.E. Computer Science and Engineering",
        metric: "CGPA: 8.00 / 10 (Up to Semester IV)",
        period: "2024 — 2028",
      },
      {
        institution: "St. Patrick Matric Higher Secondary School",
        location: "Puducherry",
        degree: "Higher Secondary Certificate (HSC)",
        metric: "Score: 68%",
        period: "2022 — 2024",
      },
      {
        institution: "St. Patrick Matric Higher Secondary School",
        location: "Puducherry",
        degree: "Secondary School Leaving Certificate (SSLC)",
        metric: "Score: 71%",
        period: "2020 — 2022",
      },
    ],
    certifications: [
      {
        title: "Python for Data Science & Machine Learning",
        issuer: "CIQ",
      },
      {
        title: "Cyber Forensic Investigation",
        issuer: "SIFS",
      },
      {
        title: "Programming in Java",
        issuer: "NPTEL",
      },
      {
        title: "Introduction to Industry 4.0 and Industrial Internet of Things",
        issuer: "NPTEL (2026)",
      },
    ],
  },
  contact: {
    index: "/06",
    label: "/06 CONTACT",
    prompt: "Got an AI or full-stack project in mind? Let's build it together.",
    items: [
      {
        prefix: "E:",
        label: "EMAIL",
        value: "anandarraman1999@gmail.com",
        href: "mailto:anandarraman1999@gmail.com",
        copyable: true,
      },
      {
        prefix: "P:",
        label: "PHONE",
        value: "+91 7904094295",
        href: "tel:+917904094295",
        copyable: true,
      },
      {
        prefix: "L:",
        label: "LOCATION",
        value: "Puducherry, India",
        href: null,
        copyable: true,
      },
    ],
    anchors: [
      { label: "Intro", target: "#intro" },
      { label: "About", target: "#about" },
      { label: "Projects", target: "#projects" },
      { label: "Capabilities", target: "#capabilities" },
      { label: "Credentials", target: "#credentials" },
    ],
    socials: [
      { label: "GitHub", sub: "github.com/anand590", href: "https://github.com/anand590" },
      {
        label: "LinkedIn",
        sub: "linkedin.com/in/anandarraman-v-m-82aa0b2b0",
        href: "https://www.linkedin.com/in/anandarraman-v-m-82aa0b2b0",
      },
    ],
    copyright: "© Anandarraman V M 2026",
  },
} as const;
