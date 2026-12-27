import type { SkillKey } from "../data/common.data";

export type MenuListType = {
  label: string;
  path: string;
  icon: string;
};

export type Primitive = string | number;

export type ExperienceType = {
  company: string;
  /** Logo URL. When missing, the company initials are shown instead. */
  companyImage?: string;
  companyURL?: string;
  location: string;
  designation: string;
  from: Date;
  /** Leave undefined for the current role ("Present"). */
  to?: Date;
  /** Project the role was focused on, if any. */
  project?: string;
  highlights: string[];
  skills: SkillKey[];
  /** A light-hearted one-liner shown in a speech bubble. */
  quip?: string;
};
