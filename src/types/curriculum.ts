/**
 * Official Cisco CCNA 200-301 v1.1 domain identifiers (1 through 6).
 */
export type DomainId = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * URL-safe slugs corresponding to the 6 official CCNA 200-301 v1.1 domains.
 */
export type DomainSlug =
  | 'network-fundamentals'
  | 'network-access'
  | 'ip-connectivity'
  | 'ip-services'
  | 'security-fundamentals'
  | 'automation-programmability';

/**
 * Identifiers for interactive inline SVG network diagrams under `src/components/diagrams/`.
 */
export type DiagramId =
  | 'osi-encapsulation'
  | 'vlan-trunk'
  | 'stp-election'
  | 'ospf-neighbor'
  | 'nat-packet-flow'
  | 'acl-direction'
  | 'sdn-rest-api-flow';

/**
 * Reference Cisco IOS / automation command entry in a domain cheat sheet.
 */
export interface CheatSheetCommand {
  command: string;
  mode: string;
  descriptionTh: string;
  example?: string;
}

/**
 * Common CCNA exam misconception paired with the accurate technical reality.
 */
export interface ExamTrap {
  titleTh: string;
  misconceptionTh: string;
  realityTh: string;
}

/**
 * Structured comparison matrix rendered within a lesson section.
 */
export interface ComparisonTable {
  titleTh: string;
  headers: string[];
  rows: string[][];
}

/**
 * Quick inline knowledge-check question attached to a study domain.
 */
export interface MiniQuizQuestion {
  id: string;
  questionEn: string;
  questionTh: string;
  options: string[];
  correctIndex: number;
  explanationTh: string;
}

/**
 * Individual study topic section within a CCNA domain.
 */
export interface LessonSection {
  id: string;
  titleTh: string;
  titleEn: string;
  summaryTh: string;
  keyPointsTh: string[];
  codeExample?: {
    title: string;
    language: 'cisco-ios' | 'json' | 'yaml' | 'text';
    snippet: string;
  };
  comparisonTable?: ComparisonTable;
  examTraps?: ExamTrap[];
}

/**
 * Complete CCNA 200-301 v1.1 study domain contract.
 */
export interface StudyDomain {
  id: DomainId;
  slug: DomainSlug;
  titleEn: string;
  titleTh: string;
  weightPercent: number;
  estimatedMinutes: number;
  descriptionTh: string;
  heroImage: string;
  diagramIds: DiagramId[];
  sections: LessonSection[];
  cheatSheet: CheatSheetCommand[];
  miniQuiz: MiniQuizQuestion[];
}

/**
 * High-frequency CCNA memorization flashcard categories.
 */
export type FlashcardCategory =
  | 'ports'
  | 'admin-distance'
  | 'syslog'
  | 'ipv6'
  | 'cli'
  | 'wireless'
  | 'automation'
  | 'security';

/**
 * Bilingual flashcard item for active recall drills.
 */
export interface FlashcardItem {
  id: string;
  category: FlashcardCategory;
  domainId: DomainId;
  frontEn: string;
  frontHintTh?: string;
  backTh: string;
  cliExample?: string;
}
