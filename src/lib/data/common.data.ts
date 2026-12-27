import {
  AndroidStudio,
  CSS,
  Dart,
  Docker,
  Flutter,
  Git,
  GitHubLogo,
  HTML,
  Intellij,
  Java,
  JavaScript,
  MongoDB,
  MySQL,
  Redis,
  Firebase,
  Vercel,
  Upstash,
  Neon,
  Render,
  Vite,
  Motion,
  NPM,
  PostgreSQL,
  PostMan,
  React,
  SpringBoot,
  TailwindCss,
  TypeScript,
  KGISLogo,
  VisualStudioCode,
} from "../../assets/images";
import type { ExperienceType, MenuListType } from "../type/common.type";

export const MenuList: MenuListType[] = [
  {
    label: "Hero",
    path: "#hero",
    icon: "home",
  },
  {
    label: "Skill",
    path: "#skill",
    icon: "skill",
  },
  {
    label: "Experience",
    path: "#experience",
    icon: "work",
  },
  {
    label: "Project",
    path: "#project",
    icon: "project",
  },
  {
    label: "Contact",
    path: "#contact",
    icon: "mail",
  },
];

export type SkillKey =
  | "android-studio"
  | "css"
  | "dart"
  | "flutter"
  | "html"
  | "intellij"
  | "java"
  | "javascript"
  | "typescript"
  | "mongo-db"
  | "npm"
  | "my-sql"
  | "postgresql"
  | "react"
  | "spring"
  | "tailwind"
  | "visual-studio-code"
  | "docker"
  | "git"
  | "github"
  | "postman"
  | "redis"
  | "firebase"
  | "vercel"
  | "upstash"
  | "neon"
  | "render"
  | "vite"
  | "motion";

export const SkillImage = {
  "android-studio": AndroidStudio,
  css: CSS,
  dart: Dart,
  flutter: Flutter,
  html: HTML,
  intellij: Intellij,
  docker: Docker,
  git: Git,
  github: GitHubLogo,
  postman: PostMan,
  java: Java,
  javascript: JavaScript,
  typescript: TypeScript,
  "mongo-db": MongoDB,
  npm: NPM,
  postgresql: PostgreSQL,
  "my-sql": MySQL,
  react: React,
  spring: SpringBoot,
  tailwind: TailwindCss,
  "visual-studio-code": VisualStudioCode,
  redis: Redis,
  firebase: Firebase,
  vercel: Vercel,
  upstash: Upstash,
  neon: Neon,
  render: Render,
  vite: Vite,
  motion: Motion,
};

export type ImageList = {
  image: SkillKey;
  name: string;
  description?: string;
};

export type SkillListTpe = {
  title: string;
  description?: string;
  fadeDirection?: "up" | "down" | "left" | "right";
  list: ImageList[];
};

/** Skills as the steps of shipping something, in order. */
export const SkillsList: SkillListTpe[] = [
  {
    title: "Get started",
    description: "Editor open, repo cloned, packages in.",
    list: [
      { image: "intellij", name: "IntelliJ IDEA" },
      { image: "visual-studio-code", name: "VS Code" },
      { image: "android-studio", name: "Android Studio" },
      { image: "git", name: "Git" },
      { image: "github", name: "GitHub" },
      { image: "npm", name: "NPM" },
    ],
  },
  {
    title: "Code",
    description: "The languages it's written in.",
    list: [
      { image: "java", name: "Java" },
      { image: "typescript", name: "TypeScript" },
      { image: "javascript", name: "JavaScript" },
      { image: "dart", name: "Dart" },
      { image: "html", name: "HTML" },
    ],
  },
  {
    title: "Build",
    description: "APIs, web apps and mobile apps.",
    list: [
      { image: "spring", name: "Spring Boot" },
      { image: "react", name: "React" },
      { image: "flutter", name: "Flutter" },
      { image: "vite", name: "Vite" },
    ],
  },
  {
    title: "Store",
    description: "Where the data lives.",
    list: [
      { image: "postgresql", name: "PostgreSQL" },
      { image: "my-sql", name: "MySQL" },
      { image: "mongo-db", name: "MongoDB" },
      { image: "redis", name: "Redis" },
    ],
  },
  {
    title: "Polish",
    description: "Layout, styling and motion.",
    list: [
      { image: "css", name: "CSS" },
      { image: "tailwind", name: "Tailwind CSS" },
      { image: "motion", name: "Motion" },
    ],
  },
  {
    title: "Test",
    description: "Every endpoint and container checked.",
    list: [
      { image: "postman", name: "Postman" },
      { image: "docker", name: "Docker" },
    ],
  },
  {
    title: "Host",
    description: "Shipped and live for users.",
    list: [
      { image: "vercel", name: "Vercel" },
      { image: "firebase", name: "Firebase" },
      { image: "render", name: "Render" },
      { image: "neon", name: "Neon" },
      { image: "upstash", name: "Upstash" },
    ],
  },
];

const GRASPEAR_LOGO =
  "https://graspear.com/images/09/cropped-GRASPEAR-New-284x300.webp";

/** Work history, newest first. Keep in sync with the resume. */
export const ExperienceList: ExperienceType[] = [
  {
    company: "KG Invicta Services",
    companyImage: KGISLogo,
    location: "Coimbatore, Tamil Nadu, India",
    designation: "Junior Software Engineer",
    quip: "Now: securing APIs across 14+ microservices 🔐",
    from: new Date(2025, 10, 1),
    project: "Enaya — Oman's national telemedicine platform",
    highlights: [
      "Doctor & nurse web app for queues, triage and consults",
      "Triage, referral, lab & radiology REST APIs",
      "Ministry portal and Node.js API gateway with SSO",
      "Specialist second-opinion app with video and chat",
      "Multi-clinic referral in a single visit",
      "Led VAPT fixes; JWT auth across 14+ microservices",
      "On-site go-live at the Ministry of Health, Muscat",
    ],
    skills: [
      "react",
      "spring",
      "java",
      "postgresql",
      "typescript",
      "javascript",
      "docker",
      "git",
      "postman",
    ],
  },
  {
    company: "Graspear Solutions",
    companyImage: GRASPEAR_LOGO,
    companyURL: "https://www.graspear.com",
    location: "Chennai, Tamil Nadu, India",
    designation: "Software Engineer",
    quip: "Promoted! 40+ REST APIs shipped 🚀",
    from: new Date(2024, 6, 1),
    to: new Date(2025, 9, 31),
    highlights: [
      "Purchase order management system",
      "Live paper mill monitoring system",
      "Athlete tracking and cricket performance backend",
      "40+ REST APIs; tuned PostgreSQL & MongoDB queries",
      "Unit tests with JUnit and Mockito",
    ],
    skills: [
      "spring",
      "java",
      "react",
      "postgresql",
      "mongo-db",
      "docker",
      "git",
      "postman",
    ],
  },
  {
    company: "Graspear Solutions",
    companyImage: GRASPEAR_LOGO,
    companyURL: "https://www.graspear.com",
    location: "Madurai, Tamil Nadu, India",
    designation: "Software Developer Intern",
    quip: "Where it all began 🌱 first commit, first bug",
    from: new Date(2023, 6, 1),
    to: new Date(2024, 5, 30),
    highlights: ["Employee management and cab booking apps"],
    skills: [
      "react",
      "spring",
      "java",
      "javascript",
      "html",
      "css",
      "postgresql",
      "git",
      "github",
      "postman",
    ],
  },
];
