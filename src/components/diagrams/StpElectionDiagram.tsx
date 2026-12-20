import { useState } from 'react';

type StpInspectTarget = 'sw1' | 'sw2' | 'sw3' | 'blocked-link';

interface StpNodeInfo {
  id: StpInspectTarget;
  titleEn: string;
  badgeText: string;
  badgeTone: 'cyan' | 'emerald' | 'amber' | 'rose';
  bridgeId: string;
  priorityDetail: string;
  rootPathCost: string;
  ports: { port: string; peer: string; role: string; state: string; cost: number }[];
  explanationTh: string;
  examTipTh: string;
}

const STP_INFO: Record<StpInspectTarget, StpNodeInfo> = {
  sw1: {
    id: 'sw1',
    titleEn: 'SW1 — Root Bridge (VLAN 1)',
    badgeText: 'ROOT BRIDGE',
    badgeTone: 'cyan',
    bridgeId: '24577 (24576 + SysID 1) • 000A.1111.1111',
    priorityDetail: 'Configured: spanning-tree vlan 1 root primary (Priority 24576)',
    rootPathCost: '0 (Self)',
    ports: [
      { port: 'Gi0/1', peer: 'SW2 Gi0/1', role: 'Designated (DP)', state: 'Forwarding', cost: 4 },
      { port: 'Gi0/2', peer: 'SW3 Gi0/1', role: 'Designated (DP)', state: 'Forwarding', cost: 4 },
    ],
    explanationTh:
      'SW1 ชนะการเลือกตั้ง Root Bridge เพราะมีค่า Bridge ID (BID) ต่ำที่สุด (Priority 24576 ต่ำกว่าค่า Default 32768 ของ SW2 และ SW3) พอร์ตทุกพอร์ตบน Root Bridge จะมีสถานะเป็น Designated Port (DP) และ Forwarding เสมอ',
    examTipTh:
      'Bridge ID = Priority (ทวีคูณของ 4096) + Extended System ID (VLAN ID) + Base MAC Address ใครค่าน้อยสุดได้เป็น Root Bridge',
  },
  sw2: {
    id: 'sw2',
    titleEn: 'SW2 — Non-Root Switch',
    badgeText: 'NON-ROOT',
    badgeTone: 'emerald',
    bridgeId: '32769 (32768 + SysID 1) • 000B.2222.2222',
    priorityDetail: 'Default Priority 32768 + VLAN 1 = 32769',
    rootPathCost: '4 (via Gi0/1 • 1 Gbps)',
    ports: [
      { port: 'Gi0/1', peer: 'SW1 Gi0/1', role: 'Root Port (RP)', state: 'Forwarding', cost: 4 },
      { port: 'Gi0/2', peer: 'SW3 Gi0/2', role: 'Designated (DP)', state: 'Forwarding', cost: 4 },
    ],
    explanationTh:
      'SW2 เลือก Gi0/1 เป็น Root Port (RP) เพราะมี Root Path Cost ต่ำสุด (= 4 ผ่านลิงก์ 1 Gbps ไปหา SW1 โดยตรง) ส่วนบนลิงก์ที่เชื่อมกับ SW3 ทั้งคู่มี Cost ไป Root เท่ากันคือ 4 แต่ SW2 มี MAC Address ต่ำกว่า (000B < 000C) จึงชนะเป็น Designated Port (DP)',
    examTipTh:
      'Non-Root Switch แต่ละตัวจะมี Root Port (RP) ได้เพียง 1 พอร์ตเท่านั้นต่อหนึ่ง VLAN',
  },
  sw3: {
    id: 'sw3',
    titleEn: 'SW3 — Non-Root Switch (Loop Breaker)',
    badgeText: 'HAS BLOCKED PORT',
    badgeTone: 'rose',
    bridgeId: '32769 (32768 + SysID 1) • 000C.3333.3333',
    priorityDetail: 'Default Priority 32768 + VLAN 1 = 32769',
    rootPathCost: '4 (via Gi0/1 • 1 Gbps)',
    ports: [
      { port: 'Gi0/1', peer: 'SW1 Gi0/2', role: 'Root Port (RP)', state: 'Forwarding', cost: 4 },
      { port: 'Gi0/2', peer: 'SW2 Gi0/2', role: 'Alternate (Altn)', state: 'Discarding / BLK', cost: 4 },
    ],
    explanationTh:
      'SW3 เลือก Gi0/1 เป็น Root Port (RP) ด้วย Cost 4 ไปยัง SW1 ส่วนพอร์ต Gi0/2 แพ้การเทียบ Sender Bridge ID ให้กับ SW2 (000C > 000B) จึงถูกกำหนดเป็น Alternate Port (Discarding ใน Rapid-PVST+ / Blocking ใน 802.1D) เพื่อตัด Layer 2 Loop',
    examTipTh:
      'ใน Rapid-PVST+ (802.1w) สถานะพอร์ตลดเหลือเพียง 3 สถานะคือ Discarding, Learning และ Forwarding (รวม Disabled/Blocking/Listening เป็น Discarding)',
  },
  'blocked-link': {
    id: 'blocked-link',
    titleEn: 'Segment Tiebreaker: SW2 Gi0/2 ↔ SW3 Gi0/2',
    badgeText: 'LOOP PREVENTION',
    badgeTone: 'amber',
    bridgeId: 'SW2 (32769.000B...) vs SW3 (32769.000C...)',
    priorityDetail: 'Tiebreaker Order: 1) Root Path Cost → 2) Sender BID → 3) Sender Port ID',
    rootPathCost: 'Equal Cost (4 vs 4) → Decided by Lower MAC',
    ports: [
      { port: 'SW2 Gi0/2', peer: 'Segment Winner', role: 'Designated (DP)', state: 'Forwarding', cost: 4 },
      { port: 'SW3 Gi0/2', peer: 'Loop Breaker', role: 'Alternate (Altn)', state: 'Discarding / BLK', cost: 4 },
    ],
    explanationTh:
      'ทุก Network Segment ต้องมี Designated Port เพียง 1 ฝั่งเพื่อป้องกัน Broadcast Storm — บนลิงก์ SW2↔SW3 ทั้งสองตัวมี Root Path Cost = 4 เท่ากัน และ Priority = 32769 เท่ากัน จึงตัดสินด้วย MAC Address: SW2 (000B) < SW3 (000C) ส่งผลให้ SW2 Gi0/2 เป็น DP และ SW3 Gi0/2 เป็น Alternate (Blocking)',
    examTipTh:
      'หากลิงก์ SW3 Gi0/1 ไป SW1 ขาด Rapid-PVST+ จะสลับ SW3 Gi0/2 จาก Alternate เป็น Root Port ภายในไม่กี่ร้อยมิลลิวินาที (เร็วกว่า 802.1D ที่ใช้ 30–50 วินาที)',
  },
};

const COST_TABLE = [
  { speed: '10 Mbps', cost: 100 },
  { speed: '100 Mbps (FastEthernet)', cost: 19 },
  { speed: '1 Gbps (GigabitEthernet)', cost: 4 },
  { speed: '10 Gbps (TenGigabit)', cost: 2 },
] as const;

export function StpElectionDiagram() {
  const [selected, setSelected] = useState<StpInspectTarget>('sw1');
  const [showCostTable, setShowCostTable] = useState(false);

  const info = STP_INFO[selected];

  const badgeClass =
    info.badgeTone === 'cyan'
      ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
      : info.badgeTone === 'emerald'
        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
        : info.badgeTone === 'rose'
          ? 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
          : 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300';

  return (
    <div className="space-y-4">
      {/* Selector Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Inspect STP switch or link">
          {(
            [
              ['sw1', 'SW1 (Root Bridge)'],
              ['sw2', 'SW2 (Non-Root)'],
              ['sw3', 'SW3 (Blocked Port)'],
              ['blocked-link', 'SW2 ↔ SW3 Tiebreaker'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelected(id)}
              aria-pressed={selected === id}
              className={[
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                selected === id
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCostTable((prev) => !prev)}
          aria-expanded={showCostTable}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-[11px] font-medium text-slate-700 transition hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          {showCostTable ? 'ซ่อนตาราง STP Cost' : 'ดูตาราง IEEE STP Cost'}
        </button>
      </div>

      {showCostTable && (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/70 sm:grid-cols-4">
          {COST_TABLE.map((row) => (
            <div
              key={row.speed}
              className="rounded border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="text-[10px] text-slate-500 dark:text-slate-400">{row.speed}</div>
              <div className="mt-0.5 font-bold text-cyan-700 dark:text-cyan-300">
                Cost = {row.cost}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Triangle Topology SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <svg
          viewBox="0 0 640 270"
          className="h-auto w-full"
          role="img"
          aria-label="Rapid-PVST+ STP 3-switch election topology"
        >
          {/* Links */}
          {/* SW1 -> SW2 (1Gbps Cost 4) */}
          <line
            x1="280"
            y1="86"
            x2="155"
            y2="188"
            className={
              selected === 'sw1' || selected === 'sw2'
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-slate-400 dark:stroke-slate-600'
            }
            strokeWidth={selected === 'sw1' || selected === 'sw2' ? 3.5 : 2.2}
          />
          {/* SW1 -> SW3 (1Gbps Cost 4) */}
          <line
            x1="360"
            y1="86"
            x2="485"
            y2="188"
            className={
              selected === 'sw1' || selected === 'sw3'
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-slate-400 dark:stroke-slate-600'
            }
            strokeWidth={selected === 'sw1' || selected === 'sw3' ? 3.5 : 2.2}
          />
          {/* SW2 <-> SW3 (Blocked segment) */}
          <line
            x1="205"
            y1="214"
            x2="435"
            y2="214"
            className={
              selected === 'blocked-link'
                ? 'stroke-amber-500 dark:stroke-amber-400'
                : 'stroke-rose-500/80 dark:stroke-rose-400/80'
            }
            strokeWidth={selected === 'blocked-link' ? 4 : 2.5}
            strokeDasharray="7 5"
          />

          {/* Link Speed Labels */}
          <text
            x="192"
            y="128"
            className="fill-slate-500 font-mono text-[9.5px] font-semibold dark:fill-slate-400"
          >
            1 Gbps (Cost 4)
          </text>
          <text
            x="408"
            y="128"
            className="fill-slate-500 font-mono text-[9.5px] font-semibold dark:fill-slate-400"
          >
            1 Gbps (Cost 4)
          </text>
          <text
            x="320"
            y="236"
            textAnchor="middle"
            className="fill-rose-600 font-mono text-[9.5px] font-semibold dark:fill-rose-400"
          >
            1 Gbps (Cost 4) — Loop Blocked at SW3 Gi0/2
          </text>

          {/* Port Role Badges */}
          {/* SW1 Gi0/1 DP */}
          <g transform="translate(226, 86)">
            <rect width="46" height="18" rx="4" className="fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400" />
            <text x="23" y="12" textAnchor="middle" className="fill-emerald-800 font-mono text-[9px] font-bold dark:fill-emerald-300">
              G0/1 DP
            </text>
          </g>
          {/* SW1 Gi0/2 DP */}
          <g transform="translate(368, 86)">
            <rect width="46" height="18" rx="4" className="fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400" />
            <text x="23" y="12" textAnchor="middle" className="fill-emerald-800 font-mono text-[9px] font-bold dark:fill-emerald-300">
              G0/2 DP
            </text>
          </g>
          {/* SW2 Gi0/1 RP */}
          <g transform="translate(136, 152)">
            <rect width="46" height="18" rx="4" className="fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400" />
            <text x="23" y="12" textAnchor="middle" className="fill-cyan-800 font-mono text-[9px] font-bold dark:fill-cyan-300">
              G0/1 RP
            </text>
          </g>
          {/* SW3 Gi0/1 RP */}
          <g transform="translate(458, 152)">
            <rect width="46" height="18" rx="4" className="fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400" />
            <text x="23" y="12" textAnchor="middle" className="fill-cyan-800 font-mono text-[9px] font-bold dark:fill-cyan-300">
              G0/1 RP
            </text>
          </g>
          {/* SW2 Gi0/2 DP */}
          <g transform="translate(216, 193)">
            <rect width="48" height="18" rx="4" className="fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400" />
            <text x="24" y="12" textAnchor="middle" className="fill-emerald-800 font-mono text-[9px] font-bold dark:fill-emerald-300">
              G0/2 DP
            </text>
          </g>
          {/* SW3 Gi0/2 BLK */}
          <g transform="translate(366, 193)">
            <rect width="60" height="18" rx="4" className="fill-rose-500/20 stroke-rose-500 dark:fill-rose-400/20 dark:stroke-rose-400" />
            <text x="30" y="12" textAnchor="middle" className="fill-rose-800 font-mono text-[9px] font-bold dark:fill-rose-300">
              G0/2 BLK ✕
            </text>
          </g>

          {/* SW1 Root Node */}
          <g transform="translate(238, 16)" className="cursor-pointer" onClick={() => setSelected('sw1')}>
            <rect
              x="0"
              y="0"
              width="164"
              height="68"
              rx="10"
              className={
                selected === 'sw1'
                  ? 'fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400'
                  : 'fill-slate-100 stroke-cyan-500/60 dark:fill-slate-900 dark:stroke-cyan-400/60'
              }
              strokeWidth={selected === 'sw1' ? 2.5 : 1.5}
            />
            <text x="82" y="21" textAnchor="middle" className="fill-cyan-700 font-mono text-[9.5px] font-bold dark:fill-cyan-300">
              ★ ROOT BRIDGE
            </text>
            <text x="82" y="38" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              SW1
            </text>
            <text x="82" y="54" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              Pri 24577 • 000A.1111.1111
            </text>
          </g>

          {/* SW2 Node */}
          <g transform="translate(48, 180)" className="cursor-pointer" onClick={() => setSelected('sw2')}>
            <rect
              x="0"
              y="0"
              width="158"
              height="68"
              rx="10"
              className={
                selected === 'sw2'
                  ? 'fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={selected === 'sw2' ? 2.5 : 1.5}
            />
            <text x="79" y="20" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-bold dark:fill-emerald-300">
              NON-ROOT (RPC = 4)
            </text>
            <text x="79" y="37" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              SW2
            </text>
            <text x="79" y="54" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              Pri 32769 • 000B.2222.2222
            </text>
          </g>

          {/* SW3 Node */}
          <g transform="translate(434, 180)" className="cursor-pointer" onClick={() => setSelected('sw3')}>
            <rect
              x="0"
              y="0"
              width="158"
              height="68"
              rx="10"
              className={
                selected === 'sw3'
                  ? 'fill-rose-500/20 stroke-rose-500 dark:fill-rose-400/20 dark:stroke-rose-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={selected === 'sw3' ? 2.5 : 1.5}
            />
            <text x="79" y="20" textAnchor="middle" className="fill-rose-700 font-mono text-[9px] font-bold dark:fill-rose-300">
              NON-ROOT (RPC = 4)
            </text>
            <text x="79" y="37" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              SW3
            </text>
            <text x="79" y="54" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              Pri 32769 • 000C.3333.3333
            </text>
          </g>
        </svg>
      </div>

      {/* Inspector Details */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h5 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {info.titleEn}
          </h5>
          <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${badgeClass}`}>
            {info.badgeText}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-2">
          <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-slate-500 dark:text-slate-400">Bridge ID: </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{info.bridgeId}</span>
          </div>
          <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950">
            <span className="text-slate-500 dark:text-slate-400">Root Path Cost: </span>
            <span className="font-semibold text-cyan-700 dark:text-cyan-300">{info.rootPathCost}</span>
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {info.explanationTh}
        </p>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-1.5 pr-3">Port</th>
                <th className="py-1.5 pr-3">Peer</th>
                <th className="py-1.5 pr-3">Role</th>
                <th className="py-1.5 pr-3">State</th>
                <th className="py-1.5">Cost</th>
              </tr>
            </thead>
            <tbody>
              {info.ports.map((row) => (
                <tr key={row.port} className="border-b border-slate-200/70 last:border-0 dark:border-slate-800/70">
                  <td className="py-1.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">{row.port}</td>
                  <td className="py-1.5 pr-3 text-slate-600 dark:text-slate-400">{row.peer}</td>
                  <td className="py-1.5 pr-3 font-semibold text-cyan-700 dark:text-cyan-300">{row.role}</td>
                  <td className="py-1.5 pr-3">
                    <span
                      className={
                        row.state.includes('BLK')
                          ? 'font-semibold text-rose-600 dark:text-rose-400'
                          : 'font-semibold text-emerald-600 dark:text-emerald-400'
                      }
                    >
                      {row.state}
                    </span>
                  </td>
                  <td className="py-1.5 text-slate-700 dark:text-slate-300">{row.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-semibold">Exam Tip: </span>
          {info.examTipTh}
        </div>
      </div>
    </div>
  );
}
