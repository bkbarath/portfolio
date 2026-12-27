import {
  GitHub,
  LeetCode,
  LinkedIn,
  PortfolioShot,
  VelaiGoShot,
} from "../../assets/images";
import type { SkillKey } from "./common.data";

/** Personal details shown across the site. Keep in sync with the resume. */
export const PROFILE = {
  name: "Barath Pandian K",
  shortName: "Barath Pandian",
  title: "Full-Stack Software Engineer",
  email: "barathpandian.k@gmail.com",
  location: "Madurai, Tamil Nadu, India",
  /** Rotated in the hero after "I'm a". */
  roles: [
    "Full-Stack Software Engineer",
    "Spring Boot Engineer",
    "React Developer",
    "Problem Solver",
  ],
  summary:
    "I build secure, multi-service systems with Java, Spring Boot, React and PostgreSQL — from clinical workflows to booking engines.",
  stats: [
    { value: 2, suffix: "+", label: "Years building" },
    { value: 14, suffix: "+", label: "Microservices secured" },
    { value: 25, suffix: "+", label: "REST APIs shipped" },
  ],
};

export type SocialLink = {
  label: string;
  handle: string;
  url: string;
  icon: string;
  /** Tailwind background class for the icon tile. */
  color: string;
};

export const SOCIALS: SocialLink[] = [
  {
    label: "GitHub",
    handle: "bkbarath",
    url: "https://github.com/bkbarath",
    icon: GitHub,
    color: "bg-git",
  },
  {
    label: "LinkedIn",
    handle: "barath-pandian-k",
    url: "https://www.linkedin.com/in/barath-pandian-k-03449027b",
    icon: LinkedIn,
    color: "bg-linkedin",
  },
  {
    label: "LeetCode",
    handle: "bpbarathk",
    url: "https://leetcode.com/u/bpbarathk/",
    icon: LeetCode,
    color: "bg-leetcode",
  },
];

export type ProjectCategory = "Personal" | "Work";

export type ProjectType = {
  title: string;
  tagline: string;
  category: ProjectCategory;
  /** Where / when, e.g. "KG Invicta · 2025". */
  context: string;
  highlights: string[];
  stack: SkillKey[];
  /** Extra tech without an icon, shown as text chips. */
  extraStack?: string[];
  featured?: boolean;
  url?: string;
  /** Source code link, shown as a separate "Code" link. */
  repo?: string;
  /** Screenshot shown in a browser frame instead of the glyph artwork. */
  image?: string;
  /** Gradient used for the card artwork. */
  accent: string;
  /** Big glyph shown in the card artwork. */
  glyph: string;
  /** TV-guide one-liner. */
  tvQuip?: string;
};

export const PROJECTS: ProjectType[] = [
  {
    title: "VelaiGo",
    tvQuip: "plumbers on demand, now in HD 🔧",
    tagline: "Home-services booking platform",
    category: "Personal",
    context: "2026 — now",
    highlights: [
      "Spring Boot API, Flutter customer & partner apps, React admin",
      "Slot booking, visit start codes, quotes, rescheduling, reviews",
      "Map-polygon service areas for partner matching",
    ],
    stack: [
      "react",
      "typescript",
      "java",
      "spring",
      "postgresql",
      "dart",
      "flutter",
      "redis",
      "firebase",
      "vercel",
      "upstash",
      "neon",
      "render",
    ],
    featured: true,
    url: "https://velaigo.vercel.app/",
    image: VelaiGoShot,
    accent: "from-[#fa982c] via-[#f95720] to-[#7a1f0b]",
    glyph: "🛠️",
  },
  {
    title: "AI Chatbot",
    tvQuip: "it talks back. politely 🤖",
    tagline: "Java chatbot on the Gemini API",
    category: "Personal",
    context: "Side project",
    highlights: ["Conversational assistant in Java", "Powered by Gemini"],
    stack: ["java"],
    extraStack: ["Gemini API"],
    accent: "from-[#ff6fb5] via-[#e0337f] to-[#5c0b32]",
    glyph: "🤖",
  },
  {
    title: "This Portfolio",
    tvQuip: "you're watching it. very meta 🤯",
    tagline: "The site you're looking at",
    category: "Personal",
    context: "Side project",
    highlights: [
      "Scroll-drawn S-road timeline, tilt cards, magnetic buttons",
      "Responsive on every screen",
    ],
    stack: [
      "react",
      "typescript",
      "tailwind",
      "motion",
      "vite",
      "firebase",
      "vercel",
    ],
    url: "https://bpk-portfolio.web.app/",
    repo: "https://github.com/bkbarath/portfolio",
    image: PortfolioShot,
    accent: "from-[#fa982c] via-[#3a2a1a] to-[#202020]",
    glyph: "✨",
  },
];
