import { describe, expect, it } from 'vitest';
import type { SubnetDrillQuestion, SubnetDrillType } from '../types/lab';
import {
  calculateSubnetDetails,
  checkSubnetAnswer,
  generateSubnetQuestion,
  getCidrReferenceTable,
  intToIp,
  ipToInt,
  prefixToMaskInt,
} from './subnetEngine';

describe('subnetEngine', () => {
  it('computes exact unsigned 32-bit IPv4 subnet math from /8 to /30', () => {
    const c8 = calculateSubnetDetails('10.240.15.99', 8);
    expect(c8.network).toBe('10.0.0.0');
    expect(c8.broadcast).toBe('10.255.255.255');
    expect(c8.mask).toBe('255.0.0.0');
    expect(c8.wildcard).toBe('0.255.255.255');
    expect(c8.usableHosts).toBe(16_777_214);

    const c20 = calculateSubnetDetails('172.16.45.200', 20);
    expect(c20.network).toBe('172.16.32.0');
    expect(c20.broadcast).toBe('172.16.47.255');
    expect(c20.firstHost).toBe('172.16.32.1');
    expect(c20.lastHost).toBe('172.16.47.254');
    expect(c20.mask).toBe('255.255.240.0');
    expect(c20.wildcard).toBe('0.0.15.255');
    expect(c20.usableHosts).toBe(4094);

    const c26 = calculateSubnetDetails('192.168.10.130', 26);
    expect(c26.network).toBe('192.168.10.128');
    expect(c26.broadcast).toBe('192.168.10.191');
    expect(c26.firstHost).toBe('192.168.10.129');
    expect(c26.lastHost).toBe('192.168.10.190');
    expect(c26.wildcard).toBe('0.0.0.63');
    expect(c26.usableHosts).toBe(62);

    const c30 = calculateSubnetDetails('203.0.113.5', 30);
    expect(c30.network).toBe('203.0.113.4');
    expect(c30.broadcast).toBe('203.0.113.7');
    expect(c30.firstHost).toBe('203.0.113.5');
    expect(c30.lastHost).toBe('203.0.113.6');
    expect(c30.mask).toBe('255.255.255.252');
    expect(c30.wildcard).toBe('0.0.0.3');
    expect(c30.usableHosts).toBe(2);

    // High-bit IP (>127.x.x.x) unsigned safety
    const highIpInt = ipToInt('223.255.255.254');
    expect(highIpInt).toBeGreaterThan(0);
    expect(intToIp(highIpInt)).toBe('223.255.255.254');
    expect(intToIp(prefixToMaskInt(24))).toBe('255.255.255.0');
  });

  it('returns accurate CIDR reference table from /16 through /30', () => {
    const table = getCidrReferenceTable();
    expect(table).toHaveLength(15);
    expect(table[0]).toEqual({
      prefix: 16,
      subnetMask: '255.255.0.0',
      wildcardMask: '0.0.255.255',
      totalAddresses: 65536,
      usableHosts: 65534,
    });
    const row24 = table.find((r) => r.prefix === 24);
    expect(row24).toEqual({
      prefix: 24,
      subnetMask: '255.255.255.0',
      wildcardMask: '0.0.0.255',
      totalAddresses: 256,
      usableHosts: 254,
    });
    expect(table[table.length - 1]).toEqual({
      prefix: 30,
      subnetMask: '255.255.255.252',
      wildcardMask: '0.0.0.3',
      totalAddresses: 4,
      usableHosts: 2,
    });
  });

  it('generates deterministic questions across all 6 drill types and mixed mode', () => {
    const allTypes: SubnetDrillType[] = [
      'network-broadcast',
      'usable-range',
      'host-count',
      'wildcard-mask',
      'same-subnet',
      'vlsm-prefix',
    ];

    for (const type of allTypes) {
      const q1 = generateSubnetQuestion(type, 202501);
      const q2 = generateSubnetQuestion(type, 202501);
      expect(q1).toEqual(q2);
      expect(q1.type).toBe(type);
      expect(q1.binaryStepsTh.length).toBeGreaterThanOrEqual(4);
      expect(checkSubnetAnswer(q1, q1.expectedAnswer).isCorrect).toBe(true);
    }

    const mixedSet = new Set<SubnetDrillType>();
    for (let seed = 1; seed <= 40; seed += 1) {
      mixedSet.add(generateSubnetQuestion('mixed', seed).type);
    }
    expect(mixedSet.size).toBe(6);
  });

  it('handles tolerant user formatting and aliases in checkSubnetAnswer', () => {
    const nbQ: SubnetDrillQuestion = {
      id: 'test-nb',
      type: 'network-broadcast',
      promptEn: 'Find network and broadcast',
      promptTh: 'หา Network และ Broadcast',
      ipCidr: '192.168.10.65/26',
      expectedAnswer: '192.168.10.64 / 192.168.10.127',
      binaryStepsTh: [],
    };
    expect(checkSubnetAnswer(nbQ, ' 192.168.10.64/192.168.10.127 ').isCorrect).toBe(true);
    expect(checkSubnetAnswer(nbQ, '192.168.10.64, 192.168.10.127').isCorrect).toBe(true);
    expect(checkSubnetAnswer(nbQ, '192.168.10.64 - 192.168.10.127').isCorrect).toBe(true);
    expect(checkSubnetAnswer(nbQ, '192.168.10.64 192.168.10.127').isCorrect).toBe(true);
    expect(checkSubnetAnswer(nbQ, '192.168.10.64 / 192.168.10.126').isCorrect).toBe(false);

    const urQ: SubnetDrillQuestion = {
      id: 'test-ur',
      type: 'usable-range',
      promptEn: 'Usable range',
      promptTh: 'ช่วง Usable Host',
      ipCidr: '192.168.10.65/26',
      expectedAnswer: '192.168.10.65 - 192.168.10.126',
      binaryStepsTh: [],
    };
    expect(checkSubnetAnswer(urQ, '192.168.10.65 to 192.168.10.126').isCorrect).toBe(true);
    expect(checkSubnetAnswer(urQ, '192.168.10.65-192.168.10.126').isCorrect).toBe(true);
    expect(checkSubnetAnswer(urQ, '192.168.10.64 - 192.168.10.127').isCorrect).toBe(false);

    const hcQ: SubnetDrillQuestion = {
      id: 'test-hc',
      type: 'host-count',
      promptEn: 'Usable hosts',
      promptTh: 'จำนวน Host',
      ipCidr: '10.0.0.1/22',
      expectedAnswer: '1022',
      acceptedAliases: ['1,022'],
      binaryStepsTh: [],
    };
    expect(checkSubnetAnswer(hcQ, '1,022').isCorrect).toBe(true);
    expect(checkSubnetAnswer(hcQ, '1022 hosts').isCorrect).toBe(true);
    expect(checkSubnetAnswer(hcQ, '1024').isCorrect).toBe(false);

    const ssQ: SubnetDrillQuestion = {
      id: 'test-ss',
      type: 'same-subnet',
      promptEn: 'Same subnet?',
      promptTh: 'Subnet เดียวกันหรือไม่?',
      ipCidr: '192.168.1.10/27',
      secondIp: '192.168.1.30',
      expectedAnswer: 'Yes',
      acceptedAliases: ['y', 'ใช่'],
      binaryStepsTh: [],
    };
    expect(checkSubnetAnswer(ssQ, 'YES').isCorrect).toBe(true);
    expect(checkSubnetAnswer(ssQ, 'ใช่').isCorrect).toBe(true);
    expect(checkSubnetAnswer(ssQ, 'no').isCorrect).toBe(false);

    const vlsmQ: SubnetDrillQuestion = {
      id: 'test-vlsm',
      type: 'vlsm-prefix',
      promptEn: 'VLSM prefix for 50 hosts',
      promptTh: 'VLSM สำหรับ 50 เครื่อง',
      ipCidr: '192.168.50.0/24',
      requiredHosts: 50,
      expectedAnswer: '/26',
      acceptedAliases: ['26', '255.255.255.192'],
      binaryStepsTh: [],
    };
    expect(checkSubnetAnswer(vlsmQ, '/26').isCorrect).toBe(true);
    expect(checkSubnetAnswer(vlsmQ, '26').isCorrect).toBe(true);
    expect(checkSubnetAnswer(vlsmQ, '255.255.255.192').isCorrect).toBe(true);
    expect(checkSubnetAnswer(vlsmQ, '/25').isCorrect).toBe(false);
  });
});
