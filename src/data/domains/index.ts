import type { StudyDomain } from '../../types';
import { CCNA_DOMAIN_META } from '../../lib/domains';

/**
 * Phase 1 stub exporting the 6 official Cisco CCNA 200-301 v1.1 domains.
 * Phase 2 `/swarm` workers will populate full lesson sections, cheat sheets,
 * and mini quizzes per domain without modifying `src/types/*` or `src/App.tsx`.
 */
export const STUDY_DOMAINS: StudyDomain[] = CCNA_DOMAIN_META.map((meta) => ({
  id: meta.id,
  slug: meta.slug,
  titleEn: meta.titleEn,
  titleTh: meta.titleTh,
  weightPercent: meta.weightPercent,
  estimatedMinutes: meta.estimatedMinutes,
  descriptionTh: meta.descriptionTh,
  heroImage: meta.heroImage,
  diagramIds: [...meta.diagramIds],
  sections: [],
  cheatSheet: [],
  miniQuiz: [],
}));

export function getDomainBySlug(slug: string): StudyDomain | undefined {
  return STUDY_DOMAINS.find((domain) => domain.slug === slug);
}
