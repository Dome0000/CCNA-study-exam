import type { IosMode, LabDeviceNode, LabScenario } from '../types/lab';

export interface IosPortSecurityConfig {
  enabled: boolean;
  maximum: number;
  macAddressSticky: boolean;
  violation: 'shutdown' | 'restrict' | 'protect';
  learnedMacs: string[];
}

export interface IosInterfaceConfig {
  name: string;
  ipAddress?: string;
  subnetMask?: string;
  adminUp: boolean;
  protocolUp: boolean;
  description?: string;
  switchportMode?: 'access' | 'trunk';
  accessVlan?: number;
  trunkAllowedVlans?: number[];
  trunkNativeVlan?: number;
  natRole?: 'inside' | 'outside';
  accessGroupIn?: string;
  accessGroupOut?: string;
  portSecurity?: IosPortSecurityConfig;
}

export interface IosVlanConfig {
  id: number;
  name: string;
  status: 'active' | 'suspended';
}

export interface IosStaticRoute {
  network: string;
  mask: string;
  nextHopOrExit: string;
  adminDistance: number;
}

export interface IosOspfNetworkStatement {
  network: string;
  wildcard: string;
  area: number;
}

export interface IosOspfPeerHint {
  neighborId: string;
  address: string;
  interfaceName: string;
  requiredArea: number;
  remoteNetwork: string;
  remotePrefix: number;
}

export interface IosOspfConfig {
  processId: number;
  routerId?: string;
  networks: IosOspfNetworkStatement[];
  passiveInterfaces: string[];
}

export interface IosAclEntry {
  action: 'permit' | 'deny';
  protocol: string;
  source: string;
  sourceWildcard?: string;
  destination?: string;
  destinationWildcard?: string;
  operator?: 'eq' | 'neq' | 'gt' | 'lt';
  port?: string;
  raw: string;
}

export interface IosAclConfig {
  idOrName: string;
  type: 'standard' | 'extended';
  entries: IosAclEntry[];
}

export interface IosNatRule {
  aclIdOrName: string;
  interfaceName: string;
  overload: boolean;
}

export interface IosLineConfig {
  range: string;
  loginLocal: boolean;
  transportInput: string[];
}

export interface IosRunningConfig {
  hostname: string;
  domainName?: string;
  sshVersion?: number;
  rsaKeyModulus?: number;
  users: Array<{ username: string; secret: string }>;
  interfaces: Record<string, IosInterfaceConfig>;
  vlans: Record<number, IosVlanConfig>;
  staticRoutes: IosStaticRoute[];
  ospf: Record<number, IosOspfConfig>;
  ospfPeerHints: IosOspfPeerHint[];
  acls: Record<string, IosAclConfig>;
  natRules: IosNatRule[];
  lines: Record<string, IosLineConfig>;
}

export interface IosDeviceState {
  deviceId: string;
  hostname: string;
  role: 'router' | 'switch' | 'pc' | 'server';
  mode: IosMode;
  activeInterface?: string;
  activeInterfaceRange?: string[];
  activeVlanId?: number;
  activeOspfProcessId?: number;
  activeLine?: string;
  activeAclName?: string;
  configDirty: boolean;
  startupSaved: boolean;
  runningConfig: IosRunningConfig;
  startupConfig: IosRunningConfig;
}

export interface IosCommandResult {
  state: IosDeviceState;
  output: string[];
  prompt: string;
  isError: boolean;
  configSaved?: boolean;
}

export interface IosAutocompleteResult {
  completed: string;
  suggestions: string[];
}

export interface LabTaskStatus {
  taskId: string;
  passed: boolean;
  detailTh?: string;
}

interface HelpEntry {
  keyword: string;
  description: string;
}

const PORT_ALIASES: Record<string, string> = {
  www: '80',
  http: '80',
  '80': '80',
  ssh: '22',
  '22': '22',
  telnet: '23',
  '23': '23',
  https: '443',
  '443': '443',
  domain: '53',
  dns: '53',
  '53': '53',
  ftp: '21',
  '21': '21',
  smtp: '25',
  '25': '25',
  snmp: '161',
  '161': '161',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function ipv4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
}

function intToIpv4(val: number): string {
  const u = val >>> 0;
  return [(u >>> 24) & 255, (u >>> 16) & 255, (u >>> 8) & 255, u & 255].join('.');
}

function maskToPrefix(mask: string): number {
  if (!isValidIpv4(mask)) return 0;
  const binary = ipv4ToInt(mask).toString(2).padStart(32, '0');
  let count = 0;
  for (const ch of binary) {
    if (ch === '1') count += 1;
    else break;
  }
  return count;
}

function matchesWildcard(ip: string, network: string, wildcard: string): boolean {
  if (!isValidIpv4(ip) || !isValidIpv4(network) || !isValidIpv4(wildcard)) {
    return false;
  }
  const ipInt = ipv4ToInt(ip);
  const netInt = ipv4ToInt(network);
  const wildInt = ipv4ToInt(wildcard);
  const compareMask = (~wildInt) >>> 0;
  return ((ipInt & compareMask) >>> 0) === ((netInt & compareMask) >>> 0);
}

function cloneRunningConfig(cfg: IosRunningConfig): IosRunningConfig {
  const interfaces: Record<string, IosInterfaceConfig> = {};
  for (const [key, iface] of Object.entries(cfg.interfaces)) {
    interfaces[key] = {
      ...iface,
      trunkAllowedVlans: iface.trunkAllowedVlans ? [...iface.trunkAllowedVlans] : undefined,
      portSecurity: iface.portSecurity
        ? {
            ...iface.portSecurity,
            learnedMacs: [...iface.portSecurity.learnedMacs],
          }
        : undefined,
    };
  }

  const vlans: Record<number, IosVlanConfig> = {};
  for (const [key, vlan] of Object.entries(cfg.vlans)) {
    vlans[Number(key)] = { ...vlan };
  }

  const ospf: Record<number, IosOspfConfig> = {};
  for (const [key, proc] of Object.entries(cfg.ospf)) {
    ospf[Number(key)] = {
      ...proc,
      networks: proc.networks.map((n) => ({ ...n })),
      passiveInterfaces: [...proc.passiveInterfaces],
    };
  }

  const acls: Record<string, IosAclConfig> = {};
  for (const [key, acl] of Object.entries(cfg.acls)) {
    acls[key] = {
      ...acl,
      entries: acl.entries.map((entry) => ({ ...entry })),
    };
  }

  const lines: Record<string, IosLineConfig> = {};
  for (const [key, line] of Object.entries(cfg.lines)) {
    lines[key] = {
      ...line,
      transportInput: [...line.transportInput],
    };
  }

  return {
    hostname: cfg.hostname,
    domainName: cfg.domainName,
    sshVersion: cfg.sshVersion,
    rsaKeyModulus: cfg.rsaKeyModulus,
    users: cfg.users.map((u) => ({ ...u })),
    interfaces,
    vlans,
    staticRoutes: cfg.staticRoutes.map((r) => ({ ...r })),
    ospf,
    ospfPeerHints: cfg.ospfPeerHints.map((h) => ({ ...h })),
    acls,
    natRules: cfg.natRules.map((r) => ({ ...r })),
    lines,
  };
}

function cloneDeviceState(state: IosDeviceState): IosDeviceState {
  return {
    ...state,
    activeInterfaceRange: state.activeInterfaceRange ? [...state.activeInterfaceRange] : undefined,
    runningConfig: cloneRunningConfig(state.runningConfig),
    startupConfig: cloneRunningConfig(state.startupConfig),
  };
}

export function normalizeInterfaceName(raw: string): string | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return null;

  const patterns: Array<{ regex: RegExp; prefix: string }> = [
    { regex: /^(?:gigabitethernet|gigabit|gig|gi|g)(\d+(?:\/\d+){1,2})$/i, prefix: 'GigabitEthernet' },
    { regex: /^(?:fastethernet|fast|fa|f)(\d+(?:\/\d+){1,2})$/i, prefix: 'FastEthernet' },
    { regex: /^(?:serial|ser|se|s)(\d+(?:\/\d+){1,2})$/i, prefix: 'Serial' },
    { regex: /^(?:vlan|vl)(\d+)$/i, prefix: 'Vlan' },
    { regex: /^(?:loopback|loop|lo)(\d+)$/i, prefix: 'Loopback' },
  ];

  for (const { regex, prefix } of patterns) {
    const match = cleaned.match(regex);
    if (match) {
      return `${prefix}${match[1]}`;
    }
  }
  return null;
}

function parseInterfaceRange(rawRange: string): string[] | null {
  const segments = rawRange
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length === 0) return null;

  const result: string[] = [];
  for (const segment of segments) {
    const compact = segment.replace(/\s+/g, '');
    const rangeMatch = compact.match(/^([a-zA-Z]+)(\d+\/)(\d+)-(\d+)$/);
    if (rangeMatch) {
      const [, rawPrefix, slotPrefix, startStr, endStr] = rangeMatch;
      const start = Number(startStr);
      const end = Number(endStr);
      if (Number.isNaN(start) || Number.isNaN(end) || end < start || end - start > 48) {
        return null;
      }
      for (let idx = start; idx <= end; idx += 1) {
        const normalized = normalizeInterfaceName(`${rawPrefix}${slotPrefix}${idx}`);
        if (!normalized) return null;
        if (!result.includes(normalized)) {
          result.push(normalized);
        }
      }
    } else {
      const single = normalizeInterfaceName(compact);
      if (!single) return null;
      if (!result.includes(single)) {
        result.push(single);
      }
    }
  }

  return result.length > 0 ? result : null;
}

function parseVlanList(raw: string): number[] | null {
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (items.length === 0) return null;

  const vlans = new Set<number>();
  for (const item of items) {
    const rangeMatch = item.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end > 4094 || end < start) return null;
      for (let v = start; v <= end; v += 1) {
        vlans.add(v);
      }
    } else if (/^\d+$/.test(item)) {
      const v = Number(item);
      if (v < 1 || v > 4094) return null;
      vlans.add(v);
    } else {
      return null;
    }
  }
  return Array.from(vlans).sort((a, b) => a - b);
}

function matchKeyword(token: string, candidates: readonly string[]): string | 'ambiguous' | null {
  const lower = token.toLowerCase();
  const exact = candidates.find((c) => c.toLowerCase() === lower);
  if (exact) return exact;

  const prefixMatches = candidates.filter((c) => c.toLowerCase().startsWith(lower));
  if (prefixMatches.length === 1) return prefixMatches[0];
  if (prefixMatches.length > 1) return 'ambiguous';
  return null;
}

function parseInitialConfig(device: LabDeviceNode): IosRunningConfig {
  const defaultInterfaces: Record<string, IosInterfaceConfig> = {};

  if (device.role === 'router') {
    for (const name of ['GigabitEthernet0/0', 'GigabitEthernet0/1', 'GigabitEthernet0/2']) {
      defaultInterfaces[name] = { name, adminUp: false, protocolUp: false };
    }
  } else if (device.role === 'switch') {
    for (const name of [
      'FastEthernet0/1',
      'FastEthernet0/2',
      'FastEthernet0/3',
      'FastEthernet0/4',
      'GigabitEthernet0/1',
      'GigabitEthernet0/2',
    ]) {
      defaultInterfaces[name] = {
        name,
        adminUp: true,
        protocolUp: true,
        switchportMode: 'access',
        accessVlan: 1,
      };
    }
    defaultInterfaces['Vlan1'] = {
      name: 'Vlan1',
      adminUp: false,
      protocolUp: false,
    };
  } else {
    defaultInterfaces['FastEthernet0/0'] = {
      name: 'FastEthernet0/0',
      adminUp: true,
      protocolUp: true,
    };
  }

  const config: IosRunningConfig = {
    hostname: device.hostname,
    users: [],
    interfaces: defaultInterfaces,
    vlans: {
      1: { id: 1, name: 'default', status: 'active' },
    },
    staticRoutes: [],
    ospf: {},
    ospfPeerHints: [],
    acls: {},
    natRules: [],
    lines: {
      'vty 0 4': { range: 'vty 0 4', loginLocal: false, transportInput: ['telnet', 'ssh'] },
    },
  };

  const init = device.initialConfig;
  if (!isRecord(init)) {
    return config;
  }

  if (typeof init.domainName === 'string') {
    config.domainName = init.domainName;
  }
  if (typeof init.sshVersion === 'number') {
    config.sshVersion = init.sshVersion;
  }
  if (typeof init.rsaKeyModulus === 'number') {
    config.rsaKeyModulus = init.rsaKeyModulus;
  }

  if (isRecord(init.interfaces)) {
    for (const [rawName, rawIface] of Object.entries(init.interfaces)) {
      if (!isRecord(rawIface)) continue;
      const name = normalizeInterfaceName(rawName) ?? rawName;
      const existing = config.interfaces[name] ?? {
        name,
        adminUp: device.role === 'switch' && !name.startsWith('Vlan'),
        protocolUp: device.role === 'switch' && !name.startsWith('Vlan'),
      };
      const adminUp = typeof rawIface.adminUp === 'boolean' ? rawIface.adminUp : existing.adminUp;
      const protocolUp =
        typeof rawIface.protocolUp === 'boolean' ? rawIface.protocolUp : adminUp;
      const switchportMode =
        rawIface.switchportMode === 'access' || rawIface.switchportMode === 'trunk'
          ? rawIface.switchportMode
          : existing.switchportMode;
      const natRole =
        rawIface.natRole === 'inside' || rawIface.natRole === 'outside'
          ? rawIface.natRole
          : existing.natRole;

      const trunkAllowedVlans = Array.isArray(rawIface.trunkAllowedVlans)
        ? rawIface.trunkAllowedVlans.filter((v): v is number => typeof v === 'number')
        : existing.trunkAllowedVlans;

      config.interfaces[name] = {
        ...existing,
        name,
        ipAddress: typeof rawIface.ipAddress === 'string' ? rawIface.ipAddress : existing.ipAddress,
        subnetMask:
          typeof rawIface.subnetMask === 'string' ? rawIface.subnetMask : existing.subnetMask,
        adminUp,
        protocolUp,
        description:
          typeof rawIface.description === 'string' ? rawIface.description : existing.description,
        switchportMode,
        accessVlan:
          typeof rawIface.accessVlan === 'number' ? rawIface.accessVlan : existing.accessVlan,
        trunkAllowedVlans,
        trunkNativeVlan:
          typeof rawIface.trunkNativeVlan === 'number'
            ? rawIface.trunkNativeVlan
            : existing.trunkNativeVlan,
        natRole,
        accessGroupIn:
          typeof rawIface.accessGroupIn === 'string'
            ? rawIface.accessGroupIn
            : existing.accessGroupIn,
        accessGroupOut:
          typeof rawIface.accessGroupOut === 'string'
            ? rawIface.accessGroupOut
            : existing.accessGroupOut,
      };
    }
  }

  if (Array.isArray(init.vlans)) {
    for (const rawVlan of init.vlans) {
      if (!isRecord(rawVlan)) continue;
      if (typeof rawVlan.id === 'number' && typeof rawVlan.name === 'string') {
        config.vlans[rawVlan.id] = {
          id: rawVlan.id,
          name: rawVlan.name,
          status: 'active',
        };
      }
    }
  }

  if (Array.isArray(init.ospfPeerHints)) {
    for (const rawHint of init.ospfPeerHints) {
      if (!isRecord(rawHint)) continue;
      if (
        typeof rawHint.neighborId === 'string' &&
        typeof rawHint.address === 'string' &&
        typeof rawHint.interfaceName === 'string' &&
        typeof rawHint.requiredArea === 'number' &&
        typeof rawHint.remoteNetwork === 'string' &&
        typeof rawHint.remotePrefix === 'number'
      ) {
        config.ospfPeerHints.push({
          neighborId: rawHint.neighborId,
          address: rawHint.address,
          interfaceName: normalizeInterfaceName(rawHint.interfaceName) ?? rawHint.interfaceName,
          requiredArea: rawHint.requiredArea,
          remoteNetwork: rawHint.remoteNetwork,
          remotePrefix: rawHint.remotePrefix,
        });
      }
    }
  }

  return config;
}

export function createDeviceState(device: LabDeviceNode): IosDeviceState {
  const initialRunning = parseInitialConfig(device);
  return {
    deviceId: device.id,
    hostname: device.hostname,
    role: device.role,
    mode: 'user',
    configDirty: false,
    startupSaved: false,
    runningConfig: initialRunning,
    startupConfig: cloneRunningConfig(initialRunning),
  };
}

export function createLabSession(lab: LabScenario): Record<string, IosDeviceState> {
  const session: Record<string, IosDeviceState> = {};
  for (const device of lab.devices) {
    session[device.id] = createDeviceState(device);
  }
  return session;
}

export function getIosPrompt(state: IosDeviceState): string {
  switch (state.mode) {
    case 'user':
      return `${state.hostname}>`;
    case 'privileged':
      return `${state.hostname}#`;
    case 'global':
      if (state.activeAclName) {
        const acl = state.runningConfig.acls[state.activeAclName];
        const tag = acl?.type === 'standard' ? 'config-std-nacl' : 'config-ext-nacl';
        return `${state.hostname}(${tag})#`;
      }
      return `${state.hostname}(config)#`;
    case 'interface':
      return state.activeInterfaceRange && state.activeInterfaceRange.length > 1
        ? `${state.hostname}(config-if-range)#`
        : `${state.hostname}(config-if)#`;
    case 'vlan':
      return `${state.hostname}(config-vlan)#`;
    case 'router':
      return `${state.hostname}(config-router)#`;
    case 'line':
      return `${state.hostname}(config-line)#`;
  }
}

function getActiveOspfNeighbors(cfg: IosRunningConfig): Array<{
  neighborId: string;
  priority: number;
  state: string;
  deadTime: string;
  address: string;
  interfaceName: string;
  remoteNetwork: string;
  remotePrefix: number;
}> {
  const neighbors: Array<{
    neighborId: string;
    priority: number;
    state: string;
    deadTime: string;
    address: string;
    interfaceName: string;
    remoteNetwork: string;
    remotePrefix: number;
  }> = [];

  const processes = Object.values(cfg.ospf);
  if (processes.length === 0 || cfg.ospfPeerHints.length === 0) {
    return neighbors;
  }

  for (const hint of cfg.ospfPeerHints) {
    const iface = cfg.interfaces[hint.interfaceName];
    if (!iface || !iface.adminUp || !iface.ipAddress) continue;

    for (const proc of processes) {
      const isPassive =
        proc.passiveInterfaces.includes('default') ||
        proc.passiveInterfaces.includes(iface.name);
      if (isPassive) continue;

      const matched = proc.networks.some(
        (net) =>
          net.area === hint.requiredArea &&
          matchesWildcard(iface.ipAddress as string, net.network, net.wildcard),
      );
      if (matched) {
        neighbors.push({
          neighborId: hint.neighborId,
          priority: 1,
          state: 'FULL/DR',
          deadTime: '00:00:34',
          address: hint.address,
          interfaceName: iface.name,
          remoteNetwork: hint.remoteNetwork,
          remotePrefix: hint.remotePrefix,
        });
        break;
      }
    }
  }

  return neighbors;
}

function renderRunningConfig(cfg: IosRunningConfig): string[] {
  const lines: string[] = [
    'Building configuration...',
    '',
    'Current configuration:',
    '!',
    `hostname ${cfg.hostname}`,
    '!',
  ];

  if (cfg.domainName) {
    lines.push(`ip domain-name ${cfg.domainName}`);
  }
  if (cfg.sshVersion) {
    lines.push(`ip ssh version ${cfg.sshVersion}`);
  }
  for (const user of cfg.users) {
    lines.push(`username ${user.username} secret 5 $1$mERr$***${user.secret.slice(0, 2)}***`);
  }
  if (cfg.domainName || cfg.sshVersion || cfg.users.length > 0) {
    lines.push('!');
  }

  const vlanIds = Object.keys(cfg.vlans)
    .map(Number)
    .filter((id) => id !== 1)
    .sort((a, b) => a - b);
  for (const id of vlanIds) {
    const vlan = cfg.vlans[id];
    lines.push(`vlan ${vlan.id}`);
    lines.push(` name ${vlan.name}`);
    lines.push('!');
  }

  const ifaceNames = Object.keys(cfg.interfaces).sort();
  for (const name of ifaceNames) {
    const iface = cfg.interfaces[name];
    lines.push(`interface ${iface.name}`);
    if (iface.description) {
      lines.push(` description ${iface.description}`);
    }
    if (iface.switchportMode === 'access') {
      lines.push(' switchport mode access');
      if (iface.accessVlan && iface.accessVlan !== 1) {
        lines.push(` switchport access vlan ${iface.accessVlan}`);
      }
    } else if (iface.switchportMode === 'trunk') {
      lines.push(' switchport mode trunk');
      if (iface.trunkNativeVlan && iface.trunkNativeVlan !== 1) {
        lines.push(` switchport trunk native vlan ${iface.trunkNativeVlan}`);
      }
      if (iface.trunkAllowedVlans && iface.trunkAllowedVlans.length > 0) {
        lines.push(` switchport trunk allowed vlan ${iface.trunkAllowedVlans.join(',')}`);
      }
    }
    if (iface.portSecurity) {
      if (iface.portSecurity.enabled) {
        lines.push(' switchport port-security');
      }
      if (iface.portSecurity.maximum !== 1) {
        lines.push(` switchport port-security maximum ${iface.portSecurity.maximum}`);
      }
      if (iface.portSecurity.macAddressSticky) {
        lines.push(' switchport port-security mac-address sticky');
      }
      if (iface.portSecurity.violation !== 'shutdown') {
        lines.push(` switchport port-security violation ${iface.portSecurity.violation}`);
      }
    }
    if (iface.ipAddress && iface.subnetMask) {
      lines.push(` ip address ${iface.ipAddress} ${iface.subnetMask}`);
    }
    if (iface.accessGroupIn) {
      lines.push(` ip access-group ${iface.accessGroupIn} in`);
    }
    if (iface.accessGroupOut) {
      lines.push(` ip access-group ${iface.accessGroupOut} out`);
    }
    if (iface.natRole) {
      lines.push(` ip nat ${iface.natRole}`);
    }
    if (!iface.adminUp) {
      lines.push(' shutdown');
    }
    lines.push('!');
  }

  const ospfProcesses = Object.values(cfg.ospf).sort((a, b) => a.processId - b.processId);
  for (const proc of ospfProcesses) {
    lines.push(`router ospf ${proc.processId}`);
    if (proc.routerId) {
      lines.push(` router-id ${proc.routerId}`);
    }
    for (const passive of proc.passiveInterfaces) {
      lines.push(` passive-interface ${passive}`);
    }
    for (const net of proc.networks) {
      lines.push(` network ${net.network} ${net.wildcard} area ${net.area}`);
    }
    lines.push('!');
  }

  for (const rule of cfg.natRules) {
    lines.push(
      `ip nat inside source list ${rule.aclIdOrName} interface ${rule.interfaceName}${
        rule.overload ? ' overload' : ''
      }`,
    );
  }

  for (const route of cfg.staticRoutes) {
    const adSuffix = route.adminDistance !== 1 ? ` ${route.adminDistance}` : '';
    lines.push(`ip route ${route.network} ${route.mask} ${route.nextHopOrExit}${adSuffix}`);
  }
  if (cfg.natRules.length > 0 || cfg.staticRoutes.length > 0) {
    lines.push('!');
  }

  for (const acl of Object.values(cfg.acls)) {
    if (/^\d+$/.test(acl.idOrName)) {
      for (const entry of acl.entries) {
        lines.push(`access-list ${acl.idOrName} ${entry.raw}`);
      }
    } else {
      lines.push(`ip access-list ${acl.type} ${acl.idOrName}`);
      for (const entry of acl.entries) {
        lines.push(` ${entry.raw}`);
      }
    }
    lines.push('!');
  }

  for (const line of Object.values(cfg.lines)) {
    lines.push(`line ${line.range}`);
    if (line.loginLocal) {
      lines.push(' login local');
    }
    if (line.transportInput.length > 0) {
      lines.push(` transport input ${line.transportInput.join(' ')}`);
    }
    lines.push('!');
  }

  lines.push('end');
  return lines;
}

function renderShowIpInterfaceBrief(cfg: IosRunningConfig): string[] {
  const header = `${'Interface'.padEnd(23)}${'IP-Address'.padEnd(16)}${'OK?'.padEnd(5)}${'Method'.padEnd(8)}${'Status'.padEnd(23)}Protocol`;
  const rows = [header];
  for (const name of Object.keys(cfg.interfaces).sort()) {
    const iface = cfg.interfaces[name];
    const ip = iface.ipAddress ?? 'unassigned';
    const method = iface.ipAddress ? 'manual' : 'unset';
    const status = iface.adminUp ? 'up' : 'administratively down';
    const proto = iface.adminUp && iface.protocolUp ? 'up' : 'down';
    rows.push(
      `${iface.name.padEnd(23)}${ip.padEnd(16)}${'YES'.padEnd(5)}${method.padEnd(8)}${status.padEnd(23)}${proto}`,
    );
  }
  return rows;
}

function renderShowVlanBrief(cfg: IosRunningConfig): string[] {
  const rows: string[] = [
    'VLAN Name                             Status    Ports',
    '---- -------------------------------- --------- -------------------------------',
  ];

  const vlanIds = Object.keys(cfg.vlans)
    .map(Number)
    .sort((a, b) => a - b);

  for (const id of vlanIds) {
    const vlan = cfg.vlans[id];
    const memberPorts = Object.values(cfg.interfaces)
      .filter((i) => i.switchportMode === 'access' && (i.accessVlan ?? 1) === id)
      .map((i) => i.name.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi'))
      .sort();
    rows.push(
      `${String(vlan.id).padEnd(5)}${vlan.name.padEnd(33)}${vlan.status.padEnd(10)}${memberPorts.join(', ')}`,
    );
  }
  return rows;
}

function renderShowInterfacesTrunk(cfg: IosRunningConfig): string[] {
  const trunks = Object.values(cfg.interfaces).filter((i) => i.switchportMode === 'trunk');
  if (trunks.length === 0) {
    return ['% No active trunk ports configured.'];
  }
  const rows: string[] = [
    'Port        Mode         Encapsulation  Status        Native vlan',
  ];
  for (const t of trunks) {
    const shortName = t.name.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi');
    rows.push(
      `${shortName.padEnd(12)}${'on'.padEnd(13)}${'802.1q'.padEnd(15)}${'trunking'.padEnd(14)}${t.trunkNativeVlan ?? 1}`,
    );
  }
  rows.push('');
  rows.push('Port        Vlans allowed on trunk');
  for (const t of trunks) {
    const shortName = t.name.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi');
    const allowed =
      t.trunkAllowedVlans && t.trunkAllowedVlans.length > 0
        ? t.trunkAllowedVlans.join(',')
        : '1-4094';
    rows.push(`${shortName.padEnd(12)}${allowed}`);
  }
  return rows;
}

function renderShowIpRoute(cfg: IosRunningConfig): string[] {
  const rows: string[] = [
    'Codes: L - local, C - connected, S - static, O - OSPF',
    '       * - candidate default',
    '',
  ];

  const defaultRoute = cfg.staticRoutes.find(
    (r) => r.network === '0.0.0.0' && r.mask === '0.0.0.0',
  );
  rows.push(
    defaultRoute
      ? `Gateway of last resort is ${defaultRoute.nextHopOrExit} to network 0.0.0.0`
      : 'Gateway of last resort is not set',
  );
  rows.push('');

  for (const iface of Object.values(cfg.interfaces)) {
    if (!iface.adminUp || !iface.ipAddress || !iface.subnetMask) continue;
    const prefix = maskToPrefix(iface.subnetMask);
    const netInt = (ipv4ToInt(iface.ipAddress) & ipv4ToInt(iface.subnetMask)) >>> 0;
    const netStr = intToIpv4(netInt);
    rows.push(`C    ${netStr}/${prefix} is directly connected, ${iface.name}`);
    rows.push(`L    ${iface.ipAddress}/32 is directly connected, ${iface.name}`);
  }

  for (const route of cfg.staticRoutes) {
    const prefix = maskToPrefix(route.mask);
    const isDefault = route.network === '0.0.0.0' && route.mask === '0.0.0.0';
    const code = isDefault ? 'S*  ' : 'S   ';
    const via = isValidIpv4(route.nextHopOrExit)
      ? `[${route.adminDistance}/0] via ${route.nextHopOrExit}`
      : `is directly connected, ${route.nextHopOrExit}`;
    rows.push(`${code} ${route.network}/${prefix} ${via}`);
  }

  for (const nbr of getActiveOspfNeighbors(cfg)) {
    rows.push(
      `O    ${nbr.remoteNetwork}/${nbr.remotePrefix} [110/2] via ${nbr.address}, 00:01:12, ${nbr.interfaceName}`,
    );
  }

  return rows;
}

function renderShowIpOspfNeighbor(cfg: IosRunningConfig): string[] {
  const neighbors = getActiveOspfNeighbors(cfg);
  if (neighbors.length === 0) {
    return ['% No active OSPF neighbors found. Check OSPF network statements, Area ID, and passive-interface settings.'];
  }
  const rows = [
    'Neighbor ID     Pri   State           Dead Time   Address         Interface',
  ];
  for (const n of neighbors) {
    rows.push(
      `${n.neighborId.padEnd(16)}${String(n.priority).padEnd(6)}${n.state.padEnd(16)}${n.deadTime.padEnd(12)}${n.address.padEnd(16)}${n.interfaceName}`,
    );
  }
  return rows;
}

function renderShowAccessLists(cfg: IosRunningConfig): string[] {
  const acls = Object.values(cfg.acls);
  if (acls.length === 0) {
    return ['% No IP access lists configured.'];
  }
  const rows: string[] = [];
  for (const acl of acls) {
    const title =
      acl.type === 'standard'
        ? `Standard IP access list ${acl.idOrName}`
        : `Extended IP access list ${acl.idOrName}`;
    rows.push(title);
    acl.entries.forEach((entry, idx) => {
      rows.push(`    ${(idx + 1) * 10} ${entry.raw}`);
    });
  }
  return rows;
}

function renderShowIpNatTranslations(cfg: IosRunningConfig): string[] {
  const insideIface = Object.values(cfg.interfaces).find((i) => i.natRole === 'inside' && i.adminUp);
  const outsideIface = Object.values(cfg.interfaces).find(
    (i) => i.natRole === 'outside' && i.adminUp && i.ipAddress,
  );
  const validRule = cfg.natRules.find(
    (rule) =>
      rule.overload &&
      outsideIface &&
      rule.interfaceName === outsideIface.name &&
      cfg.acls[rule.aclIdOrName] !== undefined &&
      cfg.acls[rule.aclIdOrName].entries.some((e) => e.action === 'permit'),
  );

  if (!insideIface || !outsideIface || !outsideIface.ipAddress || !validRule) {
    return ['% No active NAT translations. Ensure inside/outside interfaces, ACL, and overload rule are configured.'];
  }

  const insidePrefix = insideIface.ipAddress
    ? insideIface.ipAddress.split('.').slice(0, 3).join('.')
    : '192.168.100';

  return [
    'Pro  Inside global         Inside local          Outside local         Outside global',
    `tcp  ${outsideIface.ipAddress}:1025`.padEnd(27) +
      `${insidePrefix}.25:51422`.padEnd(22) +
      '8.8.8.8:443'.padEnd(22) +
      '8.8.8.8:443',
    `icmp ${outsideIface.ipAddress}:1026`.padEnd(27) +
      `${insidePrefix}.25:1`.padEnd(22) +
      '1.1.1.1:1'.padEnd(22) +
      '1.1.1.1:1',
  ];
}

function renderShowPortSecurity(cfg: IosRunningConfig, ifaceFilter?: string): string[] {
  if (ifaceFilter) {
    const normalized = normalizeInterfaceName(ifaceFilter);
    const iface = normalized ? cfg.interfaces[normalized] : undefined;
    if (!iface) {
      return [`% Invalid interface: ${ifaceFilter}`];
    }
    const ps = iface.portSecurity;
    return [
      `Port Security              : ${ps?.enabled ? 'Enabled' : 'Disabled'}`,
      `Port Status                : ${ps?.enabled ? 'Secure-up' : 'Secure-down'}`,
      `Violation Mode             : ${ps ? ps.violation.charAt(0).toUpperCase() + ps.violation.slice(1) : 'Shutdown'}`,
      `Maximum MAC Addresses      : ${ps?.maximum ?? 1}`,
      `Total MAC Addresses        : ${ps?.enabled ? 1 : 0}`,
      `Sticky MAC Addresses       : ${ps?.macAddressSticky ? 1 : 0}`,
      `Security Violation Count   : 0`,
    ];
  }

  const secured = Object.values(cfg.interfaces).filter((i) => i.portSecurity?.enabled);
  const rows = [
    'Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action',
    '                (Count)       (Count)          (Count)',
    '---------------------------------------------------------------------------',
  ];
  for (const iface of secured) {
    const ps = iface.portSecurity as IosPortSecurityConfig;
    const shortName = iface.name.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi');
    rows.push(
      `${shortName.padEnd(13)}${String(ps.maximum).padEnd(15)}${'1'.padEnd(13)}${'0'.padEnd(19)}${ps.violation}`,
    );
  }
  return rows;
}

function renderShowIpSsh(cfg: IosRunningConfig): string[] {
  const enabled = Boolean(cfg.domainName && cfg.rsaKeyModulus);
  return [
    `SSH ${enabled ? 'Enabled' : 'Disabled'} - version ${cfg.sshVersion ?? 1.99}`,
    'Authentication timeout: 120 secs; Authentication retries: 3',
    `RSA Key Modulus: ${cfg.rsaKeyModulus ? `${cfg.rsaKeyModulus} bits` : 'Not generated'}`,
  ];
}

function parseAclEntry(type: 'standard' | 'extended', tokens: string[]): IosAclEntry | null {
  if (tokens.length < 2) return null;
  const actionMatch = matchKeyword(tokens[0], ['permit', 'deny']);
  if (actionMatch !== 'permit' && actionMatch !== 'deny') return null;

  if (type === 'standard') {
    const rest = tokens.slice(1);
    if (rest[0].toLowerCase() === 'any' && rest.length === 1) {
      return {
        action: actionMatch,
        protocol: 'standard',
        source: 'any',
        raw: `${actionMatch} any`,
      };
    }
    if (rest[0].toLowerCase() === 'host' && rest.length === 2 && isValidIpv4(rest[1])) {
      return {
        action: actionMatch,
        protocol: 'standard',
        source: rest[1],
        sourceWildcard: '0.0.0.0',
        raw: `${actionMatch} host ${rest[1]}`,
      };
    }
    if (isValidIpv4(rest[0])) {
      if (rest.length === 1) {
        return {
          action: actionMatch,
          protocol: 'standard',
          source: rest[0],
          sourceWildcard: '0.0.0.0',
          raw: `${actionMatch} ${rest[0]}`,
        };
      }
      if (rest.length === 2 && isValidIpv4(rest[1])) {
        return {
          action: actionMatch,
          protocol: 'standard',
          source: rest[0],
          sourceWildcard: rest[1],
          raw: `${actionMatch} ${rest[0]} ${rest[1]}`,
        };
      }
    }
    return null;
  }

  // Extended ACL: <permit|deny> <protocol> <src> <dst> [eq <port>]
  if (tokens.length < 4) return null;
  const protoMatch = matchKeyword(tokens[1], ['ip', 'tcp', 'udp', 'icmp']);
  if (!protoMatch || protoMatch === 'ambiguous') return null;

  let cursor = 2;
  let source = '';
  let sourceWildcard: string | undefined;

  if (tokens[cursor]?.toLowerCase() === 'any') {
    source = 'any';
    cursor += 1;
  } else if (tokens[cursor]?.toLowerCase() === 'host' && tokens[cursor + 1] && isValidIpv4(tokens[cursor + 1])) {
    source = tokens[cursor + 1];
    sourceWildcard = '0.0.0.0';
    cursor += 2;
  } else if (
    tokens[cursor] &&
    isValidIpv4(tokens[cursor]) &&
    tokens[cursor + 1] &&
    isValidIpv4(tokens[cursor + 1])
  ) {
    source = tokens[cursor];
    sourceWildcard = tokens[cursor + 1];
    cursor += 2;
  } else {
    return null;
  }

  let destination = '';
  let destinationWildcard: string | undefined;

  if (tokens[cursor]?.toLowerCase() === 'any') {
    destination = 'any';
    cursor += 1;
  } else if (tokens[cursor]?.toLowerCase() === 'host' && tokens[cursor + 1] && isValidIpv4(tokens[cursor + 1])) {
    destination = tokens[cursor + 1];
    destinationWildcard = '0.0.0.0';
    cursor += 2;
  } else if (
    tokens[cursor] &&
    isValidIpv4(tokens[cursor]) &&
    tokens[cursor + 1] &&
    isValidIpv4(tokens[cursor + 1])
  ) {
    destination = tokens[cursor];
    destinationWildcard = tokens[cursor + 1];
    cursor += 2;
  } else {
    return null;
  }

  let operator: 'eq' | 'neq' | 'gt' | 'lt' | undefined;
  let port: string | undefined;

  if (cursor < tokens.length) {
    const op = tokens[cursor].toLowerCase();
    if (op === 'eq' || op === 'neq' || op === 'gt' || op === 'lt') {
      const rawPort = tokens[cursor + 1]?.toLowerCase();
      if (!rawPort) return null;
      const canonicalPort = PORT_ALIASES[rawPort] ?? (/^\d+$/.test(rawPort) ? rawPort : null);
      if (!canonicalPort) return null;
      operator = op;
      port = canonicalPort;
      cursor += 2;
    } else {
      return null;
    }
  }

  if (cursor !== tokens.length) return null;

  const srcText =
    source === 'any'
      ? 'any'
      : sourceWildcard === '0.0.0.0'
        ? `host ${source}`
        : `${source} ${sourceWildcard}`;
  const dstText =
    destination === 'any'
      ? 'any'
      : destinationWildcard === '0.0.0.0'
        ? `host ${destination}`
        : `${destination} ${destinationWildcard}`;
  const portText = operator && port ? ` ${operator} ${port}` : '';

  return {
    action: actionMatch,
    protocol: protoMatch,
    source,
    sourceWildcard,
    destination,
    destinationWildcard,
    operator,
    port,
    raw: `${actionMatch} ${protoMatch} ${srcText} ${dstText}${portText}`,
  };
}

function makeResult(
  state: IosDeviceState,
  output: string[],
  isError = false,
  configSaved?: boolean,
): IosCommandResult {
  return {
    state,
    output,
    prompt: getIosPrompt(state),
    isError,
    ...(configSaved ? { configSaved } : {}),
  };
}

function invalidInputError(state: IosDeviceState, detail?: string): IosCommandResult {
  const lines = detail
    ? [detail, "% Invalid input detected at '^' marker."]
    : ["% Invalid input detected at '^' marker."];
  return makeResult(state, lines, true);
}

function incompleteCommandError(state: IosDeviceState): IosCommandResult {
  return makeResult(state, ['% Incomplete command.'], true);
}

function markDirty(state: IosDeviceState): void {
  state.configDirty = true;
  state.startupSaved = false;
}

function executeShowCommand(state: IosDeviceState, args: string[]): IosCommandResult {
  if (args.length === 0) {
    return incompleteCommandError(state);
  }

  const first = matchKeyword(args[0], [
    'running-config',
    'startup-config',
    'ip',
    'vlan',
    'interfaces',
    'access-lists',
    'port-security',
    'version',
  ]);

  if (first === 'ambiguous') {
    return makeResult(state, [`% Ambiguous command: "show ${args.join(' ')}"`], true);
  }
  if (!first) {
    return invalidInputError(state);
  }

  if (first === 'running-config') {
    return makeResult(state, renderRunningConfig(state.runningConfig));
  }
  if (first === 'startup-config') {
    if (!state.startupSaved) {
      return makeResult(state, ['startup-config is not present (run copy running-config startup-config to save).']);
    }
    return makeResult(state, renderRunningConfig(state.startupConfig));
  }
  if (first === 'version') {
    return makeResult(state, [
      'Cisco IOS Software, CCNA 200-301 v1.1 Simulator Image, Version 15.2(7)E',
      `System hostname: ${state.hostname} (${state.role.toUpperCase()})`,
      'Configuration register is 0x2102',
    ]);
  }
  if (first === 'vlan') {
    if (args.length === 1 || matchKeyword(args[1], ['brief']) === 'brief') {
      return makeResult(state, renderShowVlanBrief(state.runningConfig));
    }
    return invalidInputError(state);
  }
  if (first === 'interfaces') {
    if (args.length >= 2 && matchKeyword(args[1], ['trunk']) === 'trunk') {
      return makeResult(state, renderShowInterfacesTrunk(state.runningConfig));
    }
    return makeResult(state, renderShowIpInterfaceBrief(state.runningConfig));
  }
  if (first === 'access-lists') {
    return makeResult(state, renderShowAccessLists(state.runningConfig));
  }
  if (first === 'port-security') {
    if (args.length === 1) {
      return makeResult(state, renderShowPortSecurity(state.runningConfig));
    }
    if (matchKeyword(args[1], ['interface']) === 'interface') {
      if (args.length < 3) return incompleteCommandError(state);
      return makeResult(state, renderShowPortSecurity(state.runningConfig, args.slice(2).join('')));
    }
    return invalidInputError(state);
  }
  if (first === 'ip') {
    if (args.length < 2) return incompleteCommandError(state);
    const second = matchKeyword(args[1], ['interface', 'route', 'ospf', 'nat', 'ssh', 'protocols']);
    if (second === 'ambiguous') {
      return makeResult(state, [`% Ambiguous command: "show ip ${args.slice(1).join(' ')}"`], true);
    }
    if (!second) return invalidInputError(state);

    if (second === 'interface') {
      if (args.length < 3) return incompleteCommandError(state);
      if (matchKeyword(args[2], ['brief']) === 'brief') {
        return makeResult(state, renderShowIpInterfaceBrief(state.runningConfig));
      }
      return invalidInputError(state);
    }
    if (second === 'route') {
      return makeResult(state, renderShowIpRoute(state.runningConfig));
    }
    if (second === 'ssh') {
      return makeResult(state, renderShowIpSsh(state.runningConfig));
    }
    if (second === 'protocols') {
      const procs = Object.values(state.runningConfig.ospf);
      if (procs.length === 0) {
        return makeResult(state, ['% No dynamic routing protocols configured.']);
      }
      const lines: string[] = [];
      for (const p of procs) {
        lines.push(`Routing Protocol is "ospf ${p.processId}"`);
        lines.push(`  Router ID ${p.routerId ?? 'auto'}`);
        lines.push(`  Passive Interface(s): ${p.passiveInterfaces.join(', ') || 'None'}`);
        lines.push('  Routing for Networks:');
        for (const n of p.networks) {
          lines.push(`    ${n.network} ${n.wildcard} area ${n.area}`);
        }
      }
      return makeResult(state, lines);
    }
    if (second === 'ospf') {
      if (args.length < 3) return incompleteCommandError(state);
      const third = matchKeyword(args[2], ['neighbor', 'interface']);
      if (third === 'neighbor') {
        return makeResult(state, renderShowIpOspfNeighbor(state.runningConfig));
      }
      if (third === 'interface') {
        const procs = Object.values(state.runningConfig.ospf);
        if (procs.length === 0) return makeResult(state, ['% OSPF not enabled.']);
        const out = procs.flatMap((p) =>
          p.networks.map((n) => `OSPF ${p.processId} network ${n.network} ${n.wildcard} area ${n.area}`),
        );
        return makeResult(state, out.length > 0 ? out : ['% No OSPF networks configured.']);
      }
      return invalidInputError(state);
    }
    if (second === 'nat') {
      if (args.length < 3) return incompleteCommandError(state);
      const third = matchKeyword(args[2], ['translations', 'statistics']);
      if (third === 'translations') {
        return makeResult(state, renderShowIpNatTranslations(state.runningConfig));
      }
      if (third === 'statistics') {
        const insideList = Object.values(state.runningConfig.interfaces)
          .filter((i) => i.natRole === 'inside')
          .map((i) => i.name);
        const outsideList = Object.values(state.runningConfig.interfaces)
          .filter((i) => i.natRole === 'outside')
          .map((i) => i.name);
        return makeResult(state, [
          `Outside interfaces: ${outsideList.join(', ') || 'None'}`,
          `Inside interfaces:  ${insideList.join(', ') || 'None'}`,
          `NAT Overload rules: ${state.runningConfig.natRules.length}`,
        ]);
      }
      return invalidInputError(state);
    }
  }

  return invalidInputError(state);
}

function executePrivilegedAction(state: IosDeviceState, tokens: string[]): IosCommandResult {
  const cmd = matchKeyword(tokens[0], [
    'show',
    'configure',
    'write',
    'copy',
    'ping',
    'disable',
    'exit',
  ]);

  if (cmd === 'ambiguous') {
    return makeResult(state, [`% Ambiguous command: "${tokens[0]}"`], true);
  }
  if (!cmd) {
    return invalidInputError(state);
  }

  if (cmd === 'show') {
    return executeShowCommand(state, tokens.slice(1));
  }

  if (cmd === 'configure') {
    if (tokens.length === 1) {
      return incompleteCommandError(state);
    }
    if (matchKeyword(tokens[1], ['terminal']) === 'terminal') {
      state.mode = 'global';
      state.activeAclName = undefined;
      return makeResult(state, ['Enter configuration commands, one per line.  End with CNTL/Z.']);
    }
    return invalidInputError(state);
  }

  if (cmd === 'write') {
    if (tokens.length === 1 || matchKeyword(tokens[1], ['memory']) === 'memory') {
      state.startupConfig = cloneRunningConfig(state.runningConfig);
      state.configDirty = false;
      state.startupSaved = true;
      return makeResult(state, ['Building configuration...', '[OK]'], false, true);
    }
    return invalidInputError(state);
  }

  if (cmd === 'copy') {
    if (tokens.length < 3) {
      return incompleteCommandError(state);
    }
    const src = matchKeyword(tokens[1], ['running-config']);
    const dst = matchKeyword(tokens[2], ['startup-config']);
    if (src === 'running-config' && dst === 'startup-config') {
      state.startupConfig = cloneRunningConfig(state.runningConfig);
      state.configDirty = false;
      state.startupSaved = true;
      return makeResult(
        state,
        ['Destination filename [startup-config]? ', 'Building configuration...', '[OK]'],
        false,
        true,
      );
    }
    return invalidInputError(state);
  }

  if (cmd === 'ping') {
    if (tokens.length < 2 || !isValidIpv4(tokens[1])) {
      return incompleteCommandError(state);
    }
    return makeResult(state, [
      `Type escape sequence to abort.`,
      `Sending 5, 100-byte ICMP Echos to ${tokens[1]}, timeout is 2 seconds:`,
      '!!!!!',
      'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms',
    ]);
  }

  if (cmd === 'disable' || cmd === 'exit') {
    state.mode = 'user';
    return makeResult(state, []);
  }

  return invalidInputError(state);
}

function getTargetInterfaces(state: IosDeviceState): IosInterfaceConfig[] {
  const names =
    state.activeInterfaceRange && state.activeInterfaceRange.length > 0
      ? state.activeInterfaceRange
      : state.activeInterface
        ? [state.activeInterface]
        : [];
  const list: IosInterfaceConfig[] = [];
  for (const name of names) {
    if (!state.runningConfig.interfaces[name]) {
      state.runningConfig.interfaces[name] = {
        name,
        adminUp: state.role === 'switch' && !name.startsWith('Vlan'),
        protocolUp: state.role === 'switch' && !name.startsWith('Vlan'),
      };
    }
    list.push(state.runningConfig.interfaces[name]);
  }
  return list;
}

function executeInterfaceCommand(state: IosDeviceState, tokens: string[]): IosCommandResult {
  const targets = getTargetInterfaces(state);
  if (targets.length === 0) {
    return invalidInputError(state);
  }

  const cmd = matchKeyword(tokens[0], [
    'ip',
    'switchport',
    'shutdown',
    'no',
    'description',
    'interface',
    'exit',
    'end',
  ]);

  if (cmd === 'ambiguous') {
    return makeResult(state, [`% Ambiguous command: "${tokens[0]}"`], true);
  }
  if (!cmd) {
    return invalidInputError(state);
  }

  if (cmd === 'interface') {
    state.mode = 'global';
    state.activeInterface = undefined;
    state.activeInterfaceRange = undefined;
    return executeGlobalCommand(state, tokens);
  }

  if (cmd === 'exit') {
    state.mode = 'global';
    state.activeInterface = undefined;
    state.activeInterfaceRange = undefined;
    return makeResult(state, []);
  }
  if (cmd === 'end') {
    state.mode = 'privileged';
    state.activeInterface = undefined;
    state.activeInterfaceRange = undefined;
    return makeResult(state, []);
  }

  if (cmd === 'description') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const desc = tokens.slice(1).join(' ');
    for (const iface of targets) {
      iface.description = desc;
    }
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'shutdown') {
    const out: string[] = [];
    for (const iface of targets) {
      iface.adminUp = false;
      iface.protocolUp = false;
      out.push(`%LINK-5-CHANGED: Interface ${iface.name}, changed state to administratively down`);
    }
    markDirty(state);
    return makeResult(state, out);
  }

  if (cmd === 'no') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const sub = matchKeyword(tokens[1], ['shutdown', 'ip', 'switchport']);
    if (sub === 'shutdown') {
      const out: string[] = [];
      for (const iface of targets) {
        iface.adminUp = true;
        iface.protocolUp = true;
        out.push(`%LINK-3-UPDOWN: Interface ${iface.name}, changed state to up`);
        out.push(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${iface.name}, changed state to up`);
      }
      markDirty(state);
      return makeResult(state, out);
    }
    if (sub === 'ip') {
      if (tokens.length < 3) return incompleteCommandError(state);
      const ipSub = matchKeyword(tokens[2], ['address', 'nat', 'access-group']);
      if (ipSub === 'address') {
        for (const iface of targets) {
          iface.ipAddress = undefined;
          iface.subnetMask = undefined;
        }
        markDirty(state);
        return makeResult(state, []);
      }
      if (ipSub === 'nat') {
        for (const iface of targets) {
          iface.natRole = undefined;
        }
        markDirty(state);
        return makeResult(state, []);
      }
      if (ipSub === 'access-group') {
        for (const iface of targets) {
          iface.accessGroupIn = undefined;
          iface.accessGroupOut = undefined;
        }
        markDirty(state);
        return makeResult(state, []);
      }
    }
    if (sub === 'switchport') {
      for (const iface of targets) {
        iface.portSecurity = undefined;
      }
      markDirty(state);
      return makeResult(state, []);
    }
    return invalidInputError(state);
  }

  if (cmd === 'ip') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const sub = matchKeyword(tokens[1], ['address', 'nat', 'access-group']);
    if (!sub || sub === 'ambiguous') return invalidInputError(state);

    if (sub === 'address') {
      if (tokens.length < 4) return incompleteCommandError(state);
      const ip = tokens[2];
      const mask = tokens[3];
      if (!isValidIpv4(ip) || !isValidIpv4(mask)) {
        return invalidInputError(state, '% Bad IP address or subnet mask.');
      }
      for (const iface of targets) {
        iface.ipAddress = ip;
        iface.subnetMask = mask;
      }
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'nat') {
      if (tokens.length < 3) return incompleteCommandError(state);
      const dir = matchKeyword(tokens[2], ['inside', 'outside']);
      if (dir !== 'inside' && dir !== 'outside') return invalidInputError(state);
      for (const iface of targets) {
        iface.natRole = dir;
      }
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'access-group') {
      if (tokens.length < 4) return incompleteCommandError(state);
      const aclIdOrName = tokens[2];
      const dir = matchKeyword(tokens[3], ['in', 'out']);
      if (dir !== 'in' && dir !== 'out') return invalidInputError(state);
      for (const iface of targets) {
        if (dir === 'in') iface.accessGroupIn = aclIdOrName;
        else iface.accessGroupOut = aclIdOrName;
      }
      markDirty(state);
      return makeResult(state, []);
    }
  }

  if (cmd === 'switchport') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const sub = matchKeyword(tokens[1], ['mode', 'access', 'trunk', 'port-security']);
    if (!sub || sub === 'ambiguous') return invalidInputError(state);

    if (sub === 'mode') {
      if (tokens.length < 3) return incompleteCommandError(state);
      const modeVal = matchKeyword(tokens[2], ['access', 'trunk']);
      if (modeVal !== 'access' && modeVal !== 'trunk') return invalidInputError(state);
      for (const iface of targets) {
        iface.switchportMode = modeVal;
      }
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'access') {
      if (tokens.length < 4) return incompleteCommandError(state);
      if (matchKeyword(tokens[2], ['vlan']) !== 'vlan') return invalidInputError(state);
      const vlanId = Number(tokens[3]);
      if (!Number.isInteger(vlanId) || vlanId < 1 || vlanId > 4094) {
        return invalidInputError(state);
      }
      const out: string[] = [];
      if (!state.runningConfig.vlans[vlanId]) {
        state.runningConfig.vlans[vlanId] = {
          id: vlanId,
          name: `VLAN${String(vlanId).padStart(4, '0')}`,
          status: 'active',
        };
        out.push(`% Access VLAN does not exist. Creating vlan ${vlanId}`);
      }
      for (const iface of targets) {
        iface.accessVlan = vlanId;
      }
      markDirty(state);
      return makeResult(state, out);
    }

    if (sub === 'trunk') {
      if (tokens.length < 3) return incompleteCommandError(state);
      const tSub = matchKeyword(tokens[2], ['allowed', 'native', 'encapsulation']);
      if (tSub === 'encapsulation') {
        // Legacy dot1q compatibility
        markDirty(state);
        return makeResult(state, []);
      }
      if (tSub === 'native') {
        if (tokens.length < 5 || matchKeyword(tokens[3], ['vlan']) !== 'vlan') {
          return incompleteCommandError(state);
        }
        const vlanId = Number(tokens[4]);
        if (!Number.isInteger(vlanId) || vlanId < 1 || vlanId > 4094) {
          return invalidInputError(state);
        }
        for (const iface of targets) {
          iface.trunkNativeVlan = vlanId;
        }
        markDirty(state);
        return makeResult(state, []);
      }
      if (tSub === 'allowed') {
        if (tokens.length < 5 || matchKeyword(tokens[3], ['vlan']) !== 'vlan') {
          return incompleteCommandError(state);
        }
        let action: 'set' | 'add' | 'remove' = 'set';
        let listIndex = 4;
        const maybeAction = matchKeyword(tokens[4], ['add', 'remove', 'all']);
        if (maybeAction === 'all') {
          for (const iface of targets) {
            iface.trunkAllowedVlans = undefined;
          }
          markDirty(state);
          return makeResult(state, []);
        }
        if (maybeAction === 'add' || maybeAction === 'remove') {
          action = maybeAction;
          listIndex = 5;
        }
        if (listIndex >= tokens.length) return incompleteCommandError(state);
        const parsed = parseVlanList(tokens.slice(listIndex).join(''));
        if (!parsed) return invalidInputError(state);

        for (const iface of targets) {
          if (action === 'set') {
            iface.trunkAllowedVlans = [...parsed];
          } else if (action === 'add') {
            const merged = new Set([...(iface.trunkAllowedVlans ?? []), ...parsed]);
            iface.trunkAllowedVlans = Array.from(merged).sort((a, b) => a - b);
          } else {
            const removed = new Set(parsed);
            iface.trunkAllowedVlans = (iface.trunkAllowedVlans ?? []).filter((v) => !removed.has(v));
          }
        }
        markDirty(state);
        return makeResult(state, []);
      }
      return invalidInputError(state);
    }

    if (sub === 'port-security') {
      const ensurePs = (iface: IosInterfaceConfig): IosPortSecurityConfig => {
        if (!iface.portSecurity) {
          iface.portSecurity = {
            enabled: false,
            maximum: 1,
            macAddressSticky: false,
            violation: 'shutdown',
            learnedMacs: [],
          };
        }
        return iface.portSecurity;
      };

      if (tokens.length === 2) {
        for (const iface of targets) {
          const ps = ensurePs(iface);
          ps.enabled = true;
        }
        markDirty(state);
        return makeResult(state, []);
      }

      const psSub = matchKeyword(tokens[2], ['maximum', 'mac-address', 'violation']);
      if (!psSub || psSub === 'ambiguous') return invalidInputError(state);

      if (psSub === 'maximum') {
        if (tokens.length < 4) return incompleteCommandError(state);
        const max = Number(tokens[3]);
        if (!Number.isInteger(max) || max < 1 || max > 132) {
          return invalidInputError(state);
        }
        for (const iface of targets) {
          const ps = ensurePs(iface);
          ps.maximum = max;
        }
        markDirty(state);
        return makeResult(state, []);
      }

      if (psSub === 'mac-address') {
        if (tokens.length < 4) return incompleteCommandError(state);
        const macArg = tokens[3].toLowerCase();
        if (matchKeyword(macArg, ['sticky']) === 'sticky') {
          for (const iface of targets) {
            const ps = ensurePs(iface);
            ps.macAddressSticky = true;
          }
          markDirty(state);
          return makeResult(state, []);
        }
        for (const iface of targets) {
          const ps = ensurePs(iface);
          if (!ps.learnedMacs.includes(macArg)) {
            ps.learnedMacs.push(macArg);
          }
        }
        markDirty(state);
        return makeResult(state, []);
      }

      if (psSub === 'violation') {
        if (tokens.length < 4) return incompleteCommandError(state);
        const vMode = matchKeyword(tokens[3], ['shutdown', 'restrict', 'protect']);
        if (vMode !== 'shutdown' && vMode !== 'restrict' && vMode !== 'protect') {
          return invalidInputError(state);
        }
        for (const iface of targets) {
          const ps = ensurePs(iface);
          ps.violation = vMode;
        }
        markDirty(state);
        return makeResult(state, []);
      }
    }
  }

  return invalidInputError(state);
}

function executeGlobalCommand(state: IosDeviceState, tokens: string[]): IosCommandResult {
  // Named ACL sub-context (still mode === 'global' per locked IosMode contract)
  if (state.activeAclName) {
    const acl = state.runningConfig.acls[state.activeAclName];
    const first = matchKeyword(tokens[0], ['permit', 'deny', 'exit', 'end']);
    if (first === 'exit') {
      state.activeAclName = undefined;
      return makeResult(state, []);
    }
    if (first === 'end') {
      state.activeAclName = undefined;
      state.mode = 'privileged';
      return makeResult(state, []);
    }
    if ((first === 'permit' || first === 'deny') && acl) {
      const entry = parseAclEntry(acl.type, tokens);
      if (!entry) return invalidInputError(state);
      acl.entries.push(entry);
      markDirty(state);
      return makeResult(state, []);
    }
    return invalidInputError(state);
  }

  const cmd = matchKeyword(tokens[0], [
    'hostname',
    'interface',
    'vlan',
    'ip',
    'router',
    'access-list',
    'username',
    'crypto',
    'line',
    'no',
    'exit',
    'end',
  ]);

  if (cmd === 'ambiguous') {
    return makeResult(state, [`% Ambiguous command: "${tokens[0]}"`], true);
  }
  if (!cmd) {
    return invalidInputError(state);
  }

  if (cmd === 'exit' || cmd === 'end') {
    state.mode = 'privileged';
    return makeResult(state, []);
  }

  if (cmd === 'hostname') {
    if (tokens.length < 2) return incompleteCommandError(state);
    state.hostname = tokens[1];
    state.runningConfig.hostname = tokens[1];
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'vlan') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const vlanId = Number(tokens[1]);
    if (!Number.isInteger(vlanId) || vlanId < 1 || vlanId > 4094) {
      return invalidInputError(state);
    }
    if (!state.runningConfig.vlans[vlanId]) {
      state.runningConfig.vlans[vlanId] = {
        id: vlanId,
        name: `VLAN${String(vlanId).padStart(4, '0')}`,
        status: 'active',
      };
    }
    state.mode = 'vlan';
    state.activeVlanId = vlanId;
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'interface') {
    if (tokens.length < 2) return incompleteCommandError(state);
    if (matchKeyword(tokens[1], ['range']) === 'range') {
      if (tokens.length < 3) return incompleteCommandError(state);
      const parsedRange = parseInterfaceRange(tokens.slice(2).join(' '));
      if (!parsedRange) return invalidInputError(state);
      for (const name of parsedRange) {
        if (!state.runningConfig.interfaces[name]) {
          state.runningConfig.interfaces[name] = {
            name,
            adminUp: state.role === 'switch' && !name.startsWith('Vlan'),
            protocolUp: state.role === 'switch' && !name.startsWith('Vlan'),
          };
        }
      }
      state.mode = 'interface';
      state.activeInterface = parsedRange[0];
      state.activeInterfaceRange = parsedRange;
      return makeResult(state, []);
    }

    const rawIface = tokens.slice(1).join('');
    const normalized = normalizeInterfaceName(rawIface);
    if (!normalized) return invalidInputError(state);

    if (!state.runningConfig.interfaces[normalized]) {
      state.runningConfig.interfaces[normalized] = {
        name: normalized,
        adminUp: state.role === 'switch' && !normalized.startsWith('Vlan'),
        protocolUp: state.role === 'switch' && !normalized.startsWith('Vlan'),
      };
    }
    state.mode = 'interface';
    state.activeInterface = normalized;
    state.activeInterfaceRange = undefined;
    return makeResult(state, []);
  }

  if (cmd === 'router') {
    if (tokens.length < 3) return incompleteCommandError(state);
    if (matchKeyword(tokens[1], ['ospf']) !== 'ospf') return invalidInputError(state);
    const pid = Number(tokens[2]);
    if (!Number.isInteger(pid) || pid < 1 || pid > 65535) return invalidInputError(state);

    if (!state.runningConfig.ospf[pid]) {
      state.runningConfig.ospf[pid] = {
        processId: pid,
        networks: [],
        passiveInterfaces: [],
      };
    }
    state.mode = 'router';
    state.activeOspfProcessId = pid;
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'access-list') {
    if (tokens.length < 4) return incompleteCommandError(state);
    const aclNum = Number(tokens[1]);
    if (!Number.isInteger(aclNum) || aclNum < 1 || aclNum > 199) {
      return invalidInputError(state);
    }
    const type: 'standard' | 'extended' = aclNum >= 100 ? 'extended' : 'standard';
    const entry = parseAclEntry(type, tokens.slice(2));
    if (!entry) return invalidInputError(state);

    const key = String(aclNum);
    if (!state.runningConfig.acls[key]) {
      state.runningConfig.acls[key] = { idOrName: key, type, entries: [] };
    }
    state.runningConfig.acls[key].entries.push(entry);
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'username') {
    if (tokens.length < 4) return incompleteCommandError(state);
    const username = tokens[1];
    let idx = 2;
    if (matchKeyword(tokens[idx], ['privilege']) === 'privilege') {
      idx += 2;
    }
    const authType = tokens[idx] ? matchKeyword(tokens[idx], ['secret', 'password']) : null;
    if ((authType !== 'secret' && authType !== 'password') || !tokens[idx + 1]) {
      return invalidInputError(state);
    }
    const secret = tokens.slice(idx + 1).join(' ');
    const existing = state.runningConfig.users.find((u) => u.username === username);
    if (existing) existing.secret = secret;
    else state.runningConfig.users.push({ username, secret });
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'crypto') {
    if (tokens.length < 4) return incompleteCommandError(state);
    const k = matchKeyword(tokens[1], ['key']);
    const g = matchKeyword(tokens[2], ['generate']);
    const r = matchKeyword(tokens[3], ['rsa']);
    if (k !== 'key' || g !== 'generate' || r !== 'rsa') {
      return invalidInputError(state);
    }
    if (!state.runningConfig.domainName) {
      return makeResult(state, ['% Please define a domain-name first.'], true);
    }
    let modulus = 2048;
    const modIndex = tokens.findIndex((t) => t.toLowerCase().startsWith('mod'));
    if (modIndex !== -1 && tokens[modIndex + 1]) {
      const parsedMod = Number(tokens[modIndex + 1]);
      if (!Number.isInteger(parsedMod) || parsedMod < 512 || parsedMod > 4096) {
        return invalidInputError(state);
      }
      modulus = parsedMod;
    }
    state.runningConfig.rsaKeyModulus = modulus;
    markDirty(state);
    return makeResult(state, [
      `The name for the keys will be: ${state.hostname}.${state.runningConfig.domainName}`,
      `% Generating ${modulus} bit RSA keys, keys will be non-exportable...[OK]`,
    ]);
  }

  if (cmd === 'line') {
    if (tokens.length < 3) return incompleteCommandError(state);
    const lineType = matchKeyword(tokens[1], ['vty', 'console']);
    if (lineType !== 'vty' && lineType !== 'console') return invalidInputError(state);
    const range = `${lineType} ${tokens.slice(2).join(' ')}`;
    if (!state.runningConfig.lines[range]) {
      state.runningConfig.lines[range] = {
        range,
        loginLocal: false,
        transportInput: ['telnet', 'ssh'],
      };
    }
    state.mode = 'line';
    state.activeLine = range;
    return makeResult(state, []);
  }

  if (cmd === 'ip') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const sub = matchKeyword(tokens[1], [
      'route',
      'access-list',
      'nat',
      'domain-name',
      'domain',
      'ssh',
    ]);
    if (!sub || sub === 'ambiguous') return invalidInputError(state);

    if (sub === 'route') {
      if (tokens.length < 5) return incompleteCommandError(state);
      const network = tokens[2];
      const mask = tokens[3];
      const nextHopRaw = tokens[4];
      if (!isValidIpv4(network) || !isValidIpv4(mask)) {
        return invalidInputError(state);
      }
      const nextHop = isValidIpv4(nextHopRaw)
        ? nextHopRaw
        : normalizeInterfaceName(nextHopRaw);
      if (!nextHop) return invalidInputError(state);
      const ad = tokens[5] ? Number(tokens[5]) : 1;
      if (!Number.isInteger(ad) || ad < 1 || ad > 255) return invalidInputError(state);

      const exists = state.runningConfig.staticRoutes.some(
        (r) =>
          r.network === network &&
          r.mask === mask &&
          r.nextHopOrExit === nextHop &&
          r.adminDistance === ad,
      );
      if (!exists) {
        state.runningConfig.staticRoutes.push({
          network,
          mask,
          nextHopOrExit: nextHop,
          adminDistance: ad,
        });
      }
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'access-list') {
      if (tokens.length < 4) return incompleteCommandError(state);
      const aclType = matchKeyword(tokens[2], ['extended', 'standard']);
      if (aclType !== 'extended' && aclType !== 'standard') return invalidInputError(state);
      const aclName = tokens[3];
      if (!state.runningConfig.acls[aclName]) {
        state.runningConfig.acls[aclName] = {
          idOrName: aclName,
          type: aclType,
          entries: [],
        };
      }
      state.activeAclName = aclName;
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'nat') {
      // ip nat inside source list <acl> interface <int> [overload]
      if (tokens.length < 8) return incompleteCommandError(state);
      if (
        matchKeyword(tokens[2], ['inside']) !== 'inside' ||
        matchKeyword(tokens[3], ['source']) !== 'source' ||
        matchKeyword(tokens[4], ['list']) !== 'list' ||
        matchKeyword(tokens[6], ['interface']) !== 'interface'
      ) {
        return invalidInputError(state);
      }
      const aclIdOrName = tokens[5];
      let ifaceToken = tokens[7];
      let nextIndex = 8;
      // Support space inside interface name e.g. "interface g 0/1 overload"
      if (
        !normalizeInterfaceName(ifaceToken) &&
        tokens[8] &&
        normalizeInterfaceName(`${ifaceToken}${tokens[8]}`)
      ) {
        ifaceToken = `${ifaceToken}${tokens[8]}`;
        nextIndex = 9;
      }
      const normalizedIface = normalizeInterfaceName(ifaceToken);
      if (!normalizedIface) return invalidInputError(state);

      const overload =
        tokens[nextIndex] !== undefined &&
        matchKeyword(tokens[nextIndex], ['overload']) === 'overload';

      const exists = state.runningConfig.natRules.some(
        (r) =>
          r.aclIdOrName === aclIdOrName &&
          r.interfaceName === normalizedIface &&
          r.overload === overload,
      );
      if (!exists) {
        state.runningConfig.natRules.push({
          aclIdOrName,
          interfaceName: normalizedIface,
          overload,
        });
      }
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'domain-name') {
      if (tokens.length < 3) return incompleteCommandError(state);
      state.runningConfig.domainName = tokens[2];
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'domain') {
      if (tokens.length < 4 || matchKeyword(tokens[2], ['name']) !== 'name') {
        return incompleteCommandError(state);
      }
      state.runningConfig.domainName = tokens[3];
      markDirty(state);
      return makeResult(state, []);
    }

    if (sub === 'ssh') {
      if (tokens.length < 4 || matchKeyword(tokens[2], ['version']) !== 'version') {
        return incompleteCommandError(state);
      }
      const ver = Number(tokens[3]);
      if (ver !== 1 && ver !== 2) return invalidInputError(state);
      state.runningConfig.sshVersion = ver;
      markDirty(state);
      return makeResult(state, []);
    }
  }

  if (cmd === 'no') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const sub = matchKeyword(tokens[1], ['ip', 'vlan', 'access-list', 'router']);
    if (sub === 'vlan' && tokens[2]) {
      const id = Number(tokens[2]);
      if (id > 1) delete state.runningConfig.vlans[id];
      markDirty(state);
      return makeResult(state, []);
    }
    if (sub === 'access-list' && tokens[2]) {
      delete state.runningConfig.acls[tokens[2]];
      markDirty(state);
      return makeResult(state, []);
    }
    if (sub === 'router' && tokens[2] === 'ospf' && tokens[3]) {
      delete state.runningConfig.ospf[Number(tokens[3])];
      markDirty(state);
      return makeResult(state, []);
    }
    if (sub === 'ip' && tokens[2]) {
      const ipSub = matchKeyword(tokens[2], ['route', 'access-list']);
      if (ipSub === 'route' && tokens.length >= 6) {
        state.runningConfig.staticRoutes = state.runningConfig.staticRoutes.filter(
          (r) => !(r.network === tokens[3] && r.mask === tokens[4] && r.nextHopOrExit === tokens[5]),
        );
        markDirty(state);
        return makeResult(state, []);
      }
      if (ipSub === 'access-list' && tokens.length >= 5) {
        delete state.runningConfig.acls[tokens[4]];
        markDirty(state);
        return makeResult(state, []);
      }
    }
    return invalidInputError(state);
  }

  return invalidInputError(state);
}

function executeVlanCommand(state: IosDeviceState, tokens: string[]): IosCommandResult {
  const cmd = matchKeyword(tokens[0], ['name', 'vlan', 'interface', 'exit', 'end']);
  if (!cmd || cmd === 'ambiguous') return invalidInputError(state);

  if (cmd === 'vlan' || cmd === 'interface') {
    state.mode = 'global';
    state.activeVlanId = undefined;
    return executeGlobalCommand(state, tokens);
  }

  if (cmd === 'exit') {
    state.mode = 'global';
    state.activeVlanId = undefined;
    return makeResult(state, []);
  }
  if (cmd === 'end') {
    state.mode = 'privileged';
    state.activeVlanId = undefined;
    return makeResult(state, []);
  }
  if (cmd === 'name') {
    if (tokens.length < 2 || state.activeVlanId === undefined) {
      return incompleteCommandError(state);
    }
    const vlan = state.runningConfig.vlans[state.activeVlanId];
    if (vlan) {
      vlan.name = tokens[1];
      markDirty(state);
    }
    return makeResult(state, []);
  }
  return invalidInputError(state);
}

function executeRouterCommand(state: IosDeviceState, tokens: string[]): IosCommandResult {
  const pid = state.activeOspfProcessId;
  if (pid === undefined || !state.runningConfig.ospf[pid]) {
    return invalidInputError(state);
  }
  const proc = state.runningConfig.ospf[pid];

  const cmd = matchKeyword(tokens[0], [
    'router-id',
    'network',
    'passive-interface',
    'interface',
    'no',
    'exit',
    'end',
  ]);
  if (!cmd || cmd === 'ambiguous') return invalidInputError(state);

  if (cmd === 'interface') {
    state.mode = 'global';
    state.activeOspfProcessId = undefined;
    return executeGlobalCommand(state, tokens);
  }

  if (cmd === 'exit') {
    state.mode = 'global';
    state.activeOspfProcessId = undefined;
    return makeResult(state, []);
  }
  if (cmd === 'end') {
    state.mode = 'privileged';
    state.activeOspfProcessId = undefined;
    return makeResult(state, []);
  }

  if (cmd === 'router-id') {
    if (tokens.length < 2 || !isValidIpv4(tokens[1])) {
      return invalidInputError(state);
    }
    proc.routerId = tokens[1];
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'network') {
    if (tokens.length < 5) return incompleteCommandError(state);
    const network = tokens[1];
    const wildcard = tokens[2];
    if (
      !isValidIpv4(network) ||
      !isValidIpv4(wildcard) ||
      matchKeyword(tokens[3], ['area']) !== 'area'
    ) {
      return invalidInputError(state);
    }
    const area = Number(tokens[4]);
    if (!Number.isInteger(area) || area < 0) return invalidInputError(state);

    const exists = proc.networks.some(
      (n) => n.network === network && n.wildcard === wildcard && n.area === area,
    );
    if (!exists) {
      proc.networks.push({ network, wildcard, area });
    }
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'passive-interface') {
    if (tokens.length < 2) return incompleteCommandError(state);
    const arg = tokens.slice(1).join('');
    const target =
      arg.toLowerCase() === 'default' ? 'default' : normalizeInterfaceName(arg);
    if (!target) return invalidInputError(state);
    if (!proc.passiveInterfaces.includes(target)) {
      proc.passiveInterfaces.push(target);
    }
    markDirty(state);
    return makeResult(state, []);
  }

  if (cmd === 'no') {
    if (tokens.length >= 3 && matchKeyword(tokens[1], ['passive-interface']) === 'passive-interface') {
      const arg = tokens.slice(2).join('');
      const target =
        arg.toLowerCase() === 'default' ? 'default' : normalizeInterfaceName(arg);
      if (target) {
        proc.passiveInterfaces = proc.passiveInterfaces.filter((i) => i !== target);
        markDirty(state);
        return makeResult(state, []);
      }
    }
    return invalidInputError(state);
  }

  return invalidInputError(state);
}

function executeLineCommand(state: IosDeviceState, tokens: string[]): IosCommandResult {
  const lineKey = state.activeLine;
  if (!lineKey || !state.runningConfig.lines[lineKey]) {
    return invalidInputError(state);
  }
  const line = state.runningConfig.lines[lineKey];

  const cmd = matchKeyword(tokens[0], ['login', 'transport', 'line', 'interface', 'exit', 'end']);
  if (!cmd || cmd === 'ambiguous') return invalidInputError(state);

  if (cmd === 'line' || cmd === 'interface') {
    state.mode = 'global';
    state.activeLine = undefined;
    return executeGlobalCommand(state, tokens);
  }

  if (cmd === 'exit') {
    state.mode = 'global';
    state.activeLine = undefined;
    return makeResult(state, []);
  }
  if (cmd === 'end') {
    state.mode = 'privileged';
    state.activeLine = undefined;
    return makeResult(state, []);
  }

  if (cmd === 'login') {
    if (tokens.length >= 2 && matchKeyword(tokens[1], ['local']) === 'local') {
      line.loginLocal = true;
      markDirty(state);
      return makeResult(state, []);
    }
    return makeResult(state, []);
  }

  if (cmd === 'transport') {
    if (tokens.length < 3 || matchKeyword(tokens[1], ['input']) !== 'input') {
      return incompleteCommandError(state);
    }
    const modes: string[] = [];
    for (const rawMode of tokens.slice(2)) {
      const m = matchKeyword(rawMode, ['ssh', 'telnet', 'all', 'none']);
      if (!m || m === 'ambiguous') return invalidInputError(state);
      modes.push(m);
    }
    line.transportInput = modes;
    markDirty(state);
    return makeResult(state, []);
  }

  return invalidInputError(state);
}

export function executeIosCommand(state: IosDeviceState, rawInput: string): IosCommandResult {
  const nextState = cloneDeviceState(state);
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return makeResult(nextState, []);
  }

  if (trimmed.endsWith('?')) {
    const partial = trimmed.slice(0, -1);
    return makeResult(nextState, getIosHelp(nextState, partial));
  }

  const tokens = trimmed.split(/\s+/);

  // Support `do <privileged-cmd>` from any configuration mode
  if (
    nextState.mode !== 'user' &&
    nextState.mode !== 'privileged' &&
    tokens[0].toLowerCase() === 'do'
  ) {
    if (tokens.length < 2) {
      return incompleteCommandError(nextState);
    }
    const savedMode = nextState.mode;
    const savedIface = nextState.activeInterface;
    const savedRange = nextState.activeInterfaceRange;
    const savedVlan = nextState.activeVlanId;
    const savedOspf = nextState.activeOspfProcessId;
    const savedLine = nextState.activeLine;
    const savedAcl = nextState.activeAclName;

    const doRes = executePrivilegedAction(nextState, tokens.slice(1));
    doRes.state.mode = savedMode;
    doRes.state.activeInterface = savedIface;
    doRes.state.activeInterfaceRange = savedRange;
    doRes.state.activeVlanId = savedVlan;
    doRes.state.activeOspfProcessId = savedOspf;
    doRes.state.activeLine = savedLine;
    doRes.state.activeAclName = savedAcl;
    doRes.prompt = getIosPrompt(doRes.state);
    return doRes;
  }

  switch (nextState.mode) {
    case 'user': {
      const cmd = matchKeyword(tokens[0], ['enable', 'show', 'ping', 'exit']);
      if (cmd === 'enable') {
        nextState.mode = 'privileged';
        return makeResult(nextState, []);
      }
      if (cmd === 'show') {
        return executeShowCommand(nextState, tokens.slice(1));
      }
      if (cmd === 'ping') {
        return executePrivilegedAction(nextState, tokens);
      }
      if (cmd === 'exit') {
        return makeResult(nextState, ['% Already at User EXEC mode.']);
      }
      return invalidInputError(nextState);
    }
    case 'privileged':
      return executePrivilegedAction(nextState, tokens);
    case 'global':
      return executeGlobalCommand(nextState, tokens);
    case 'interface':
      return executeInterfaceCommand(nextState, tokens);
    case 'vlan':
      return executeVlanCommand(nextState, tokens);
    case 'router':
      return executeRouterCommand(nextState, tokens);
    case 'line':
      return executeLineCommand(nextState, tokens);
  }
}

function getHelpEntriesForContext(state: IosDeviceState, tokens: string[]): HelpEntry[] {
  const mode = state.mode;
  const first = tokens[0]?.toLowerCase() ?? '';

  if (mode !== 'user' && mode !== 'privileged' && first === 'do') {
    const privState: IosDeviceState = { ...state, mode: 'privileged' };
    return getHelpEntriesForContext(privState, tokens.slice(1));
  }

  if (mode === 'user') {
    if (tokens.length <= 1) {
      return [
        { keyword: 'enable', description: 'Turn on privileged EXEC commands' },
        { keyword: 'show', description: 'Show running system information' },
        { keyword: 'ping', description: 'Send ICMP echo messages' },
        { keyword: 'exit', description: 'Exit from the EXEC' },
      ];
    }
    return [];
  }

  if (mode === 'privileged') {
    if (tokens.length <= 1) {
      return [
        { keyword: 'configure', description: 'Enter configuration mode (configure terminal)' },
        { keyword: 'show', description: 'Show running system information' },
        { keyword: 'copy', description: 'Copy from one file to another (copy run start)' },
        { keyword: 'write', description: 'Write running configuration to memory' },
        { keyword: 'ping', description: 'Send ICMP echo messages' },
        { keyword: 'disable', description: 'Turn off privileged commands' },
      ];
    }
    if (matchKeyword(tokens[0], ['show']) === 'show') {
      if (tokens.length === 2) {
        return [
          { keyword: 'running-config', description: 'Current operating configuration' },
          { keyword: 'startup-config', description: 'Contents of startup configuration' },
          { keyword: 'ip', description: 'IP information (interface brief, route, ospf, nat, ssh)' },
          { keyword: 'vlan', description: 'VTP VLAN status (show vlan brief)' },
          { keyword: 'interfaces', description: 'Interface status (show interfaces trunk)' },
          { keyword: 'access-lists', description: 'List IP access lists' },
          { keyword: 'port-security', description: 'Show secure port configuration' },
        ];
      }
      if (tokens.length === 3 && matchKeyword(tokens[1], ['ip']) === 'ip') {
        return [
          { keyword: 'interface', description: 'IP interface status (brief)' },
          { keyword: 'route', description: 'IP routing table' },
          { keyword: 'ospf', description: 'OSPF information (neighbor)' },
          { keyword: 'nat', description: 'IP NAT information (translations, statistics)' },
          { keyword: 'ssh', description: 'Information on SSH' },
          { keyword: 'protocols', description: 'IP routing protocol process parameters' },
        ];
      }
    }
    if (matchKeyword(tokens[0], ['configure']) === 'configure') {
      return [{ keyword: 'terminal', description: 'Configure from the terminal' }];
    }
    return [];
  }

  if (mode === 'global') {
    if (state.activeAclName) {
      return [
        { keyword: 'permit', description: 'Specify packets to forward' },
        { keyword: 'deny', description: 'Specify packets to reject' },
        { keyword: 'exit', description: 'Exit from ACL configuration mode' },
        { keyword: 'end', description: 'Exit to privileged EXEC mode' },
      ];
    }
    if (tokens.length <= 1) {
      return [
        { keyword: 'hostname', description: 'Set system network name' },
        { keyword: 'interface', description: 'Select an interface or interface range to configure' },
        { keyword: 'vlan', description: 'Configure VLAN parameters' },
        { keyword: 'ip', description: 'Global IP configuration (route, nat, access-list, domain-name, ssh)' },
        { keyword: 'router', description: 'Enable a routing process (router ospf <pid>)' },
        { keyword: 'access-list', description: 'Add an access list entry (1-199)' },
        { keyword: 'username', description: 'Establish local user name authentication' },
        { keyword: 'crypto', description: 'Encryption module (crypto key generate rsa)' },
        { keyword: 'line', description: 'Configure a terminal line (line vty 0 4)' },
        { keyword: 'do', description: 'Run an EXEC command from config mode' },
        { keyword: 'exit', description: 'Exit from configure mode' },
      ];
    }
    if (matchKeyword(tokens[0], ['ip']) === 'ip' && tokens.length === 2) {
      return [
        { keyword: 'route', description: 'Establish static routes' },
        { keyword: 'access-list', description: 'Named access-list (extended / standard)' },
        { keyword: 'nat', description: 'NAT configuration commands' },
        { keyword: 'domain-name', description: 'Define the default domain name' },
        { keyword: 'ssh', description: 'Configure SSH options (version 2)' },
      ];
    }
    return [];
  }

  if (mode === 'interface') {
    if (tokens.length <= 1) {
      return [
        { keyword: 'ip', description: 'Interface IP config (address, nat, access-group)' },
        { keyword: 'switchport', description: 'Set switching mode, VLAN, trunk, or port-security' },
        { keyword: 'shutdown', description: 'Shutdown the selected interface' },
        { keyword: 'no', description: 'Negate a command (e.g., no shutdown)' },
        { keyword: 'description', description: 'Interface specific description' },
        { keyword: 'do', description: 'Run an EXEC command from interface mode' },
        { keyword: 'exit', description: 'Exit from interface configuration mode' },
      ];
    }
    if (matchKeyword(tokens[0], ['switchport']) === 'switchport' && tokens.length === 2) {
      return [
        { keyword: 'mode', description: 'Set trunking mode (access / trunk)' },
        { keyword: 'access', description: 'Set access mode VLAN (access vlan <id>)' },
        { keyword: 'trunk', description: 'Set trunking characteristics (allowed vlan)' },
        { keyword: 'port-security', description: 'Configure Layer 2 Port Security' },
      ];
    }
    if (matchKeyword(tokens[0], ['ip']) === 'ip' && tokens.length === 2) {
      return [
        { keyword: 'address', description: 'Set IPv4 address and subnet mask' },
        { keyword: 'nat', description: 'NAT interface role (inside / outside)' },
        { keyword: 'access-group', description: 'Specify access control for packets (in / out)' },
      ];
    }
    return [];
  }

  if (mode === 'vlan') {
    return [
      { keyword: 'name', description: 'ASCII name of the VLAN' },
      { keyword: 'exit', description: 'Apply changes and exit VLAN mode' },
      { keyword: 'end', description: 'Exit to privileged EXEC mode' },
    ];
  }

  if (mode === 'router') {
    return [
      { keyword: 'router-id', description: 'Set OSPF Router ID (A.B.C.D)' },
      { keyword: 'network', description: 'Enable OSPF routing on an IP network with wildcard & area' },
      { keyword: 'passive-interface', description: 'Suppress routing updates on an interface' },
      { keyword: 'exit', description: 'Exit from router configuration mode' },
      { keyword: 'end', description: 'Exit to privileged EXEC mode' },
    ];
  }

  if (mode === 'line') {
    return [
      { keyword: 'login', description: 'Enable password checking (login local)' },
      { keyword: 'transport', description: 'Define transport protocols (transport input ssh)' },
      { keyword: 'exit', description: 'Exit from line configuration mode' },
      { keyword: 'end', description: 'Exit to privileged EXEC mode' },
    ];
  }

  return [];
}

export function getIosHelp(state: IosDeviceState, partialInput: string): string[] {
  const hasTrailingSpace = /\s$/.test(partialInput);
  const trimmed = partialInput.trim();
  const rawTokens = trimmed ? trimmed.split(/\s+/) : [];
  const contextTokens = hasTrailingSpace ? [...rawTokens, ''] : rawTokens;
  const currentPrefix = (contextTokens[contextTokens.length - 1] ?? '').toLowerCase();

  const entries = getHelpEntriesForContext(state, contextTokens);
  const filtered = currentPrefix
    ? entries.filter((e) => e.keyword.toLowerCase().startsWith(currentPrefix))
    : entries;

  if (filtered.length === 0) {
    return ['% Unrecognized command or no additional help entries for this argument.'];
  }

  return filtered.map((e) => `  ${e.keyword.padEnd(20)} ${e.description}`);
}

export function autocompleteIosCommand(
  state: IosDeviceState,
  partialInput: string,
): IosAutocompleteResult {
  const hasTrailingSpace = /\s$/.test(partialInput);
  const trimmed = partialInput.trim();
  if (!trimmed) {
    const entries = getHelpEntriesForContext(state, ['']);
    return { completed: '', suggestions: entries.map((e) => e.keyword) };
  }

  const tokens = trimmed.split(/\s+/);
  const contextTokens = hasTrailingSpace ? [...tokens, ''] : tokens;
  const currentPrefix = (contextTokens[contextTokens.length - 1] ?? '').toLowerCase();
  const entries = getHelpEntriesForContext(state, contextTokens);
  const matches = entries
    .map((e) => e.keyword)
    .filter((kw) => kw.toLowerCase().startsWith(currentPrefix));

  if (matches.length === 1) {
    const completedTokens = hasTrailingSpace
      ? [...tokens, matches[0]]
      : [...tokens.slice(0, -1), matches[0]];
    return {
      completed: `${completedTokens.join(' ')} `,
      suggestions: matches,
    };
  }

  return {
    completed: partialInput,
    suggestions: matches,
  };
}

function evaluateSingleValidator(
  validatorKey: string,
  deviceState: IosDeviceState | undefined,
): { passed: boolean; detailTh: string } {
  if (!deviceState) {
    return { passed: false, detailTh: 'ไม่พบสถานะอุปกรณ์ใน Lab Session' };
  }

  const cfg = deviceState.runningConfig;

  switch (validatorKey) {
    // Lab 1: VLAN & 802.1Q Trunk
    case 'lab1.vlans_10_20': {
      const v10 = cfg.vlans[10];
      const v20 = cfg.vlans[20];
      const ok =
        v10?.name.toLowerCase() === 'sales' && v20?.name.toLowerCase() === 'it';
      return {
        passed: ok,
        detailTh: ok
          ? 'สร้าง VLAN 10 (Sales) และ VLAN 20 (IT) เรียบร้อยแล้ว'
          : 'ยังไม่ได้สร้าง VLAN 10 ชื่อ Sales และ VLAN 20 ชื่อ IT ให้ครบ',
      };
    }
    case 'lab1.fa01_vlan10': {
      const iface = cfg.interfaces['FastEthernet0/1'];
      const ok = iface?.switchportMode === 'access' && iface.accessVlan === 10;
      return {
        passed: ok,
        detailTh: ok
          ? 'FastEthernet0/1 อยู่ในโหมด Access VLAN 10 แล้ว'
          : 'ต้องตั้งค่า FastEthernet0/1 เป็น switchport mode access และ switchport access vlan 10',
      };
    }
    case 'lab1.fa02_vlan20': {
      const iface = cfg.interfaces['FastEthernet0/2'];
      const ok = iface?.switchportMode === 'access' && iface.accessVlan === 20;
      return {
        passed: ok,
        detailTh: ok
          ? 'FastEthernet0/2 อยู่ในโหมด Access VLAN 20 แล้ว'
          : 'ต้องตั้งค่า FastEthernet0/2 เป็น switchport mode access และ switchport access vlan 20',
      };
    }
    case 'lab1.g01_trunk_10_20': {
      const iface = cfg.interfaces['GigabitEthernet0/1'];
      const allowed = iface?.trunkAllowedVlans ?? [];
      const ok =
        iface?.switchportMode === 'trunk' &&
        allowed.length === 2 &&
        allowed.includes(10) &&
        allowed.includes(20);
      return {
        passed: ok,
        detailTh: ok
          ? 'GigabitEthernet0/1 เป็น 802.1Q Trunk ที่อนุญาตเฉพาะ VLAN 10,20 แล้ว'
          : 'ต้องตั้งค่า GigabitEthernet0/1 เป็น switchport mode trunk และ switchport trunk allowed vlan 10,20',
      };
    }

    // Lab 2: IPv4 Addressing, Static & Default Routing + Save
    case 'lab2.r1_g00_ip': {
      const iface = cfg.interfaces['GigabitEthernet0/0'];
      const ok =
        iface?.ipAddress === '192.168.10.1' &&
        iface.subnetMask === '255.255.255.0' &&
        iface.adminUp;
      return {
        passed: ok,
        detailTh: ok
          ? 'GigabitEthernet0/0 มี IP 192.168.10.1/24 และสถานะ up แล้ว'
          : 'ต้องกำหนด IP 192.168.10.1 255.255.255.0 และใช้คำสั่ง no shutdown บน GigabitEthernet0/0',
      };
    }
    case 'lab2.r1_g01_ip': {
      const iface = cfg.interfaces['GigabitEthernet0/1'];
      const ok =
        iface?.ipAddress === '10.0.12.1' &&
        iface.subnetMask === '255.255.255.252' &&
        iface.adminUp;
      return {
        passed: ok,
        detailTh: ok
          ? 'GigabitEthernet0/1 มี IP 10.0.12.1/30 และสถานะ up แล้ว'
          : 'ต้องกำหนด IP 10.0.12.1 255.255.255.252 และใช้คำสั่ง no shutdown บน GigabitEthernet0/1',
      };
    }
    case 'lab2.r1_static_hq': {
      const ok = cfg.staticRoutes.some(
        (r) =>
          r.network === '172.16.50.0' &&
          r.mask === '255.255.255.0' &&
          r.nextHopOrExit === '10.0.12.2',
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ตั้งค่า Static Route ไปยัง 172.16.50.0/24 ผ่าน 10.0.12.2 แล้ว'
          : 'ยังไม่มี Static Route: ip route 172.16.50.0 255.255.255.0 10.0.12.2',
      };
    }
    case 'lab2.r1_default_route': {
      const ok = cfg.staticRoutes.some(
        (r) =>
          r.network === '0.0.0.0' &&
          r.mask === '0.0.0.0' &&
          r.nextHopOrExit === '10.0.12.2',
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ตั้งค่า Default Route (0.0.0.0/0) ผ่าน 10.0.12.2 แล้ว'
          : 'ยังไม่มี Default Route: ip route 0.0.0.0 0.0.0.0 10.0.12.2',
      };
    }
    case 'lab2.r1_saved': {
      const ok = deviceState.startupSaved && !deviceState.configDirty;
      return {
        passed: ok,
        detailTh: ok
          ? 'บันทึก Running-Config ลง Startup-Config เรียบร้อยแล้ว'
          : 'ยังไม่ได้บันทึก Config (ใช้ copy running-config startup-config หรือ wr)',
      };
    }

    // Lab 3: Single-Area OSPFv2
    case 'lab3.r1_ospf_rid': {
      const proc = cfg.ospf[1];
      const ok = proc?.routerId === '1.1.1.1';
      return {
        passed: ok,
        detailTh: ok
          ? 'เปิดใช้งาน OSPF Process 1 พร้อม Router ID 1.1.1.1 แล้ว'
          : 'ต้องเปิด router ospf 1 และกำหนด router-id 1.1.1.1',
      };
    }
    case 'lab3.r1_ospf_lan': {
      const proc = cfg.ospf[1];
      const ok = Boolean(
        proc?.networks.some(
          (n) =>
            n.area === 0 &&
            matchesWildcard('192.168.1.1', n.network, n.wildcard) &&
            n.network === '192.168.1.0' &&
            n.wildcard === '0.0.0.255',
        ),
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ประกาศเครือข่าย LAN 192.168.1.0 0.0.0.255 area 0 แล้ว'
          : 'ต้องประกาศ network 192.168.1.0 0.0.0.255 area 0 ใน OSPF Process 1',
      };
    }
    case 'lab3.r1_ospf_wan': {
      const proc = cfg.ospf[1];
      const ok = Boolean(
        proc?.networks.some(
          (n) =>
            n.area === 0 &&
            matchesWildcard('10.1.12.1', n.network, n.wildcard) &&
            n.network === '10.1.12.0' &&
            n.wildcard === '0.0.0.3',
        ),
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ประกาศลิงก์ Transit 10.1.12.0 0.0.0.3 area 0 แล้ว'
          : 'ต้องประกาศ network 10.1.12.0 0.0.0.3 area 0 ใน OSPF Process 1',
      };
    }
    case 'lab3.r1_ospf_passive': {
      const proc = cfg.ospf[1];
      const ok = Boolean(
        proc?.passiveInterfaces.includes('GigabitEthernet0/0') &&
          !proc.passiveInterfaces.includes('GigabitEthernet0/1'),
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ตั้งค่า passive-interface GigabitEthernet0/0 แล้ว (ไม่กระทบการสร้าง Neighbor บน G0/1)'
          : 'ต้องตั้งค่า passive-interface GigabitEthernet0/0 ภายใน router ospf 1',
      };
    }

    // Lab 4: Extended ACL Filtering
    case 'lab4.acl_deny_ssh': {
      const targetAcl = resolveLab4Acl(cfg);
      const denyIdx =
        targetAcl?.entries.findIndex(
          (e) =>
            e.action === 'deny' &&
            e.protocol === 'tcp' &&
            e.source === '192.168.30.0' &&
            e.sourceWildcard === '0.0.0.255' &&
            e.destination === '10.50.0.100' &&
            e.destinationWildcard === '0.0.0.0' &&
            e.operator === 'eq' &&
            e.port === '22',
        ) ?? -1;
      const permitAnyIdx =
        targetAcl?.entries.findIndex(
          (e) =>
            e.action === 'permit' &&
            e.protocol === 'ip' &&
            e.source === 'any' &&
            e.destination === 'any',
        ) ?? -1;
      const ok = denyIdx !== -1 && (permitAnyIdx === -1 || denyIdx < permitAnyIdx);
      return {
        passed: ok,
        detailTh: ok
          ? 'มีกฎ deny tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 22 ในลำดับที่ถูกต้องแล้ว'
          : 'ต้องสร้างกฎ deny tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 22 (ก่อน permit ip any any)',
      };
    }
    case 'lab4.acl_permit_http': {
      const targetAcl = resolveLab4Acl(cfg);
      const ok = Boolean(
        targetAcl?.entries.some(
          (e) =>
            e.action === 'permit' &&
            e.protocol === 'tcp' &&
            e.source === '192.168.30.0' &&
            e.sourceWildcard === '0.0.0.255' &&
            e.destination === '10.50.0.100' &&
            e.destinationWildcard === '0.0.0.0' &&
            e.operator === 'eq' &&
            e.port === '80',
        ),
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'มีกฎ permit tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 80 แล้ว'
          : 'ต้องเพิ่มกฎ permit tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 80',
      };
    }
    case 'lab4.acl_permit_ip_any': {
      const targetAcl = resolveLab4Acl(cfg);
      const ok = Boolean(
        targetAcl?.entries.some(
          (e) =>
            e.action === 'permit' &&
            e.protocol === 'ip' &&
            e.source === 'any' &&
            e.destination === 'any',
        ),
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'มีกฎ permit ip any any เพื่ออนุญาตทราฟฟิกอื่นไม่ให้ติด Implicit Deny แล้ว'
          : 'ต้องเพิ่ม permit ip any any ท้าย ACL มิฉะนั้นทราฟฟิกอื่นทั้งหมดจะถูกบล็อก',
      };
    }
    case 'lab4.acl_applied_g00_in': {
      const iface = cfg.interfaces['GigabitEthernet0/0'];
      const appliedName = iface?.accessGroupIn;
      const aclExists = Boolean(appliedName && cfg.acls[appliedName]?.type === 'extended');
      return {
        passed: aclExists,
        detailTh: aclExists
          ? `ผูก Extended ACL (${appliedName}) ขาเข้า (in) บน GigabitEthernet0/0 แล้ว`
          : 'ต้องผูก Extended ACL บน interface GigabitEthernet0/0 ด้วยคำสั่ง ip access-group <name|num> in',
      };
    }

    // Lab 5: PAT / NAT Overload
    case 'lab5.nat_inside': {
      const ok = cfg.interfaces['GigabitEthernet0/0']?.natRole === 'inside';
      return {
        passed: ok,
        detailTh: ok
          ? 'กำหนด GigabitEthernet0/0 เป็น ip nat inside แล้ว'
          : 'ต้องกำหนด ip nat inside บน interface GigabitEthernet0/0',
      };
    }
    case 'lab5.nat_outside': {
      const ok = cfg.interfaces['GigabitEthernet0/1']?.natRole === 'outside';
      return {
        passed: ok,
        detailTh: ok
          ? 'กำหนด GigabitEthernet0/1 เป็น ip nat outside แล้ว'
          : 'ต้องกำหนด ip nat outside บน interface GigabitEthernet0/1',
      };
    }
    case 'lab5.nat_acl1': {
      const acl = cfg.acls['1'];
      const ok = Boolean(
        acl?.entries.some(
          (e) =>
            e.action === 'permit' &&
            e.source === '192.168.100.0' &&
            e.sourceWildcard === '0.0.0.255',
        ),
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'สร้าง Standard ACL 1 อนุญาตเครือข่าย 192.168.100.0 0.0.0.255 แล้ว'
          : 'ต้องสร้าง access-list 1 permit 192.168.100.0 0.0.0.255',
      };
    }
    case 'lab5.nat_overload': {
      const ok = cfg.natRules.some(
        (r) =>
          r.aclIdOrName === '1' &&
          r.interfaceName === 'GigabitEthernet0/1' &&
          r.overload,
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'เปิดใช้งาน PAT Overload (ip nat inside source list 1 interface GigabitEthernet0/1 overload) แล้ว'
          : 'ต้องใช้คำสั่ง ip nat inside source list 1 interface GigabitEthernet0/1 overload',
      };
    }

    // Lab 6: Switch Port Security & SSH Hardening
    case 'lab6.portsec_enabled': {
      const iface = cfg.interfaces['FastEthernet0/1'];
      const ok =
        iface?.switchportMode === 'access' && Boolean(iface.portSecurity?.enabled);
      return {
        passed: ok,
        detailTh: ok
          ? 'เปิดใช้งาน switchport mode access และ switchport port-security บน FastEthernet0/1 แล้ว'
          : 'ต้องตั้งค่า switchport mode access และ switchport port-security บน FastEthernet0/1',
      };
    }
    case 'lab6.portsec_policy': {
      const ps = cfg.interfaces['FastEthernet0/1']?.portSecurity;
      const ok = Boolean(
        ps &&
          ps.maximum === 2 &&
          ps.macAddressSticky &&
          (ps.violation === 'restrict' || ps.violation === 'shutdown'),
      );
      return {
        passed: ok,
        detailTh: ok
          ? `ตั้งค่านโยบาย Port Security (max=${ps?.maximum}, sticky, violation=${ps?.violation}) ครบถ้วนแล้ว`
          : 'ต้องกำหนด maximum 2, mac-address sticky และ violation restrict (หรือ shutdown) บน FastEthernet0/1',
      };
    }
    case 'lab6.ssh_crypto': {
      const hasAdmin = cfg.users.some((u) => u.username.toLowerCase() === 'admin');
      const ok = Boolean(
        cfg.domainName === 'ccna.local' &&
          hasAdmin &&
          (cfg.rsaKeyModulus ?? 0) >= 1024 &&
          cfg.sshVersion === 2,
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ตั้งค่า domain-name, user admin, RSA key และ ip ssh version 2 ครบถ้วนแล้ว'
          : 'ต้องตั้งค่า ip domain-name ccna.local, username admin secret ..., crypto key generate rsa และ ip ssh version 2',
      };
    }
    case 'lab6.vty_ssh_only': {
      const vty = Object.values(cfg.lines).find((l) => l.range.startsWith('vty'));
      const ok = Boolean(
        vty &&
          vty.loginLocal &&
          vty.transportInput.length === 1 &&
          vty.transportInput[0] === 'ssh',
      );
      return {
        passed: ok,
        detailTh: ok
          ? 'ตั้งค่า line vty 0 4 ให้ใช้ login local และ transport input ssh เท่านั้นแล้ว'
          : 'ต้องตั้งค่า line vty 0 4 ด้วย login local และ transport input ssh',
      };
    }
    case 'lab6.saved': {
      const ok = deviceState.startupSaved && !deviceState.configDirty;
      return {
        passed: ok,
        detailTh: ok
          ? 'บันทึก Running-Config ลง Startup-Config เรียบร้อยแล้ว'
          : 'ยังไม่ได้บันทึก Config (ใช้ copy running-config startup-config หรือ wr)',
      };
    }

    default:
      return { passed: false, detailTh: `ไม่พบ Validator สำหรับ ${validatorKey}` };
  }
}

function resolveLab4Acl(cfg: IosRunningConfig): IosAclConfig | undefined {
  const applied = cfg.interfaces['GigabitEthernet0/0']?.accessGroupIn;
  if (applied && cfg.acls[applied]?.type === 'extended') {
    return cfg.acls[applied];
  }
  if (cfg.acls['GUEST-FILTER']) {
    return cfg.acls['GUEST-FILTER'];
  }
  return Object.values(cfg.acls).find((a) => a.type === 'extended');
}

export function evaluateLabTasks(
  lab: LabScenario,
  deviceStates: Record<string, IosDeviceState>,
): LabTaskStatus[] {
  return lab.tasks.map((task) => {
    const devState = deviceStates[task.deviceId];
    const verdict = evaluateSingleValidator(task.validatorKey, devState);
    return {
      taskId: task.id,
      passed: verdict.passed,
      detailTh: verdict.detailTh,
    };
  });
}

export function runCommandSequence(
  state: IosDeviceState,
  commands: string[],
): { state: IosDeviceState; outputs: string[] } {
  let current = state;
  const outputs: string[] = [];
  for (const cmd of commands) {
    const res = executeIosCommand(current, cmd);
    current = res.state;
    outputs.push(...res.output);
  }
  return { state: current, outputs };
}
