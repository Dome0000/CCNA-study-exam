import { useState } from 'react';

type NatStepIndex = 0 | 1 | 2 | 3;

interface NatStep {
  index: NatStepIndex;
  titleEn: string;
  directionLabel: string;
  srcSocket: string;
  dstSocket: string;
  activeSegment: 'inside' | 'router' | 'outside' | 'return';
  highlightedTerms: ('inside-local' | 'inside-global' | 'outside-local' | 'outside-global')[];
  explanationTh: string;
}

const NAT_STEPS: readonly NatStep[] = [
  {
    index: 0,
    titleEn: '1. Outbound (Inside LAN)',
    directionLabel: 'Host → R1-NAT (Gi0/0 inside)',
    srcSocket: '192.168.10.10:50001',
    dstSocket: '198.51.100.80:443',
    activeSegment: 'inside',
    highlightedTerms: ['inside-local', 'outside-local'],
    explanationTh:
      'เครื่องลูกข่าย (Host) ส่งคำขอ HTTPS ไปยัง Web Server โดยใช้ Private IP ต้นทาง 192.168.10.10:50001 (Inside Local) ซึ่งไม่สามารถ Route ออกอินเทอร์เน็ตสาธารณะได้โดยตรง',
  },
  {
    index: 1,
    titleEn: '2. PAT Overload Translation',
    directionLabel: 'R1-NAT Translates Src IP + Port',
    srcSocket: '192.168.10.10:50001 → 203.0.113.5:50001',
    dstSocket: '198.51.100.80:443',
    activeSegment: 'router',
    highlightedTerms: ['inside-local', 'inside-global'],
    explanationTh:
      'เราเตอร์ R1-NAT ตรวจสอบว่าแพ็กเก็ตตรงกับ ACL ที่อนุญาตให้ทำ NAT จึงแทนที่ Source IP เป็น Public IP ของอินเทอร์เฟซขาออก Gi0/1 คือ 203.0.113.5:50001 (Inside Global) และบันทึกคู่แมปลงตาราง NAT Translation Table',
  },
  {
    index: 2,
    titleEn: '3. Outbound (Internet)',
    directionLabel: 'R1-NAT (Gi0/1 outside) → Web Server',
    srcSocket: '203.0.113.5:50001',
    dstSocket: '198.51.100.80:443',
    activeSegment: 'outside',
    highlightedTerms: ['inside-global', 'outside-global'],
    explanationTh:
      'แพ็กเก็ตวิ่งข้ามอินเทอร์เน็ตไปยัง Web Server (198.51.100.80:443 = Outside Global) โดยฝั่งเซิร์ฟเวอร์จะมองเห็นผู้ส่งเป็น Public IP 203.0.113.5:50001 เท่านั้น ไม่รู้ Private IP ภายในองค์กร',
  },
  {
    index: 3,
    titleEn: '4. Return Packet (Reverse PAT)',
    directionLabel: 'Web Server → R1-NAT → Host',
    srcSocket: '198.51.100.80:443',
    dstSocket: '203.0.113.5:50001 → 192.168.10.10:50001',
    activeSegment: 'return',
    highlightedTerms: ['inside-global', 'inside-local'],
    explanationTh:
      'เมื่อ Web Server ตอบกลับมาที่ 203.0.113.5:50001 เราเตอร์ R1-NAT ค้นหาหมายเลข Port 50001 ใน NAT Table แล้วแปลง Destination กลับเป็น 192.168.10.10:50001 เพื่อส่งถึงเครื่อง Host ได้ถูกต้อง (แม้มีหลายพันเครื่องใช้ Public IP เดียวกัน)',
  },
];

interface NatTermDef {
  id: 'inside-local' | 'inside-global' | 'outside-local' | 'outside-global';
  term: string;
  value: string;
  meaningTh: string;
}

const NAT_TERMS: readonly NatTermDef[] = [
  {
    id: 'inside-local',
    term: 'Inside Local',
    value: '192.168.10.10:50001',
    meaningTh: 'Private IP จริงของ Host ภายใน LAN (ก่อนแปล)',
  },
  {
    id: 'inside-global',
    term: 'Inside Global',
    value: '203.0.113.5:50001',
    meaningTh: 'Public IP ที่แปลแล้วแทน Host ภายในบน Internet',
  },
  {
    id: 'outside-local',
    term: 'Outside Local',
    value: '198.51.100.80:443',
    meaningTh: 'IP ของปลายทางภายนอกตามที่เครือข่ายภายในมองเห็น',
  },
  {
    id: 'outside-global',
    term: 'Outside Global',
    value: '198.51.100.80:443',
    meaningTh: 'Public IP จริงของ Server ปลายทางบน Internet',
  },
];

export function NatPacketFlowDiagram() {
  const [stepIdx, setStepIdx] = useState<NatStepIndex>(1);
  const step = NAT_STEPS[stepIdx];

  const isReturn = step.activeSegment === 'return';

  return (
    <div className="space-y-4">
      {/* Step Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="NAT/PAT Packet Flow Steps">
        {NAT_STEPS.map((item) => (
          <button
            key={item.titleEn}
            type="button"
            role="tab"
            aria-selected={stepIdx === item.index}
            onClick={() => setStepIdx(item.index)}
            className={[
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
              stepIdx === item.index
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            ].join(' ')}
          >
            {item.titleEn}
          </button>
        ))}
      </div>

      {/* NAT Topology SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <svg
          viewBox="0 0 680 215"
          className="h-auto w-full"
          role="img"
          aria-label={`NAT/PAT packet flow step: ${step.titleEn}`}
        >
          {/* Inside / Outside Zones */}
          <rect
            x="12"
            y="14"
            width="318"
            height="186"
            rx="10"
            className="fill-cyan-500/5 stroke-cyan-500/30 dark:fill-cyan-400/5 dark:stroke-cyan-400/25"
            strokeDasharray="5 4"
          />
          <text x="26" y="32" className="fill-cyan-700 font-mono text-[10px] font-bold dark:fill-cyan-300">
            INSIDE NETWORK (RFC 1918 PRIVATE)
          </text>

          <rect
            x="350"
            y="14"
            width="318"
            height="186"
            rx="10"
            className="fill-emerald-500/5 stroke-emerald-500/30 dark:fill-emerald-400/5 dark:stroke-emerald-400/25"
            strokeDasharray="5 4"
          />
          <text x="654" y="32" textAnchor="end" className="fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-300">
            OUTSIDE NETWORK (PUBLIC INTERNET)
          </text>

          {/* Links */}
          <line
            x1="158"
            y1="108"
            x2="270"
            y2="108"
            className={
              step.activeSegment === 'inside' || isReturn
                ? 'stroke-cyan-500 dark:stroke-cyan-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={step.activeSegment === 'inside' || isReturn ? 3.5 : 2}
          />
          <line
            x1="410"
            y1="108"
            x2="522"
            y2="108"
            className={
              step.activeSegment === 'outside' || isReturn
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
            strokeWidth={step.activeSegment === 'outside' || isReturn ? 3.5 : 2}
          />

          {/* Directional arrowheads */}
          {step.activeSegment === 'inside' && (
            <polygon points="264,108 252,102 252,114" className="fill-cyan-500 dark:fill-cyan-400" />
          )}
          {step.activeSegment === 'outside' && (
            <polygon points="516,108 504,102 504,114" className="fill-emerald-500 dark:fill-emerald-400" />
          )}
          {isReturn && (
            <>
              <polygon points="416,108 428,102 428,114" className="fill-emerald-500 dark:fill-emerald-400" />
              <polygon points="164,108 176,102 176,114" className="fill-cyan-500 dark:fill-cyan-400" />
            </>
          )}

          {/* Host Node */}
          <g transform="translate(24, 68)">
            <rect
              x="0"
              y="0"
              width="134"
              height="80"
              rx="9"
              className={
                step.activeSegment === 'inside' || isReturn
                  ? 'fill-cyan-500/15 stroke-cyan-500 dark:fill-cyan-400/15 dark:stroke-cyan-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth="2"
            />
            <text x="67" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              LAN Host
            </text>
            <text x="67" y="42" textAnchor="middle" className="fill-cyan-700 font-mono text-[9.5px] font-semibold dark:fill-cyan-300">
              192.168.10.10
            </text>
            <text x="67" y="57" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              TCP Port :50001
            </text>
            <text x="67" y="71" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] dark:fill-slate-500">
              Inside Local
            </text>
          </g>

          {/* NAT Router Node */}
          <g transform="translate(270, 56)">
            <rect
              x="0"
              y="0"
              width="140"
              height="104"
              rx="10"
              className={
                step.activeSegment === 'router'
                  ? 'fill-amber-500/20 stroke-amber-500 dark:fill-amber-400/20 dark:stroke-amber-400'
                  : 'fill-slate-100 stroke-cyan-500/70 dark:fill-slate-900 dark:stroke-cyan-400/70'
              }
              strokeWidth={step.activeSegment === 'router' ? 2.6 : 1.8}
            />
            <text x="70" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              R1-NAT (PAT)
            </text>
            <text x="70" y="40" textAnchor="middle" className="fill-cyan-700 font-mono text-[9px] font-semibold dark:fill-cyan-300">
              Gi0/0 (ip nat inside)
            </text>
            <text x="70" y="53" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              192.168.10.1/24
            </text>
            <line x1="16" y1="62" x2="124" y2="62" className="stroke-slate-300 dark:stroke-slate-700" />
            <text x="70" y="76" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-semibold dark:fill-emerald-300">
              Gi0/1 (ip nat outside)
            </text>
            <text x="70" y="90" textAnchor="middle" className="fill-amber-700 font-mono text-[9.5px] font-bold dark:fill-amber-300">
              203.0.113.5 (Global)
            </text>
          </g>

          {/* Web Server Node */}
          <g transform="translate(522, 68)">
            <rect
              x="0"
              y="0"
              width="134"
              height="80"
              rx="9"
              className={
                step.activeSegment === 'outside' || isReturn
                  ? 'fill-emerald-500/15 stroke-emerald-500 dark:fill-emerald-400/15 dark:stroke-emerald-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth="2"
            />
            <text x="67" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              Web Server
            </text>
            <text x="67" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-300">
              198.51.100.80
            </text>
            <text x="67" y="57" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              HTTPS Port :443
            </text>
            <text x="67" y="71" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] dark:fill-slate-500">
              Outside Global
            </text>
          </g>

          {/* Active Packet Header Bar */}
          <g transform="translate(24, 168)">
            <rect
              x="0"
              y="0"
              width="632"
              height="24"
              rx="5"
              className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
            />
            <text x="12" y="15" className="fill-slate-600 font-mono text-[9.5px] font-bold dark:fill-slate-300">
              PACKET HEADER ({step.directionLabel}):
            </text>
            <text x="315" y="15" className="fill-cyan-700 font-mono text-[9.5px] font-bold dark:fill-cyan-300">
              SRC {step.srcSocket}
            </text>
            <text x="620" y="15" textAnchor="end" className="fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-300">
              DST {step.dstSocket}
            </text>
          </g>
        </svg>
      </div>

      {/* Live NAT Translation Table + Explanation */}
      <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {step.explanationTh}
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {NAT_TERMS.map((item) => {
            const isHighlighted = step.highlightedTerms.includes(item.id);
            return (
              <div
                key={item.id}
                className={[
                  'rounded-lg border p-2.5 transition',
                  isHighlighted
                    ? 'border-cyan-500 bg-cyan-500/10 dark:border-cyan-400 dark:bg-cyan-400/10'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950/70',
                ].join(' ')}
              >
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.term}
                </div>
                <div className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                  {item.value}
                </div>
                <div className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  {item.meaningTh}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
