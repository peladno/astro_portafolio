export type Locale = 'en' | 'ja';

export interface LocalizedText {
  en: string;
  ja: string;
}

export interface NavItem {
  id: string;
  label: LocalizedText;
}

export interface AboutCardData {
  title: LocalizedText;
  desc: LocalizedText;
  wide?: boolean;
}

export interface SkillItem {
  icon: string;
  name: string;
}

export interface SkillGroupData {
  title: LocalizedText;
  wide?: boolean;
  skills: SkillItem[];
}

export interface ProjectData {
  id: number;
  caseNumber: string;
  name: LocalizedText;
  description: LocalizedText;
  skills: string[];
  img: string;
  web?: string;
  github?: string;
}

export interface ExperienceItemData {
  period: LocalizedText;
  title: LocalizedText;
  organization: LocalizedText;
  bullets: {
    en: string[];
    ja: string[];
  };
}
