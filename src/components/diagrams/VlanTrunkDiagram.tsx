import { useState } from 'react';

type VlanTrafficMode = 'vlan10' | 'vlan20' | 'native99';

interface TrafficScenario {
  id: VlanTrafficMode;
  labelEn: string;
  labelTh: string;
  vlanId: number;
  isTagged: boolean;
  tpidHex: string;
  srcHost: string;
  dstHost: string;
  explanationTh: string;
  nativeNoteTh: string;
  cliSnippet: string;
}

const TRAFFIC_SCENARIOS: Record<VlanTrafficMode, TrafficScenario> = {
  vlan10: {
    id: 'vlan10',
    labelEn: 'VLAN 10 (Sales)',
    labelTh: 'ส่งเฟรมจาก PC-A → PC-C',
    vlanId: 10,
    isTagged: true,
    tpidHex: '0x8100 | VID=10',
    srcHost: 'PC-A (192.168.10.11)',
    dstHost: 'PC-C (192.168.10.21)',
    explanationTh:
      'PC-A ส่ง Ethernet Frame แบบ Untagged เข้าพอร์ต Access Fa0/1 ของ SW1 → SW1 เติม 802.1Q Tag (4 bytes, VID = 10) ก่อนส่งข้าม Trunk Gi0/1 → SW2 อ่าน Tag แล้วถอด Tag ออก (Untag) ก่อนส่งต่อให้ PC-C บนพอร์ต Fa0/1 โดย PC-B และ PC-D (VLAN 20) จะไม่ได้รับเฟรมนี้',
    nativeNoteTh:
      'Broadcast Domain ของ VLAN 10 ถูกแยกขาดจาก VLAN 20 โดยสมบูรณ์ หากต้องการสื่อสารข้าม VLAN ต้องส่งผ่าน Router (Router-on-a-Stick) หรือ Layer 3 Switch (SVI)',
    cliSnippet:
      'SW1(config-if)# switchport mode trunk\nSW1(config-if)# switchport trunk allowed vlan 10,20,99\nSW1(config-if)# switchport trunk native vlan 99',
  },
  vlan20: {
    id: 'vlan20',
    labelEn: 'VLAN 20 (IT)',
    labelTh: 'ส่งเฟรมจาก PC-B → PC-D',
    vlanId: 20,
    isTagged: true,
    tpidHex: '0x8100 | VID=20',
    srcHost: 'PC-B (192.168.20.11)',
    dstHost: 'PC-D (192.168.20.21)',
    explanationTh:
      'PC-B ส่งเฟรมแบบ Untagged เข้าพอร์ต Access Fa0/2 ของ SW1 → SW1 แปะ 802.1Q Tag (VID = 20) ระหว่างข้ามลิงก์ Trunk Gi0/1 → SW2 ตรวจสอบ Allowed VLAN List แล้วถอด Tag ออกก่อนส่งไปยัง PC-D บนพอร์ต Fa0/2 เท่านั้น',
    nativeNoteTh:
      'สวิตช์จะอนุญาตเฉพาะ VLAN ที่อยู่ใน Allowed List (เช่น 10,20,99) ข้าม Trunk ได้ หากลืมเพิ่ม VLAN 20 ในคำสั่ง switchport trunk allowed vlan เฟรมจะถูก Drop ทันที',
    cliSnippet:
      'SW1(config)# vlan 20\nSW1(config-vlan)# name IT\nSW1(config-if)# switchport mode access\nSW1(config-if)# switchport access vlan 20',
  },
  native99: {
    id: 'native99',
    labelEn: 'Native VLAN 99 (Untagged)',
    labelTh: 'เฟรม Control/Management ไม่ติด Tag',
    vlanId: 99,
    isTagged: false,
    tpidHex: 'UNTAGGED (Native VLAN 99)',
    srcHost: 'SW1 Management / CDP',
    dstHost: 'SW2 Management / Native',
    explanationTh:
      'เฟรมที่อยู่ใน Native VLAN (กำหนดเป็น VLAN 99 เพื่อความปลอดภัยแทนค่าเริ่มต้น VLAN 1) จะวิ่งข้าม Trunk Gi0/1 แบบ "ไม่ใส่ 802.1Q Tag" (Untagged) ทั้งฝั่งส่งและฝั่งรับต้องตั้งค่า Native VLAN ให้ตรงกัน',
    nativeNoteTh:
      'กับดักข้อสอบ CCNA: หาก SW1 ตั้ง Native VLAN 99 แต่ SW2 ยังเป็น VLAN 1 (Native VLAN Mismatch) จะเกิดข้อความแจ้งเตือนจาก CDP และอาจทำให้ทราฟฟิกข้าม VLAN ผิดพลาดหรือเสี่ยงต่อ VLAN Hopping Attack',
    cliSnippet:
      'SW1(config-if)# switchport trunk native vlan 99\nSW2(config-if)# switchport trunk native vlan 99\nSW1# show interfaces trunk',
  },
};

export function VlanTrunkDiagram() {
  const [mode, setMode] = useState<VlanTrafficMode>('vlan10');
  const scenario = TRAFFIC_SCENARIOS[mode];

  const isV10 = mode === 'vlan10';
  const isV20 = mode === 'vlan20';
  const isNative = mode === 'native99';

  const trunkStroke = isV10
    ? 'stroke-cyan-500 dark:stroke-cyan-400'
    : isV20
      ? 'stroke-emerald-500 dark:stroke-emerald-400'
      : 'stroke-amber-500 dark:stroke-amber-400';

  const tagFill = isV10
    ? 'fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400'
    : isV20
      ? 'fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400'
      : 'fill-amber-500/20 stroke-amber-500 dark:fill-amber-400/20 dark:stroke-amber-400';

  return (
    <div className="space-y-4">
      {/* Mode Selector Buttons */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select VLAN traffic simulation">
        {(['vlan10', 'vlan20', 'native99'] as const).map((key) => {
          const item = TRAFFIC_SCENARIOS[key];
          const active = mode === key;
          const activeStyle =
            key === 'vlan10'
              ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
              : key === 'vlan20'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
                : 'border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300';

          return (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              aria-pressed={active}
              className={[
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                active
                  ? activeStyle
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
              ].join(' ')}
            >
              {item.labelEn}
            </button>
          );
        })}
      </div>

      {/* Topology SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <svg
          viewBox="0 0 680 260"
          className="h-auto w-full"
          role="img"
          aria-label={`VLAN Trunking topology highlighting ${scenario.labelEn}`}
        >
          {/* Left Access Links (SW1) */}
          <line
            x1="125"
            y1="62"
            x2="205"
            y2="112"
            className={
              isV10
                ? 'stroke-cyan-500 dark:stroke-cyan-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={isV10 ? 3.2 : 1.8}
          />
          <line
            x1="125"
            y1="192"
            x2="205"
            y2="142"
            className={
              isV20
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={isV20 ? 3.2 : 1.8}
          />

          {/* Right Access Links (SW2) */}
          <line
            x1="475"
            y1="112"
            x2="555"
            y2="62"
            className={
              isV10
                ? 'stroke-cyan-500 dark:stroke-cyan-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={isV10 ? 3.2 : 1.8}
          />
          <line
            x1="475"
            y1="142"
            x2="555"
            y2="192"
            className={
              isV20
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={isV20 ? 3.2 : 1.8}
          />

          {/* Center 802.1Q Trunk Link */}
          <line
            x1="285"
            y1="126"
            x2="395"
            y2="126"
            className={trunkStroke}
            strokeWidth="4.5"
            strokeDasharray={isNative ? '7 4' : undefined}
          />

          {/* Trunk Badge */}
          <rect
            x="294"
            y="84"
            width="92"
            height="32"
            rx="6"
            className={tagFill}
            strokeWidth="1.5"
          />
          <text
            x="340"
            y="98"
            textAnchor="middle"
            className="fill-slate-900 font-mono text-[9.5px] font-bold dark:fill-slate-100"
          >
            {scenario.isTagged ? '802.1Q TAGGED' : 'UNTAGGED'}
          </text>
          <text
            x="340"
            y="110"
            textAnchor="middle"
            className="fill-slate-700 font-mono text-[9px] font-semibold dark:fill-slate-200"
          >
            {scenario.isTagged ? `VID = ${scenario.vlanId}` : 'Native VLAN 99'}
          </text>

          <text
            x="340"
            y="144"
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[10px] font-semibold dark:fill-slate-400"
          >
            Gi0/1 ↔ Gi0/1 (Trunk)
          </text>
          <text
            x="340"
            y="157"
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[9px] dark:fill-slate-500"
          >
            Allowed: 10, 20, 99
          </text>

          {/* SW1 Box */}
          <g transform="translate(200, 96)">
            <rect
              x="0"
              y="0"
              width="86"
              height="60"
              rx="8"
              className={
                isNative
                  ? 'fill-amber-500/15 stroke-amber-500 dark:fill-amber-400/15 dark:stroke-amber-400'
                  : 'fill-slate-100 stroke-cyan-500/70 dark:fill-slate-900 dark:stroke-cyan-400/70'
              }
              strokeWidth="2"
            />
            <text
              x="43"
              y="24"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100"
            >
              SW1
            </text>
            <text
              x="43"
              y="39"
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400"
            >
              L2 Switch
            </text>
            <text
              x="43"
              y="51"
              textAnchor="middle"
              className="fill-cyan-700 font-mono text-[8.5px] dark:fill-cyan-300"
            >
              {scenario.isTagged ? '+ Insert Tag' : 'Keep Untagged'}
            </text>
          </g>

          {/* SW2 Box */}
          <g transform="translate(394, 96)">
            <rect
              x="0"
              y="0"
              width="86"
              height="60"
              rx="8"
              className={
                isNative
                  ? 'fill-amber-500/15 stroke-amber-500 dark:fill-amber-400/15 dark:stroke-amber-400'
                  : 'fill-slate-100 stroke-cyan-500/70 dark:fill-slate-900 dark:stroke-cyan-400/70'
              }
              strokeWidth="2"
            />
            <text
              x="43"
              y="24"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100"
            >
              SW2
            </text>
            <text
              x="43"
              y="39"
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400"
            >
              L2 Switch
            </text>
            <text
              x="43"
              y="51"
              textAnchor="middle"
              className="fill-emerald-700 font-mono text-[8.5px] dark:fill-emerald-300"
            >
              {scenario.isTagged ? '- Strip Tag' : 'Accept Native'}
            </text>
          </g>

          {/* Port labels */}
          <text x="165" y="76" className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400">
            Fa0/1 (Acc)
          </text>
          <text x="165" y="182" className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400">
            Fa0/2 (Acc)
          </text>
          <text x="488" y="76" className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400">
            Fa0/1 (Acc)
          </text>
          <text x="488" y="182" className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400">
            Fa0/2 (Acc)
          </text>

          {/* PC-A (VLAN 10) */}
          <g transform="translate(18, 28)" opacity={isV10 ? 1 : 0.45}>
            <rect
              x="0"
              y="0"
              width="112"
              height="62"
              rx="8"
              className={
                isV10
                  ? 'fill-cyan-500/15 stroke-cyan-500 dark:fill-cyan-400/15 dark:stroke-cyan-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={isV10 ? 2 : 1.2}
            />
            <text
              x="56"
              y="20"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-slate-100"
            >
              PC-A (TX)
            </text>
            <text
              x="56"
              y="35"
              textAnchor="middle"
              className="fill-cyan-700 font-mono text-[9.5px] font-semibold dark:fill-cyan-300"
            >
              VLAN 10 • Sales
            </text>
            <text
              x="56"
              y="50"
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400"
            >
              192.168.10.11
            </text>
          </g>

          {/* PC-B (VLAN 20) */}
          <g transform="translate(18, 162)" opacity={isV20 ? 1 : 0.45}>
            <rect
              x="0"
              y="0"
              width="112"
              height="62"
              rx="8"
              className={
                isV20
                  ? 'fill-emerald-500/15 stroke-emerald-500 dark:fill-emerald-400/15 dark:stroke-emerald-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={isV20 ? 2 : 1.2}
            />
            <text
              x="56"
              y="20"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-slate-100"
            >
              PC-B (TX)
            </text>
            <text
              x="56"
              y="35"
              textAnchor="middle"
              className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-300"
            >
              VLAN 20 • IT
            </text>
            <text
              x="56"
              y="50"
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400"
            >
              192.168.20.11
            </text>
          </g>

          {/* PC-C (VLAN 10) */}
          <g transform="translate(550, 28)" opacity={isV10 ? 1 : 0.45}>
            <rect
              x="0"
              y="0"
              width="112"
              height="62"
              rx="8"
              className={
                isV10
                  ? 'fill-cyan-500/15 stroke-cyan-500 dark:fill-cyan-400/15 dark:stroke-cyan-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={isV10 ? 2 : 1.2}
            />
            <text
              x="56"
              y="20"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-slate-100"
            >
              PC-C {isV10 ? '✓ RX' : '(Isolated)'}
            </text>
            <text
              x="56"
              y="35"
              textAnchor="middle"
              className="fill-cyan-700 font-mono text-[9.5px] font-semibold dark:fill-cyan-300"
            >
              VLAN 10 • Sales
            </text>
            <text
              x="56"
              y="50"
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400"
            >
              192.168.10.21
            </text>
          </g>

          {/* PC-D (VLAN 20) */}
          <g transform="translate(550, 162)" opacity={isV20 ? 1 : 0.45}>
            <rect
              x="0"
              y="0"
              width="112"
              height="62"
              rx="8"
              className={
                isV20
                  ? 'fill-emerald-500/15 stroke-emerald-500 dark:fill-emerald-400/15 dark:stroke-emerald-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={isV20 ? 2 : 1.2}
            />
            <text
              x="56"
              y="20"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-slate-100"
            >
              PC-D {isV20 ? '✓ RX' : '(Isolated)'}
            </text>
            <text
              x="56"
              y="35"
              textAnchor="middle"
              className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-300"
            >
              VLAN 20 • IT
            </text>
            <text
              x="56"
              y="50"
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400"
            >
              192.168.20.21
            </text>
          </g>

          {/* 802.1Q Frame Anatomy Strip at bottom */}
          <g transform="translate(18, 234)">
            <text x="0" y="13" className="fill-slate-500 font-mono text-[9px] font-semibold dark:fill-slate-400">
              TRUNK FRAME:
            </text>
            <rect x="82" y="0" width="84" height="20" rx="3" className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700" />
            <text x="124" y="13" textAnchor="middle" className="fill-slate-700 font-mono text-[9px] dark:fill-slate-300">
              Dst MAC (6B)
            </text>
            <rect x="170" y="0" width="84" height="20" rx="3" className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700" />
            <text x="212" y="13" textAnchor="middle" className="fill-slate-700 font-mono text-[9px] dark:fill-slate-300">
              Src MAC (6B)
            </text>

            {scenario.isTagged ? (
              <>
                <rect x="258" y="0" width="144" height="20" rx="3" className={tagFill} strokeWidth="1.5" />
                <text x="330" y="13" textAnchor="middle" className="fill-slate-900 font-mono text-[9px] font-bold dark:fill-slate-100">
                  802.1Q Tag 4B ({scenario.tpidHex})
                </text>
              </>
            ) : (
              <>
                <rect
                  x="258"
                  y="0"
                  width="144"
                  height="20"
                  rx="3"
                  className="fill-amber-500/10 stroke-amber-500 dark:fill-amber-400/10 dark:stroke-amber-400"
                  strokeDasharray="4 3"
                />
                <text x="330" y="13" textAnchor="middle" className="fill-amber-800 font-mono text-[9px] font-bold dark:fill-amber-300">
                  No 802.1Q Tag (Native 99)
                </text>
              </>
            )}

            <rect x="406" y="0" width="84" height="20" rx="3" className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700" />
            <text x="448" y="13" textAnchor="middle" className="fill-slate-700 font-mono text-[9px] dark:fill-slate-300">
              Type/Len (2B)
            </text>
            <rect x="494" y="0" width="98" height="20" rx="3" className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700" />
            <text x="543" y="13" textAnchor="middle" className="fill-slate-700 font-mono text-[9px] dark:fill-slate-300">
              Data Payload
            </text>
            <rect x="596" y="0" width="66" height="20" rx="3" className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700" />
            <text x="629" y="13" textAnchor="middle" className="fill-slate-700 font-mono text-[9px] dark:fill-slate-300">
              FCS (4B)
            </text>
          </g>
        </svg>
      </div>

      {/* Explanation & CLI Snippet */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60 lg:col-span-7">
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            {scenario.labelEn} — {scenario.labelTh}
          </div>
          <p className="leading-relaxed text-slate-700 dark:text-slate-300">
            {scenario.explanationTh}
          </p>
          <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-amber-900 dark:text-amber-200">
            <span className="font-semibold">หมายเหตุสำคัญ: </span>
            {scenario.nativeNoteTh}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 text-slate-100 lg:col-span-5">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
            Cisco IOS Configuration Reference
          </div>
          <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-emerald-300">
            {scenario.cliSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
