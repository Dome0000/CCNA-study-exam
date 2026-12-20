import type { DomainId } from './curriculum';

/**
 * Cisco IOS CLI prompt execution modes supported by the lab simulator.
 */
export type IosMode =
  | 'user'
  | 'privileged'
  | 'global'
  | 'interface'
  | 'vlan'
  | 'router'
  | 'line';

/**
 * Device node rendered inside an interactive CLI lab topology diagram.
 */
export interface LabDeviceNode {
  id: string;
  hostname: string;
  role: 'router' | 'switch' | 'pc' | 'server';
  x: number;
  y: number;
  ipSummary: string;
  initialConfig: Record<string, unknown>;
}

/**
 * Physical or logical link connecting two lab topology devices.
 */
export interface LabTopologyLink {
  from: string;
  fromPort: string;
  to: string;
  toPort: string;
  label?: string;
  isTrunk?: boolean;
}

/**
 * Graded verification objective inside a Cisco IOS CLI lab scenario.
 */
export interface LabTask {
  id: string;
  instructionEn: string;
  instructionTh: string;
  hintCommand: string;
  deviceId: string;
  validatorKey: string;
}

/**
 * End-to-end interactive Cisco IOS CLI lab scenario contract.
 */
export interface LabScenario {
  id: string;
  number: number;
  domainId: DomainId;
  titleEn: string;
  titleTh: string;
  difficulty: 'foundation' | 'exam-ready' | 'hard';
  estimatedMinutes: number;
  scenarioTh: string;
  devices: LabDeviceNode[];
  links: LabTopologyLink[];
  tasks: LabTask[];
  referenceSolution: Record<string, string[]>;
}

/**
 * Categories of IPv4 subnetting & VLSM calculation drills.
 */
export type SubnetDrillType =
  | 'network-broadcast'
  | 'usable-range'
  | 'host-count'
  | 'wildcard-mask'
  | 'same-subnet'
  | 'vlsm-prefix';

/**
 * Single generated or curated subnetting drill item with binary step-by-step Thai walkthrough.
 */
export interface SubnetDrillQuestion {
  id: string;
  type: SubnetDrillType;
  promptEn: string;
  promptTh: string;
  ipCidr: string;
  secondIp?: string;
  requiredHosts?: number;
  expectedAnswer: string;
  acceptedAliases?: string[];
  binaryStepsTh: string[];
}
