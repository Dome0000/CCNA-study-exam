import { useState } from 'react';

interface OspfStateStep {
  index: number;
  stateName: string;
  packetType: string;
  direction: 'r1-to-r2' | 'r2-to-r1' | 'bidirectional' | 'none';
  packetLabel: string;
  summaryTh: string;
  examNoteTh: string;
}

const OSPF_STATES: readonly OspfStateStep[] = [
  {
    index: 0,
    stateName: 'Down',
    packetType: 'None (Hello Initiating)',
    direction: 'none',
    packetLabel: 'Waiting for Hello (224.0.0.5)',
    summaryTh:
      'สถานะเริ่มต้น ยังไม่ได้รับแพ็กเก็ต Hello จาก Router เพื่อนบ้านบนอินเทอร์เฟซนี้ โดย R1 จะเริ่มส่ง Multicast Hello ไปยัง 224.0.0.5 ทุกๆ 10 วินาที (Broadcast / Point-to-Point)',
    examNoteTh:
      'ค่า Default OSPF Hello Timer = 10s, Dead Timer = 40s (4 เท่าของ Hello) บนเครือข่าย Broadcast และ Point-to-Point',
  },
  {
    index: 1,
    stateName: 'Init',
    packetType: 'OSPF Hello (Type 1)',
    direction: 'r1-to-r2',
    packetLabel: 'Hello [RID: 1.1.1.1, Neighbors: none]',
    summaryTh:
      'R2 ได้รับแพ็กเก็ต Hello จาก R1 แล้ว แต่ในฟิลด์ Active Neighbor ของแพ็กเก็ตนั้นยังไม่มี Router-ID ของ R2 เอง จึงถือว่าเพิ่งสื่อสารแบบทางเดียว (One-Way)',
    examNoteTh:
      'หาก Neighbor ค้างอยู่ที่สถานะ Init มักเกิดจาก ACL บล็อกทราฟฟิก OSPF (IP Protocol 89 / 224.0.0.5) ฝั่งใดฝั่งหนึ่ง หรือปัญหา L2/L1 ทางเดียว',
  },
  {
    index: 2,
    stateName: '2-Way',
    packetType: 'OSPF Hello (Bidirectional)',
    direction: 'r2-to-r1',
    packetLabel: 'Hello [RID: 2.2.2.2, Sees: 1.1.1.1]',
    summaryTh:
      'ทั้ง R1 และ R2 มองเห็น Router-ID ของตนเองอยู่ในแพ็กเก็ต Hello ของอีกฝ่ายแล้ว (Bidirectional Communication สำเร็จ) บนเครือข่าย Multi-Access Broadcast จะทำการเลือก DR / BDR ในขั้นตอนนี้',
    examNoteTh:
      'ข้อสอบชอบถาม: Router ที่เป็น DROTHER สองตัวคุยกันเองจะหยุดที่สถานะ "2-Way/DROTHER" ถือเป็นเรื่องปกติ (ไม่ผิดพลาด) เพราะคุย Full เฉพาะกับ DR และ BDR',
  },
  {
    index: 3,
    stateName: 'ExStart',
    packetType: 'DBD (Type 2 — Empty)',
    direction: 'bidirectional',
    packetLabel: 'Empty DBD → Master/Slave Election (Higher RID)',
    summaryTh:
      'เริ่มต้นกระบวนการแลกเปลี่ยนฐานข้อมูล LSDB โดยส่ง DBD เปล่าเพื่อเลือก Master (ผู้กำหนด Sequence Number) กับ Slave โดย Router ที่มี Router-ID สูงกว่า (R2 = 2.2.2.2) จะได้เป็น Master',
    examNoteTh:
      'ถ้าค้างที่ ExStart หรือ Exchange 90% เกิดจากค่า Interface IP MTU สองฝั่งไม่เท่ากัน (สามารถแก้ MTU หรือใช้ ip ospf mtu-ignore)',
  },
  {
    index: 4,
    stateName: 'Exchange',
    packetType: 'DBD (Type 2 — LSDB Summary)',
    direction: 'bidirectional',
    packetLabel: 'DBD Packets (LSA Headers Summary)',
    summaryTh:
      'R1 และ R2 แลกเปลี่ยนแพ็กเก็ต Database Description (DBD) ซึ่งบรรจุเฉพาะ "สารบัญ/Header" ของ LSA ทั้งหมดที่แต่ละตัวมีใน Area 0 เพื่อให้รู้ว่าข้อมูลใดยังขาดอยู่',
    examNoteTh:
      'DBD ไม่ได้ส่งรายละเอียดเส้นทางทั้งหมด แต่ส่งเพียง LSA Header เพื่อลดแบนด์วิดท์และเช็กความแตกต่างก่อนขอข้อมูลจริง',
  },
  {
    index: 5,
    stateName: 'Loading',
    packetType: 'LSR (3) → LSU (4) → LSAck (5)',
    direction: 'bidirectional',
    packetLabel: 'LSR (Request) ↔ LSU (Full LSA) + LSAck',
    summaryTh:
      'ส่ง Link-State Request (LSR) เพื่อขอ LSA ตัวเต็มที่ยังขาดหรือเก่ากว่า อีกฝ่ายตอบกลับด้วย Link-State Update (LSU) และยืนยันการรับด้วย Link-State Acknowledgment (LSAck)',
    examNoteTh:
      'จำแพ็กเก็ต OSPF ทั้ง 5 ชนิดให้แม่น: 1=Hello, 2=DBD, 3=LSR, 4=LSU, 5=LSAck',
  },
  {
    index: 6,
    stateName: 'Full',
    packetType: 'SPF (Dijkstra) Converged',
    direction: 'bidirectional',
    packetLabel: 'LSDB Synchronized ✓ (Adjacent)',
    summaryTh:
      'ฐานข้อมูล LSDB ของ R1 และ R2 เหมือนกัน 100% (Full Adjacency) จากนั้นแต่ละตัวจะรันอัลกอริทึม Dijkstra SPF เพื่อคำนวณเส้นทางที่มี Cost ต่ำที่สุดและบันทึกลง Routing Table (รหัส O)',
    examNoteTh:
      'ตรวจสอบสถานะได้ด้วยคำสั่ง show ip ospf neighbor — ค่า Administrative Distance ของ OSPF คือ 110',
  },
];

export function OspfNeighborDiagram() {
  const [stepIdx, setStepIdx] = useState(6);
  const current = OSPF_STATES[stepIdx] ?? OSPF_STATES[0];

  return (
    <div className="space-y-4">
      {/* State Stepper Pills */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="OSPF Neighbor States">
        {OSPF_STATES.map((st) => {
          const isCurrent = st.index === stepIdx;
          const isReached = st.index <= stepIdx;
          return (
            <button
              key={st.stateName}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setStepIdx(st.index)}
              className={[
                'rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                isCurrent
                  ? 'border-cyan-500 bg-cyan-500/20 text-cyan-800 dark:border-cyan-400 dark:text-cyan-200'
                  : isReached
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400',
              ].join(' ')}
            >
              {st.index + 1}. {st.stateName}
            </button>
          );
        })}
      </div>

      {/* Area 0 Dual-Router SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <svg
          viewBox="0 0 640 205"
          className="h-auto w-full"
          role="img"
          aria-label={`OSPFv2 Area 0 neighbor state: ${current.stateName}`}
        >
          {/* Area 0 Boundary */}
          <rect
            x="16"
            y="14"
            width="608"
            height="176"
            rx="12"
            className="fill-cyan-500/5 stroke-cyan-500/35 dark:fill-cyan-400/5 dark:stroke-cyan-400/30"
            strokeDasharray="6 4"
            strokeWidth="1.5"
          />
          <text
            x="320"
            y="34"
            textAnchor="middle"
            className="fill-cyan-700 font-mono text-[10.5px] font-bold uppercase tracking-wider dark:fill-cyan-300"
          >
            OSPFv2 Backbone — Area 0 (10.0.12.0/30)
          </text>

          {/* Physical Link */}
          <line
            x1="186"
            y1="108"
            x2="454"
            y2="108"
            className={
              stepIdx === 6
                ? 'stroke-emerald-500 dark:stroke-emerald-400'
                : stepIdx === 0
                  ? 'stroke-slate-300 dark:stroke-slate-700'
                  : 'stroke-cyan-500 dark:stroke-cyan-400'
            }
            strokeWidth={stepIdx === 6 ? 4 : 2.8}
          />

          {/* Animated / Directional Packet Callout */}
          <g transform="translate(212, 54)">
            <rect
              x="0"
              y="0"
              width="216"
              height="38"
              rx="7"
              className={
                stepIdx === 6
                  ? 'fill-emerald-500/15 stroke-emerald-500 dark:fill-emerald-400/15 dark:stroke-emerald-400'
                  : 'fill-cyan-500/15 stroke-cyan-500 dark:fill-cyan-400/15 dark:stroke-cyan-400'
              }
              strokeWidth="1.5"
            />
            <text
              x="108"
              y="15"
              textAnchor="middle"
              className="fill-slate-900 font-mono text-[9.5px] font-bold dark:fill-slate-100"
            >
              State: {current.stateName.toUpperCase()} • {current.packetType}
            </text>
            <text
              x="108"
              y="30"
              textAnchor="middle"
              className="fill-slate-700 font-mono text-[8.5px] dark:fill-slate-300"
            >
              {current.packetLabel}
            </text>
          </g>

          {/* Direction Arrows */}
          {(current.direction === 'r1-to-r2' || current.direction === 'bidirectional') && (
            <polygon
              points="446,108 434,102 434,114"
              className={
                stepIdx === 6
                  ? 'fill-emerald-500 dark:fill-emerald-400'
                  : 'fill-cyan-500 dark:fill-cyan-400'
              }
            />
          )}
          {(current.direction === 'r2-to-r1' || current.direction === 'bidirectional') && (
            <polygon
              points="194,108 206,102 206,114"
              className={
                stepIdx === 6
                  ? 'fill-emerald-500 dark:fill-emerald-400'
                  : 'fill-cyan-500 dark:fill-cyan-400'
              }
            />
          )}

          {/* R1 Router */}
          <g transform="translate(36, 62)">
            <rect
              x="0"
              y="0"
              width="150"
              height="92"
              rx="10"
              className="fill-slate-100 stroke-cyan-500/70 dark:fill-slate-900 dark:stroke-cyan-400/70"
              strokeWidth="2"
            />
            <text x="75" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-sm font-bold dark:fill-slate-100">
              R1
            </text>
            <text x="75" y="42" textAnchor="middle" className="fill-cyan-700 font-mono text-[10px] font-semibold dark:fill-cyan-300">
              RID: 1.1.1.1
            </text>
            <text x="75" y="58" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-400">
              Gi0/0: 10.0.12.1/30
            </text>
            <text x="75" y="76" textAnchor="middle" className="fill-slate-500 font-mono text-[9px] font-semibold dark:fill-slate-400">
              {stepIdx >= 3 ? 'DBD Role: Slave' : 'Priority: 1 (BDR)'}
            </text>
          </g>

          {/* R2 Router */}
          <g transform="translate(454, 62)">
            <rect
              x="0"
              y="0"
              width="150"
              height="92"
              rx="10"
              className="fill-slate-100 stroke-emerald-500/70 dark:fill-slate-900 dark:stroke-emerald-400/70"
              strokeWidth="2"
            />
            <text x="75" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-sm font-bold dark:fill-slate-100">
              R2
            </text>
            <text x="75" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-semibold dark:fill-emerald-300">
              RID: 2.2.2.2
            </text>
            <text x="75" y="58" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-400">
              Gi0/0: 10.0.12.2/30
            </text>
            <text x="75" y="76" textAnchor="middle" className="fill-amber-700 font-mono text-[9px] font-semibold dark:fill-amber-300">
              {stepIdx >= 3 ? 'DBD Role: Master ★' : 'Higher RID (DR)'}
            </text>
          </g>

          {/* Progress Dots inside SVG */}
          <g transform="translate(198, 134)">
            <text
              x="122"
              y="14"
              textAnchor="middle"
              className="fill-slate-500 font-mono text-[9.5px] dark:fill-slate-400"
            >
              Adjacency Progress: {stepIdx + 1} / {OSPF_STATES.length} ({current.stateName})
            </text>
            <rect x="22" y="24" width="200" height="8" rx="4" className="fill-slate-200 dark:fill-slate-800" />
            <rect
              x="22"
              y="24"
              width={Math.round(((stepIdx + 1) / OSPF_STATES.length) * 200)}
              height="8"
              rx="4"
              className={
                stepIdx === 6
                  ? 'fill-emerald-500 dark:fill-emerald-400'
                  : 'fill-cyan-500 dark:fill-cyan-400'
              }
            />
          </g>
        </svg>
      </div>

      {/* Step Description + Prev/Next Navigation */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-700 dark:text-cyan-300">
              Step {current.index + 1}: {current.stateName}
            </span>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
              {current.packetType}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
              disabled={stepIdx === 0}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-cyan-400 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              ← ก่อนหน้า
            </button>
            <button
              type="button"
              onClick={() => setStepIdx((prev) => Math.min(OSPF_STATES.length - 1, prev + 1))}
              disabled={stepIdx === OSPF_STATES.length - 1}
              className="rounded-md border border-cyan-500 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-500/25 disabled:opacity-40 dark:border-cyan-400 dark:text-cyan-300"
            >
              ถัดไป →
            </button>
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {current.summaryTh}
        </p>

        <div className="mt-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
          <span className="font-semibold">CCNA Exam Note: </span>
          {current.examNoteTh}
        </div>
      </div>
    </div>
  );
}
