import type { SubnetDrillQuestion, SubnetDrillType } from '../types/lab';

export interface SubnetCheckResult {
  isCorrect: boolean;
  normalizedUserAnswer: string;
  expectedAnswer: string;
}

export interface CidrReferenceRow {
  prefix: number;
  subnetMask: string;
  wildcardMask: string;
  totalAddresses: number;
  usableHosts: number;
}

const ALL_DRILL_TYPES: readonly SubnetDrillType[] = [
  'network-broadcast',
  'usable-range',
  'host-count',
  'wildcard-mask',
  'same-subnet',
  'vlsm-prefix',
];

/**
 * Deterministic 32-bit Mulberry32 PRNG for reproducible test and drill generation.
 */
function createRng(seed?: number): () => number {
  let state = (seed ?? Math.floor(Math.random() * 0x7fffffff)) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(rng: () => number, items: readonly T[]): T {
  const index = Math.floor(rng() * items.length);
  return items[Math.min(index, items.length - 1)];
}

export function ipToInt(ip: string): number {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) {
    throw new Error(`Invalid IPv4 address: ${ip}`);
  }
  let result = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      throw new Error(`Invalid IPv4 octet: ${part}`);
    }
    const octet = Number(part);
    if (octet < 0 || octet > 255) {
      throw new Error(`IPv4 octet out of range: ${octet}`);
    }
    result = ((result << 8) | octet) >>> 0;
  }
  return result >>> 0;
}

export function intToIp(value: number): string {
  const unsigned = value >>> 0;
  return [
    (unsigned >>> 24) & 0xff,
    (unsigned >>> 16) & 0xff,
    (unsigned >>> 8) & 0xff,
    unsigned & 0xff,
  ].join('.');
}

export function prefixToMaskInt(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

export function maskIntToWildcardInt(maskInt: number): number {
  return (~maskInt) >>> 0;
}

export function toBinaryOctets(value: number): string {
  const unsigned = value >>> 0;
  return [
    ((unsigned >>> 24) & 0xff).toString(2).padStart(8, '0'),
    ((unsigned >>> 16) & 0xff).toString(2).padStart(8, '0'),
    ((unsigned >>> 8) & 0xff).toString(2).padStart(8, '0'),
    (unsigned & 0xff).toString(2).padStart(8, '0'),
  ].join('.');
}

export function calculateSubnetDetails(ip: string, prefix: number): {
  ipInt: number;
  maskInt: number;
  wildcardInt: number;
  networkInt: number;
  broadcastInt: number;
  firstHostInt: number;
  lastHostInt: number;
  totalAddresses: number;
  usableHosts: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  interestingOctetIndex: number;
  blockSize: number;
} {
  const ipInt = ipToInt(ip);
  const maskInt = prefixToMaskInt(prefix);
  const wildcardInt = maskIntToWildcardInt(maskInt);
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 0) : totalAddresses - 2;
  const firstHostInt = prefix >= 31 ? networkInt : (networkInt + 1) >>> 0;
  const lastHostInt = prefix >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

  const interestingOctetIndex = prefix === 32 ? 3 : Math.min(3, Math.floor(prefix / 8));
  const bitsInOctet = prefix % 8;
  const blockSize = bitsInOctet === 0 ? 1 : Math.pow(2, 8 - bitsInOctet);

  return {
    ipInt,
    maskInt,
    wildcardInt,
    networkInt,
    broadcastInt,
    firstHostInt,
    lastHostInt,
    totalAddresses,
    usableHosts,
    mask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    firstHost: intToIp(firstHostInt),
    lastHost: intToIp(lastHostInt),
    interestingOctetIndex,
    blockSize,
  };
}

/**
 * Picks a realistic RFC 1918 private host IP that is strictly inside a usable host range
 * (neither the network address nor the broadcast address).
 */
function generateRealisticHostIp(rng: () => number, prefix: number): string {
  const blockChoice = randomInt(rng, 0, 2);
  let baseOctet1 = 192;
  let baseOctet2 = 168;
  if (blockChoice === 0 && prefix >= 16) {
    baseOctet1 = 192;
    baseOctet2 = 168;
  } else if (blockChoice === 1 && prefix >= 12) {
    baseOctet1 = 172;
    baseOctet2 = randomInt(rng, 16, 31);
  } else {
    baseOctet1 = 10;
    baseOctet2 = randomInt(rng, 0, 254);
  }

  const octet3 = randomInt(rng, 0, 254);
  const octet4 = randomInt(rng, 1, 254);
  const candidateInt =
    (((baseOctet1 << 24) | (baseOctet2 << 16) | (octet3 << 8) | octet4) >>> 0);

  const maskInt = prefixToMaskInt(prefix);
  const wildcardInt = maskIntToWildcardInt(maskInt);
  const networkInt = (candidateInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  if (candidateInt === networkInt) {
    return intToIp((networkInt + 1) >>> 0);
  }
  if (candidateInt === broadcastInt) {
    return intToIp((broadcastInt - 1) >>> 0);
  }
  return intToIp(candidateInt);
}

function buildNetworkBroadcastQuestion(rng: () => number, idSuffix: string): SubnetDrillQuestion {
  const prefixes = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
  const prefix = pickOne(rng, prefixes);
  const ip = generateRealisticHostIp(rng, prefix);
  const d = calculateSubnetDetails(ip, prefix);
  const ipCidr = `${ip}/${prefix}`;
  const expectedAnswer = `${d.network} / ${d.broadcast}`;

  return {
    id: `subnet-nb-${idSuffix}`,
    type: 'network-broadcast',
    promptEn: `Find the Network Address and Broadcast Address for ${ipCidr} (format: Network / Broadcast).`,
    promptTh: `จงหา Network Address และ Broadcast Address ของ ${ipCidr} (รูปแบบ: Network / Broadcast)`,
    ipCidr,
    expectedAnswer,
    acceptedAliases: [
      `${d.network}/${d.broadcast}`,
      `${d.network}, ${d.broadcast}`,
      `${d.network} - ${d.broadcast}`,
      `${d.network} ${d.broadcast}`,
    ],
    binaryStepsTh: [
      `1. แปลง Prefix /${prefix} เป็น Subnet Mask = ${d.mask} (Binary: ${toBinaryOctets(d.maskInt)})`,
      `2. แปลง IP ${ip} เป็น Binary = ${toBinaryOctets(d.ipInt)}`,
      `3. ทำ Bitwise AND (IP & Mask) เพื่อหา Network Address (เปลี่ยน Host Bits ทั้ง ${32 - prefix} บิต เป็น 0) → ${d.network} (${toBinaryOctets(d.networkInt)})`,
      `4. เปลี่ยน Host Bits ทั้ง ${32 - prefix} บิต เป็น 1 เพื่อหา Broadcast Address → ${d.broadcast} (${toBinaryOctets(d.broadcastInt)})`,
      `5. ตรวจสอบด้วย Magic Number (Block Size = ${d.blockSize} ใน Octet ที่ ${d.interestingOctetIndex + 1}): Network = ${d.network}, Broadcast = ${d.broadcast}`,
    ],
  };
}

function buildUsableRangeQuestion(rng: () => number, idSuffix: string): SubnetDrillQuestion {
  const prefixes = [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
  const prefix = pickOne(rng, prefixes);
  const ip = generateRealisticHostIp(rng, prefix);
  const d = calculateSubnetDetails(ip, prefix);
  const ipCidr = `${ip}/${prefix}`;
  const expectedAnswer = `${d.firstHost} - ${d.lastHost}`;

  return {
    id: `subnet-ur-${idSuffix}`,
    type: 'usable-range',
    promptEn: `Find the First and Last Usable Host IP range for ${ipCidr} (format: FirstHost - LastHost).`,
    promptTh: `จงหาช่วง Usable Host IP ที่ใช้งานได้จริง (First Host - Last Host) ของ ${ipCidr}`,
    ipCidr,
    expectedAnswer,
    acceptedAliases: [
      `${d.firstHost}-${d.lastHost}`,
      `${d.firstHost} to ${d.lastHost}`,
      `${d.firstHost}, ${d.lastHost}`,
      `${d.firstHost} ${d.lastHost}`,
    ],
    binaryStepsTh: [
      `1. Prefix /${prefix} มี Subnet Mask = ${d.mask} และมี Host Bits = 32 - ${prefix} = ${32 - prefix} บิต`,
      `2. คำนวณ Network Address (IP & Mask) = ${d.network} (Binary: ${toBinaryOctets(d.networkInt)})`,
      `3. คำนวณ Broadcast Address (Host Bits เป็น 1 ทั้งหมด) = ${d.broadcast} (Binary: ${toBinaryOctets(d.broadcastInt)})`,
      `4. First Usable Host = Network + 1 = ${d.firstHost} และ Last Usable Host = Broadcast - 1 = ${d.lastHost}`,
      `5. จำนวน Host ที่ใช้งานได้ทั้งหมดใน Subnet นี้ = 2^${32 - prefix} - 2 = ${d.usableHosts.toLocaleString('en-US')} เครื่อง`,
    ],
  };
}

function buildHostCountQuestion(rng: () => number, idSuffix: string): SubnetDrillQuestion {
  const prefixes = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
  const prefix = pickOne(rng, prefixes);
  const ip = generateRealisticHostIp(rng, prefix);
  const d = calculateSubnetDetails(ip, prefix);
  const ipCidr = `${ip}/${prefix}`;
  const hostBits = 32 - prefix;
  const expectedAnswer = String(d.usableHosts);

  return {
    id: `subnet-hc-${idSuffix}`,
    type: 'host-count',
    promptEn: `How many usable host IPv4 addresses are available in the subnet ${ipCidr}?`,
    promptTh: `Subnet ${ipCidr} สามารถกำหนด IP ให้กับ Usable Host ได้สูงสุดกี่เครื่อง?`,
    ipCidr,
    expectedAnswer,
    acceptedAliases: [d.usableHosts.toLocaleString('en-US')],
    binaryStepsTh: [
      `1. Prefix /${prefix} ใช้ Network Bits = ${prefix} บิต เหลือ Host Bits (h) = 32 - ${prefix} = ${hostBits} บิต`,
      `2. Subnet Mask คือ ${d.mask} (Binary: ${toBinaryOctets(d.maskInt)})`,
      `3. จำนวน IP ทั้งหมดใน Subnet = 2^${hostBits} = ${d.totalAddresses.toLocaleString('en-US')} หมายเลข`,
      `4. ลบออก 2 หมายเลข (Network Address ${d.network} และ Broadcast Address ${d.broadcast})`,
      `5. ดังนั้น Usable Hosts = 2^${hostBits} - 2 = ${d.usableHosts.toLocaleString('en-US')} เครื่อง`,
    ],
  };
}

function buildWildcardMaskQuestion(rng: () => number, idSuffix: string): SubnetDrillQuestion {
  const prefixes = [8, 12, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
  const prefix = pickOne(rng, prefixes);
  const ip = generateRealisticHostIp(rng, prefix);
  const d = calculateSubnetDetails(ip, prefix);
  const ipCidr = `${d.network}/${prefix}`;

  return {
    id: `subnet-wm-${idSuffix}`,
    type: 'wildcard-mask',
    promptEn: `Calculate the Cisco OSPF / ACL Wildcard Mask for ${ipCidr} (Subnet Mask ${d.mask}).`,
    promptTh: `จงคำนวณ Wildcard Mask (สำหรับ OSPF / ACL) ของเครือข่าย ${ipCidr} (Subnet Mask ${d.mask})`,
    ipCidr,
    expectedAnswer: d.wildcard,
    binaryStepsTh: [
      `1. Prefix /${prefix} มี Subnet Mask = ${d.mask} (Binary: ${toBinaryOctets(d.maskInt)})`,
      `2. กฎ Wildcard Mask คือการกลับบิต (Bitwise NOT) ของ Subnet Mask หรือใช้สูตร 255.255.255.255 - Subnet Mask`,
      `3. คำนวณทีละ Octet: 255.255.255.255 - ${d.mask} = ${d.wildcard}`,
      `4. ตรวจสอบ Binary: ~(${toBinaryOctets(d.maskInt)}) = ${toBinaryOctets(d.wildcardInt)} (0 = ต้องตรงกัน, 1 = ไม่สนใจบิตนั้น)`,
    ],
  };
}

function buildSameSubnetQuestion(rng: () => number, idSuffix: string): SubnetDrillQuestion {
  const prefixes = [20, 21, 22, 23, 25, 26, 27, 28, 29, 30];
  const prefix = pickOne(rng, prefixes);
  const hostA = generateRealisticHostIp(rng, prefix);
  const dA = calculateSubnetDetails(hostA, prefix);
  const shouldBeSame = rng() < 0.5;

  let hostBInt: number;
  if (shouldBeSame) {
    // Pick a distinct usable host inside the exact same subnet
    const rangeSize = dA.usableHosts;
    if (rangeSize <= 2) {
      hostBInt = dA.ipInt === dA.firstHostInt ? dA.lastHostInt : dA.firstHostInt;
    } else {
      const offset = randomInt(rng, 1, Math.min(rangeSize, 60));
      const candidate = (dA.networkInt + offset) >>> 0;
      hostBInt = candidate === dA.ipInt ? ((dA.networkInt + ((offset % rangeSize) + 1)) >>> 0) : candidate;
      if (hostBInt >= dA.broadcastInt) {
        hostBInt = dA.lastHostInt === dA.ipInt ? dA.firstHostInt : dA.lastHostInt;
      }
    }
  } else {
    // Pick a host in an adjacent subnet (next or previous block) to create a realistic boundary check
    const step = dA.totalAddresses;
    const goNext = ((dA.networkInt + step) >>> 0) < 0xe0000000 && rng() < 0.65;
    const neighborNet = goNext
      ? (dA.networkInt + step) >>> 0
      : Math.max(0x0a000000, dA.networkInt - step) >>> 0;
    const neighborOffset = randomInt(rng, 1, Math.max(1, Math.min(dA.usableHosts, 10)));
    hostBInt = (neighborNet + neighborOffset) >>> 0;
  }

  const hostB = intToIp(hostBInt);
  const dB = calculateSubnetDetails(hostB, prefix);
  const isSame = dA.networkInt === dB.networkInt;
  const expectedAnswer = isSame ? 'Yes' : 'No';
  const ipCidr = `${hostA}/${prefix}`;

  return {
    id: `subnet-ss-${idSuffix}`,
    type: 'same-subnet',
    promptEn: `Are Host A (${ipCidr}) and Host B (${hostB}/${prefix}) in the same subnet? (Yes / No)`,
    promptTh: `Host A (${ipCidr}) และ Host B (${hostB}/${prefix}) อยู่ใน Subnet เดียวกันหรือไม่? (ตอบ Yes หรือ No)`,
    ipCidr,
    secondIp: hostB,
    expectedAnswer,
    acceptedAliases: isSame
      ? ['y', 'true', 'same', 'ใช่', 'อยู่เดียวกัน']
      : ['n', 'false', 'different', 'ไม่', 'ไม่ใช่'],
    binaryStepsTh: [
      `1. Subnet Mask ของ /${prefix} คือ ${dA.mask} (Block Size = ${dA.blockSize} ใน Octet ที่ ${dA.interestingOctetIndex + 1})`,
      `2. หา Network Address ของ Host A (${hostA}): ${toBinaryOctets(dA.ipInt)} & Mask = ${dA.network} (ช่วง ${dA.network} – ${dA.broadcast})`,
      `3. หา Network Address ของ Host B (${hostB}): ${toBinaryOctets(dB.ipInt)} & Mask = ${dB.network} (ช่วง ${dB.network} – ${dB.broadcast})`,
      isSame
        ? `4. เปรียบเทียบ Network Address: ${dA.network} === ${dB.network} → อยู่ใน Subnet เดียวกัน (ตอบ Yes)`
        : `4. เปรียบเทียบ Network Address: ${dA.network} ≠ ${dB.network} → อยู่คนละ Subnet ต้องสื่อสารผ่าน Default Gateway / Router (ตอบ No)`,
    ],
  };
}

function buildVlsmPrefixQuestion(rng: () => number, idSuffix: string): SubnetDrillQuestion {
  const hostTargets = [
    { hosts: 2, parent: '10.10.0.0/24' },
    { hosts: 5, parent: '192.168.10.0/24' },
    { hosts: 12, parent: '192.168.20.0/24' },
    { hosts: 25, parent: '192.168.30.0/24' },
    { hosts: 45, parent: '192.168.40.0/24' },
    { hosts: 60, parent: '192.168.50.0/24' },
    { hosts: 100, parent: '172.16.10.0/23' },
    { hosts: 120, parent: '172.16.20.0/23' },
    { hosts: 200, parent: '172.16.0.0/20' },
    { hosts: 300, parent: '172.16.0.0/20' },
    { hosts: 500, parent: '10.20.0.0/16' },
    { hosts: 1000, parent: '10.30.0.0/16' },
    { hosts: 1800, parent: '10.40.0.0/16' },
  ] as const;

  const target = pickOne(rng, hostTargets);
  const requiredHosts = target.hosts;
  const hostBits = Math.ceil(Math.log2(requiredHosts + 2));
  const optimalPrefix = 32 - hostBits;
  const maskStr = intToIp(prefixToMaskInt(optimalPrefix));
  const usableCapacity = Math.pow(2, hostBits) - 2;
  const expectedAnswer = `/${optimalPrefix}`;

  return {
    id: `subnet-vlsm-${idSuffix}`,
    type: 'vlsm-prefix',
    promptEn: `Using VLSM on ${target.parent}, what is the most efficient CIDR prefix to support at least ${requiredHosts} usable hosts? (e.g., /26)`,
    promptTh: `ในการทำ VLSM จากเครือข่าย ${target.parent} ต้องเลือกใช้ CIDR Prefix ใดที่ประหยัด IP ที่สุดสำหรับรองรับเครื่อง Host อย่างน้อย ${requiredHosts} เครื่อง? (เช่น /26)`,
    ipCidr: target.parent,
    requiredHosts,
    expectedAnswer,
    acceptedAliases: [String(optimalPrefix), maskStr],
    binaryStepsTh: [
      `1. ต้องการรองรับอย่างน้อย ${requiredHosts} Usable Hosts → ต้องหาจำนวน Host Bits (h) ที่น้อยที่สุดที่ทำให้ 2^h - 2 ≥ ${requiredHosts}`,
      `2. ทดลองยกกำลัง 2: 2^${hostBits - 1} - 2 = ${Math.pow(2, hostBits - 1) - 2} (ไม่พอ) แต่ 2^${hostBits} - 2 = ${usableCapacity} ≥ ${requiredHosts} (เพียงพอและประหยัดที่สุด)`,
      `3. ดังนั้นต้องใช้ Host Bits = ${hostBits} บิต → CIDR Prefix = 32 - ${hostBits} = /${optimalPrefix}`,
      `4. ตรวจสอบ Subnet Mask ของ /${optimalPrefix} = ${maskStr} (Binary: ${toBinaryOctets(prefixToMaskInt(optimalPrefix))})`,
    ],
  };
}

export function generateSubnetQuestion(
  type: SubnetDrillType | 'mixed' = 'mixed',
  seed?: number,
): SubnetDrillQuestion {
  const rng = createRng(seed);
  const chosenType: SubnetDrillType =
    type === 'mixed' ? pickOne(rng, ALL_DRILL_TYPES) : type;
  const idSuffix = `${seed ?? Math.floor(rng() * 1_000_000)}`;

  switch (chosenType) {
    case 'network-broadcast':
      return buildNetworkBroadcastQuestion(rng, idSuffix);
    case 'usable-range':
      return buildUsableRangeQuestion(rng, idSuffix);
    case 'host-count':
      return buildHostCountQuestion(rng, idSuffix);
    case 'wildcard-mask':
      return buildWildcardMaskQuestion(rng, idSuffix);
    case 'same-subnet':
      return buildSameSubnetQuestion(rng, idSuffix);
    case 'vlsm-prefix':
      return buildVlsmPrefixQuestion(rng, idSuffix);
  }
}

function extractTwoIps(raw: string): [string, string] | null {
  const matches = raw.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g);
  if (!matches || matches.length !== 2) {
    return null;
  }
  return [matches[0], matches[1]];
}

function normalizeAnswerForType(type: SubnetDrillType, raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';

  switch (type) {
    case 'network-broadcast': {
      const pair = extractTwoIps(trimmed);
      return pair ? `${pair[0]} / ${pair[1]}` : trimmed.toLowerCase();
    }
    case 'usable-range': {
      const pair = extractTwoIps(trimmed);
      return pair ? `${pair[0]} - ${pair[1]}` : trimmed.toLowerCase();
    }
    case 'host-count': {
      const cleaned = trimmed
        .toLowerCase()
        .replace(/,/g, '')
        .replace(/\s*(usable\s*)?(hosts?|เครื่อง)$/i, '')
        .trim();
      return cleaned;
    }
    case 'wildcard-mask': {
      return trimmed.replace(/\s+/g, '');
    }
    case 'same-subnet': {
      const lower = trimmed.toLowerCase();
      if (['yes', 'y', 'true', 'same', 'ใช่', 'อยู่เดียวกัน', 'อยู่ subnet เดียวกัน'].includes(lower)) {
        return 'yes';
      }
      if (['no', 'n', 'false', 'different', 'ไม่', 'ไม่ใช่', 'คนละ subnet'].includes(lower)) {
        return 'no';
      }
      return lower;
    }
    case 'vlsm-prefix': {
      const compact = trimmed.replace(/\s+/g, '');
      if (/^\/\d{1,2}$/.test(compact)) {
        return compact;
      }
      if (/^\d{1,2}$/.test(compact)) {
        return `/${compact}`;
      }
      return compact;
    }
  }
}

export function checkSubnetAnswer(
  question: SubnetDrillQuestion,
  userInput: string,
): SubnetCheckResult {
  const normalizedUser = normalizeAnswerForType(question.type, userInput);
  const normalizedExpected = normalizeAnswerForType(question.type, question.expectedAnswer);

  if (normalizedUser === normalizedExpected) {
    return {
      isCorrect: true,
      normalizedUserAnswer: normalizedUser,
      expectedAnswer: question.expectedAnswer,
    };
  }

  const aliases = question.acceptedAliases ?? [];
  const matchesAlias = aliases.some(
    (alias) => normalizeAnswerForType(question.type, alias) === normalizedUser,
  );

  return {
    isCorrect: matchesAlias,
    normalizedUserAnswer: normalizedUser,
    expectedAnswer: question.expectedAnswer,
  };
}

export function getCidrReferenceTable(): CidrReferenceRow[] {
  const rows: CidrReferenceRow[] = [];
  for (let prefix = 16; prefix <= 30; prefix += 1) {
    const maskInt = prefixToMaskInt(prefix);
    const wildcardInt = maskIntToWildcardInt(maskInt);
    const totalAddresses = Math.pow(2, 32 - prefix);
    const usableHosts = totalAddresses - 2;
    rows.push({
      prefix,
      subnetMask: intToIp(maskInt),
      wildcardMask: intToIp(wildcardInt),
      totalAddresses,
      usableHosts,
    });
  }
  return rows;
}
