import type { StudyDomain } from '../../types';
import { DOMAIN_1_FUNDAMENTALS } from './domain1-fundamentals';
import { DOMAIN_2_NETWORK_ACCESS } from './domain2-network-access';
import { DOMAIN_3_IP_CONNECTIVITY } from './domain3-ip-connectivity';
import { DOMAIN_4_IP_SERVICES } from './domain4-ip-services';
import { DOMAIN_5_SECURITY } from './domain5-security';
import { DOMAIN_6_AUTOMATION } from './domain6-automation';

/**
 * All 6 official Cisco CCNA 200-301 v1.1 study domains with exact blueprint weights (Total = 100%).
 */
export const STUDY_DOMAINS: StudyDomain[] = [
  DOMAIN_1_FUNDAMENTALS,
  DOMAIN_2_NETWORK_ACCESS,
  DOMAIN_3_IP_CONNECTIVITY,
  DOMAIN_4_IP_SERVICES,
  DOMAIN_5_SECURITY,
  DOMAIN_6_AUTOMATION,
];

export function getDomainBySlug(slug: string): StudyDomain | undefined {
  return STUDY_DOMAINS.find((domain) => domain.slug === slug);
}

export {
  DOMAIN_1_FUNDAMENTALS,
  DOMAIN_2_NETWORK_ACCESS,
  DOMAIN_3_IP_CONNECTIVITY,
  DOMAIN_4_IP_SERVICES,
  DOMAIN_5_SECURITY,
  DOMAIN_6_AUTOMATION,
};
