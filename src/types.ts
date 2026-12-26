export type TabType = 'people' | 'feed' | 'startups' | 'tracks';
export type PeopleKind = 'all' | 'engineers' | 'companies' | 'creators';
export type PortalSource =
  | 'All'
  | 'Pioneer Blogs'
  | 'TechCrunch'
  | 'Hacker News'
  | 'The Verge'
  | 'MIT Tech Review'
  | 'Hugging Face'
  | 'arXiv'
  | 'GitHub Releases';
export type ViewMode = 'grid' | 'compact';

export interface FeedItem {
  id: string;
  source: Exclude<PortalSource, 'All'>;
  title: string;
  url: string;
  summary: string;
  publishedAt: string;
  author?: string;
  points?: number;
}

export interface CanonArtifact {
  title: string;
  url: string;
  year?: number;
  takeaway: string;
}

export interface ArtifactCanon {
  seminalPaper?: CanonArtifact;
  flagshipRepo?: CanonArtifact & { repoSlug?: string; stackTags?: string[] };
  essentialTalk?: CanonArtifact & { format?: 'Talk' | 'Essay' | 'Lecture' };
  relatedTrackIds?: string[];
}

export type CohortBadge =
  | 'YC W25'
  | 'YC S24'
  | 'YC S23'
  | 'YC W23'
  | 'YC S22'
  | 'YC W21'
  | 'Peak XV'
  | 'Frontier Seed';

export type StartupCategory =
  | 'Coding & SWE Agents'
  | 'Browser & Computer Use'
  | 'Voice & Multimodal'
  | 'Agent Infra & Memory'
  | 'Inference & Systems';

export interface StartupStack {
  coreModels: string[];
  orchestration: string[];
  infra: string[];
}

export interface StartupTeardown {
  id: string;
  name: string;
  oneLiner: string;
  cohort: CohortBadge;
  category: StartupCategory;
  problem: string;
  stack: StartupStack;
  builderTakeaway: string;
  founderHandles: string[];
  relatedTrackIds: string[];
  matchTokens: string[];
  sourceUrl: string;
  repoUrl?: string;
}

export type TrackDifficulty = 'Starter' | 'Intermediate' | 'Frontier';

export interface TrackMilestone {
  id: string;
  title: string;
  detail: string;
  deliverable: string;
}

export interface BuilderTrack {
  id: string;
  title: string;
  subtitle: string;
  difficulty: TrackDifficulty;
  estimatedHours: string;
  category: StartupCategory;
  stackTags: string[];
  architectureSummary: string;
  milestones: TrackMilestone[];
  relatedStartupIds: string[];
  relatedHandles: string[];
  starterSpecMarkdown: string;
}

export interface TrackBuildLog {
  repoUrl?: string;
  demoUrl?: string;
  notes?: string;
  updatedAt?: string;
}
