export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface MatchResult {
  score: number;
  rationale: string;
  matchingSkills: string[];
  missingSkills: string[];
}

export interface StoredCV {
  id: string;
  fileName: string;
  cvText: string;
  skillData: SkillCategory[] | null;
  analyzedDate: string;
  matchResult?: MatchResult | null;
}