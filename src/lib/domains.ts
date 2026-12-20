import type { DiagramId, DomainId, DomainSlug } from '../types';

export interface DomainMeta {
  id: DomainId;
  slug: DomainSlug;
  titleEn: string;
  titleTh: string;
  weightPercent: number;
  estimatedMinutes: number;
  descriptionTh: string;
  heroImage: string;
  diagramIds: DiagramId[];
}

/**
 * Official Cisco CCNA 200-301 v1.1 domain blueprint & exact exam weights (Total = 100%).
 */
export const CCNA_DOMAIN_META: readonly DomainMeta[] = [
  {
    id: 1,
    slug: 'network-fundamentals',
    titleEn: 'Network Fundamentals',
    titleTh: 'พื้นฐานระบบเครือข่าย',
    weightPercent: 20,
    estimatedMinutes: 75,
    descriptionTh:
      'ทำความเข้าใจบทบาทอุปกรณ์เครือข่าย (Router, L2/L3 Switch, NGFW, AP/WLC), OSI & TCP/IP Encapsulation, สายสัญญาณ Copper/Fiber, IPv4 Subnetting และ IPv6 Addressing',
    heroImage: 'images/network-hardware-cabling.png',
    diagramIds: ['osi-encapsulation'],
  },
  {
    id: 2,
    slug: 'network-access',
    titleEn: 'Network Access',
    titleTh: 'การเข้าถึงเครือข่าย Layer 2 & Wireless',
    weightPercent: 20,
    estimatedMinutes: 80,
    descriptionTh:
      'เจาะลึก VLAN, 802.1Q Trunking, Inter-VLAN Routing, Rapid-PVST+ (STP), EtherChannel (LACP/PAgP), Cisco Discovery Protocol/LLDP และสถาปัตยกรรม Wireless LAN',
    heroImage: 'images/campus-architecture.png',
    diagramIds: ['vlan-trunk', 'stp-election'],
  },
  {
    id: 3,
    slug: 'ip-connectivity',
    titleEn: 'IP Connectivity',
    titleTh: 'การเชื่อมต่อและเส้นทาง IP Routing',
    weightPercent: 25,
    estimatedMinutes: 95,
    descriptionTh:
      'การตัดสินใจของ Routing Table (Longest Prefix Match & Administrative Distance), Static Routing (IPv4/IPv6), Single-Area OSPFv2 Neighbor States และ First Hop Redundancy (HSRP)',
    heroImage: 'images/campus-architecture.png',
    diagramIds: ['ospf-neighbor'],
  },
  {
    id: 4,
    slug: 'ip-services',
    titleEn: 'IP Services',
    titleTh: 'บริการเครือข่าย IP Services',
    weightPercent: 10,
    estimatedMinutes: 55,
    descriptionTh:
      'การตั้งค่าและวิเคราะห์ NAT/PAT, NTP, DHCP Server & Relay (ip helper-address), DNS, SNMP, Syslog Severity Levels, Per-Hop Behavior QoS และ SSH/TFTP/FTP',
    heroImage: 'images/wireless-lan-topology.png',
    diagramIds: ['nat-packet-flow'],
  },
  {
    id: 5,
    slug: 'security-fundamentals',
    titleEn: 'Security Fundamentals',
    titleTh: 'พื้นฐานความมั่นคงปลอดภัยเครือข่าย',
    weightPercent: 15,
    estimatedMinutes: 70,
    descriptionTh:
      'หลักการ AAA, Device Hardening, Layer 2 Security (Port Security, DHCP Snooping, Dynamic ARP Inspection), Standard/Extended ACLs, IPsec VPN และ WPA2/WPA3 Wireless Security',
    heroImage: 'images/security-defense-layers.png',
    diagramIds: ['acl-direction'],
  },
  {
    id: 6,
    slug: 'automation-programmability',
    titleEn: 'Automation and Programmability',
    titleTh: 'ระบบอัตโนมัติและ SDN Programmability',
    weightPercent: 10,
    estimatedMinutes: 50,
    descriptionTh:
      'Controller-Based Networking (SDN / Cisco Catalyst Center), REST APIs & CRUD/HTTP Verbs, JSON/YAML Data Encoding และ Configuration Management (Ansible, Terraform)',
    heroImage: 'images/automation-sdn-api.png',
    diagramIds: ['sdn-rest-api-flow'],
  },
] as const;

export const ALL_DOMAIN_IDS: readonly DomainId[] = [1, 2, 3, 4, 5, 6] as const;
