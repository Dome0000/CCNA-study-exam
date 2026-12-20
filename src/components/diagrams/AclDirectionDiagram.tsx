import { useState } from 'react';

type AclDirection = 'in' | 'out';
type TestPacketId = 'http' | 'https' | 'ssh' | 'icmp';

interface TestPacket {
  id: TestPacketId;
  label: string;
  protocol: string;
  src: string;
  dst: string;
  portLabel: string;
  matchedRuleId: number;
  action: 'permit' | 'deny';
  reasonTh: string;
}

interface AclRule {
  seq: number;
  statement: string;
  action: 'permit' | 'deny';
  isImplicit?: boolean;
}

const ACL_RULES: readonly AclRule[] = [
  {
    seq: 10,
    statement: 'permit tcp 192.168.10.0 0.0.0.255 host 10.20.30.50 eq 80',
    action: 'permit',
  },
  {
    seq: 20,
    statement: 'permit tcp 192.168.10.0 0.0.0.255 host 10.20.30.50 eq 443',
    action: 'permit',
  },
  {
    seq: 30,
    statement: 'deny tcp 192.168.10.0 0.0.0.255 host 10.20.30.50 eq 22',
    action: 'deny',
  },
  {
    seq: 999,
    statement: 'deny ip any any  (Implicit Deny — ซ่อนอยู่ท้าย ACL เสมอ)',
    action: 'deny',
    isImplicit: true,
  },
];

const TEST_PACKETS: Record<TestPacketId, TestPacket> = {
  http: {
    id: 'http',
    label: 'HTTP (TCP :80)',
    protocol: 'TCP',
    src: '192.168.10.15',
    dst: '10.20.30.50',
    portLabel: 'TCP/80',
    matchedRuleId: 10,
    action: 'permit',
    reasonTh:
      'ตรงกับบรรทัดที่ 10 (permit tcp ... eq 80) เป็นบรรทัดแรก จึงหยุดการตรวจบรรทัดถัดไปทันที (First-Match) และอนุญาตให้ผ่านไปถึง Server',
  },
  https: {
    id: 'https',
    label: 'HTTPS (TCP :443)',
    protocol: 'TCP',
    src: '192.168.10.15',
    dst: '10.20.30.50',
    portLabel: 'TCP/443',
    matchedRuleId: 20,
    action: 'permit',
    reasonTh:
      'ไม่ตรงบรรทัด 10 (ไม่ใช่พอร์ต 80) → ตรวจต่อบรรทัด 20 ตรงเงื่อนไข eq 443 → อนุญาต (PERMIT) และหยุดตรวจทันที',
  },
  ssh: {
    id: 'ssh',
    label: 'SSH (TCP :22)',
    protocol: 'TCP',
    src: '192.168.10.15',
    dst: '10.20.30.50',
    portLabel: 'TCP/22',
    matchedRuleId: 30,
    action: 'deny',
    reasonTh:
      'ไม่ตรงบรรทัด 10 และ 20 → ตรงกับบรรทัดที่ 30 (deny tcp ... eq 22) → ถูก Drop ทันทีที่อินเทอร์เฟซที่ติด ACL',
  },
  icmp: {
    id: 'icmp',
    label: 'ICMP Ping',
    protocol: 'ICMP',
    src: '192.168.10.15',
    dst: '10.20.30.50',
    portLabel: 'ICMP Echo',
    matchedRuleId: 999,
    action: 'deny',
    reasonTh:
      'ไม่ตรงกับบรรทัด 10, 20, หรือ 30 เลย จึงไหลลงไปชนกฎ "Implicit Deny Any" ที่ซ่อนอยู่ท้าย ACL และถูก Drop (กับดักข้อสอบที่พบบ่อยที่สุด!)',
  },
};

export function AclDirectionDiagram() {
  const [direction, setDirection] = useState<AclDirection>('in');
  const [packetId, setPacketId] = useState<TestPacketId>('icmp');

  const packet = TEST_PACKETS[packetId];
  const isPermitted = packet.action === 'permit';

  return (
    <div className="space-y-4">
      {/* Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Placement Toggle */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ACL Interface Placement">
          <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            Placement:
          </span>
          <button
            type="button"
            onClick={() => setDirection('in')}
            aria-pressed={direction === 'in'}
            className={[
              'rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
              direction === 'in'
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            ].join(' ')}
          >
            Gi0/0 IN (Best Practice)
          </button>
          <button
            type="button"
            onClick={() => setDirection('out')}
            aria-pressed={direction === 'out'}
            className={[
              'rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
              direction === 'out'
                ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            ].join(' ')}
          >
            Gi0/1 OUT
          </button>
        </div>

        {/* Packet Selector */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Fire test packet">
          <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            Test Packet:
          </span>
          {(['http', 'https', 'ssh', 'icmp'] as const).map((id) => {
            const p = TEST_PACKETS[id];
            const active = packetId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPacketId(id)}
                aria-pressed={active}
                className={[
                  'rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                  active
                    ? p.action === 'permit'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
                      : 'border-rose-500 bg-rose-500/15 text-rose-700 dark:border-rose-400 dark:text-rose-300'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                ].join(' ')}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Router ACL Path SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <svg
          viewBox="0 0 680 185"
          className="h-auto w-full"
          role="img"
          aria-label={`Extended ACL ${direction.toUpperCase()} filtering ${packet.label}: ${packet.action.toUpperCase()}`}
        >
          {/* Left Segment (Host -> R1 Gi0/0) */}
          <line
            x1="154"
            y1="92"
            x2="255"
            y2="92"
            className={
              isPermitted || direction === 'out'
                ? 'stroke-cyan-500 dark:stroke-cyan-400'
                : 'stroke-rose-500 dark:stroke-rose-400'
            }
            strokeWidth="3.5"
          />

          {/* Right Segment (R1 Gi0/1 -> Server) */}
          <line
            x1="425"
            y1="92"
            x2="526"
            y2="92"
            className={
              isPermitted
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={isPermitted ? 3.5 : 2}
            strokeDasharray={isPermitted ? undefined : '5 5'}
          />

          {/* Host Node */}
          <g transform="translate(20, 52)">
            <rect
              x="0"
              y="0"
              width="134"
              height="80"
              rx="9"
              className="fill-slate-100 stroke-cyan-500/70 dark:fill-slate-900 dark:stroke-cyan-400/70"
              strokeWidth="1.8"
            />
            <text x="67" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              Source Host
            </text>
            <text x="67" y="42" textAnchor="middle" className="fill-cyan-700 font-mono text-[10px] font-semibold dark:fill-cyan-300">
              192.168.10.15
            </text>
            <text x="67" y="60" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-400">
              Sending: {packet.portLabel}
            </text>
          </g>

          {/* Router R1 */}
          <g transform="translate(255, 42)">
            <rect
              x="0"
              y="0"
              width="170"
              height="100"
              rx="10"
              className="fill-slate-100 stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600"
              strokeWidth="2"
            />
            <text x="85" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              Router R1
            </text>
            <rect
              x="32"
              y="36"
              width="106"
              height="26"
              rx="5"
              className={
                !isPermitted && direction === 'in'
                  ? 'fill-slate-200 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-700'
                  : 'fill-cyan-500/15 stroke-cyan-500/60 dark:fill-cyan-400/15 dark:stroke-cyan-400/60'
              }
            />
            <text x="85" y="53" textAnchor="middle" className="fill-slate-800 font-mono text-[9.5px] font-semibold dark:fill-slate-200">
              Routing Lookup
            </text>
            <text x="14" y="86" className="fill-slate-600 font-mono text-[9px] font-semibold dark:fill-slate-400">
              Gi0/0
            </text>
            <text x="156" y="86" textAnchor="end" className="fill-slate-600 font-mono text-[9px] font-semibold dark:fill-slate-400">
              Gi0/1
            </text>
          </g>

          {/* ACL Checkpoint Shield (either Gi0/0 IN or Gi0/1 OUT) */}
          <g transform={direction === 'in' ? 'translate(228, 68)' : 'translate(414, 68)'}>
            <rect
              x="0"
              y="0"
              width="38"
              height="48"
              rx="7"
              className={
                isPermitted
                  ? 'fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/25 dark:stroke-emerald-400'
                  : 'fill-rose-500/20 stroke-rose-500 dark:fill-rose-400/25 dark:stroke-rose-400'
              }
              strokeWidth="2.2"
            />
            <text
              x="19"
              y="20"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-[9px] font-bold dark:fill-slate-100"
            >
              ACL
            </text>
            <text
              x="19"
              y="33"
              textAnchor="middle"
              className={
                isPermitted
                  ? 'fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-300'
                  : 'fill-rose-700 font-mono text-[10px] font-bold dark:fill-rose-300'
              }
            >
              {isPermitted ? '✓' : '✕'}
            </text>
            <text
              x="19"
              y="62"
              textAnchor="middle"
              className="fill-amber-700 font-mono text-[8.5px] font-bold dark:fill-amber-300"
            >
              {direction === 'in' ? 'IN' : 'OUT'}
            </text>
          </g>

          {/* Server Node */}
          <g transform="translate(526, 52)" opacity={isPermitted ? 1 : 0.45}>
            <rect
              x="0"
              y="0"
              width="134"
              height="80"
              rx="9"
              className={
                isPermitted
                  ? 'fill-emerald-500/15 stroke-emerald-500 dark:fill-emerald-400/15 dark:stroke-emerald-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth="1.8"
            />
            <text x="67" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              Target Server
            </text>
            <text x="67" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-semibold dark:fill-emerald-300">
              10.20.30.50
            </text>
            <text
              x="67"
              y="60"
              textAnchor="middle"
              className={
                isPermitted
                  ? 'fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-300'
                  : 'fill-rose-600 font-mono text-[9.5px] font-bold dark:fill-rose-400'
              }
            >
              {isPermitted ? '✓ DELIVERED' : '✕ DROPPED'}
            </text>
          </g>

          {/* Outcome Banner */}
          <text
            x="340"
            y="170"
            textAnchor="middle"
            className={
              isPermitted
                ? 'fill-emerald-700 font-mono text-[10.5px] font-bold dark:fill-emerald-300'
                : 'fill-rose-700 font-mono text-[10.5px] font-bold dark:fill-rose-300'
            }
          >
            {isPermitted
              ? `RESULT: PERMITTED at Gi0/${direction === 'in' ? '0 IN' : '1 OUT'} (Matched Sequence ${packet.matchedRuleId})`
              : `RESULT: DROPPED at Gi0/${direction === 'in' ? '0 IN' : '1 OUT'} (${packet.matchedRuleId === 999 ? 'Implicit Deny Any' : `Matched Sequence ${packet.matchedRuleId}`})`}
          </text>
        </svg>
      </div>

      {/* Sequential Top-Down ACL Evaluation Table */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
            ip access-list extended WEB_POLICY
          </span>
          <span className="font-mono text-[11px] text-cyan-700 dark:text-cyan-300">
            interface Gi0/{direction === 'in' ? '0' : '1'} → ip access-group WEB_POLICY {direction}
          </span>
        </div>

        <div className="mt-2.5 space-y-1.5 font-mono text-[11px]">
          {ACL_RULES.map((rule) => {
            const isMatched = rule.seq === packet.matchedRuleId;
            const isSkipped = rule.seq < packet.matchedRuleId;

            return (
              <div
                key={rule.seq}
                className={[
                  'flex flex-wrap items-center justify-between gap-2 rounded-md border px-2.5 py-1.5',
                  isMatched
                    ? rule.action === 'permit'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                      : 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200'
                    : rule.isImplicit
                      ? 'border-dashed border-slate-300 bg-white/60 text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-400'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300',
                ].join(' ')}
              >
                <div>
                  <span className="mr-2 font-bold opacity-70">
                    {rule.isImplicit ? 'EOF' : `${rule.seq}`}
                  </span>
                  <span>{rule.statement}</span>
                </div>
                <span className="text-[10px] font-bold uppercase">
                  {isMatched
                    ? rule.action === 'permit'
                      ? '✓ MATCH → PERMIT'
                      : '✕ MATCH → DENY'
                    : isSkipped
                      ? 'No Match ↓'
                      : 'Not Reached'}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {packet.reasonTh}
        </p>

        <div className="mt-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-semibold">หลักการวาง ACL (CCNA Best Practice): </span>
          {direction === 'in'
            ? 'Extended ACL ควรวางใกล้ต้นทาง (Gi0/0 IN) เพื่อทิ้งแพ็กเก็ตที่ไม่ต้องการตั้งแต่ก่อนเข้า Routing Process ช่วยประหยัด CPU และ Bandwidth'
            : 'การวาง Extended ACL ที่ขาออก (Gi0/1 OUT) ยังทำงานได้ แต่ Router ต้องเสียแรงทำ Routing Lookup ก่อนแล้วค่อย Drop — ต่างจาก Standard ACL ที่ควรวางใกล้ปลายทาง (Destination)'}
        </div>
      </div>
    </div>
  );
}
