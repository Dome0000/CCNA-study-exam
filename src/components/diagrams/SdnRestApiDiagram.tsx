import { useState } from 'react';

type SdnLayerFocus = 'northbound' | 'controller' | 'southbound';
type HttpVerb = 'GET' | 'POST' | 'PUT' | 'DELETE';
type SouthboundProto = 'NETCONF' | 'RESTCONF' | 'OpenFlow';

interface RestExample {
  verb: HttpVerb;
  crud: string;
  endpoint: string;
  status: string;
  descriptionTh: string;
  payload: string;
}

const REST_EXAMPLES: Record<HttpVerb, RestExample> = {
  GET: {
    verb: 'GET',
    crud: 'Read (อ่านข้อมูล)',
    endpoint: 'GET /dna/intent/api/v1/network-device',
    status: '200 OK',
    descriptionTh:
      'ดึงรายการอุปกรณ์เครือข่าย (Inventory) จาก Cisco Catalyst Center โดยไม่เปลี่ยนแปลงค่า Configuration (Idempotent & Safe)',
    payload: `{
  "response": [
    {
      "hostname": "CORE-SW1.corp.local",
      "managementIpAddress": "10.10.1.1",
      "platformId": "C9300-48P",
      "reachabilityStatus": "Reachable"
    }
  ]
}`,
  },
  POST: {
    verb: 'POST',
    crud: 'Create (สร้างทรัพยากรใหม่)',
    endpoint: 'POST /dna/intent/api/v1/vlan-pool',
    status: '201 Created',
    descriptionTh:
      'ส่ง JSON Payload เพื่อสร้าง Policy, Site หรือ VLAN Pool ใหม่บน SDN Controller จากนั้น Controller จะผลัก Config ลงอุปกรณ์อัตโนมัติ',
    payload: `{
  "name": "CAMPUS_SALES_VLAN",
  "vlanId": 10,
  "subnet": "192.168.10.0/24",
  "gateway": "192.168.10.1"
}`,
  },
  PUT: {
    verb: 'PUT',
    crud: 'Update / Replace (อัปเดตทั้งชุด)',
    endpoint: 'PUT /dna/intent/api/v1/template-programmer/template',
    status: '200 OK',
    descriptionTh:
      'แทนที่หรืออัปเดตการตั้งค่าที่มีอยู่แล้วด้วยข้อมูลใหม่ทั้งหมดใน JSON Body (ต่างจาก PATCH ที่แก้เฉพาะบางฟิลด์)',
    payload: `{
  "templateId": "tpl-ospf-area0",
  "ntpServers": ["10.10.0.123", "10.10.0.124"],
  "syslogSeverity": "informational"
}`,
  },
  DELETE: {
    verb: 'DELETE',
    crud: 'Delete (ลบทรัพยากร)',
    endpoint: 'DELETE /dna/intent/api/v1/network-device/dev-4092',
    status: '204 No Content',
    descriptionTh:
      'ลบอุปกรณ์หรือ Policy ที่ระบุออกจากฐานข้อมูล Inventory ของ Controller ผ่าน RESTful HTTPS Request พร้อม Token Authentication',
    payload: `// HTTP/1.1 204 No Content
// X-Auth-Token: eyJhbGciOiJSUzI1NiIs...
// Device dev-4092 decommissioned successfully.`,
  },
};

const SOUTHBOUND_INFO: Record<
  SouthboundProto,
  { transport: string; dataModel: string; summaryTh: string }
> = {
  NETCONF: {
    transport: 'SSH (TCP Port 830)',
    dataModel: 'XML + YANG Data Models',
    summaryTh:
      'โปรโตคอลมาตรฐาน IETF (RFC 6241) ใช้ส่ง/รับ Configuration ในรูปแบบ XML ผ่าน SSH พอร์ต 830 รองรับการแยก Candidate / Running Datastore และ Rollback ได้ปลอดภัย',
  },
  RESTCONF: {
    transport: 'HTTPS (TCP Port 443)',
    dataModel: 'JSON หรือ XML + YANG',
    summaryTh:
      'นำแนวคิด RESTful HTTP (GET/POST/PUT/PATCH/DELETE) มาทำงานร่วมกับ YANG Data Model บนอุปกรณ์ Cisco IOS XE โดยตรง ใช้งานง่ายกับ Python และ Automation Pipeline',
  },
  OpenFlow: {
    transport: 'TLS / TCP (Port 6653)',
    dataModel: 'Flow Tables (Match + Action)',
    summaryTh:
      'Southbound API ดั้งเดิมของ SDN ที่แยก Control Plane ออกจาก Switch โดยตรง ให้ Controller เขียน Flow Entry ลง Data Plane ของสวิตช์แบบศูนย์กลาง',
  },
};

export function SdnRestApiDiagram() {
  const [focus, setFocus] = useState<SdnLayerFocus>('northbound');
  const [verb, setVerb] = useState<HttpVerb>('GET');
  const [southbound, setSouthbound] = useState<SouthboundProto>('RESTCONF');

  const restExample = REST_EXAMPLES[verb];
  const sbInfo = SOUTHBOUND_INFO[southbound];

  return (
    <div className="space-y-4">
      {/* Architecture Layer Focus Buttons */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="SDN Architecture Layers">
        {(
          [
            ['northbound', '1. Northbound REST API (Apps ↔ Controller)'],
            ['controller', '2. SDN Controller (Catalyst Center)'],
            ['southbound', '3. Southbound APIs (Controller ↔ Devices)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={focus === id}
            onClick={() => setFocus(id)}
            className={[
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
              focus === id
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>

      {/* SDN Layered Architecture SVG */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/70">
        <svg
          viewBox="0 0 660 275"
          className="h-auto w-full"
          role="img"
          aria-label={`SDN Architecture highlighting ${focus} layer`}
        >
          {/* Layer 1: Applications & Automation Tools */}
          <g
            transform="translate(40, 14)"
            className="cursor-pointer"
            onClick={() => setFocus('northbound')}
          >
            <rect
              x="0"
              y="0"
              width="580"
              height="48"
              rx="9"
              className={
                focus === 'northbound'
                  ? 'fill-cyan-500/15 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400'
                  : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
              }
              strokeWidth={focus === 'northbound' ? 2.2 : 1.4}
            />
            <text x="290" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              Business Applications &amp; Automation (Python / Ansible / Terraform / ITSM)
            </text>
            <text x="290" y="37" textAnchor="middle" className="fill-cyan-700 font-mono text-[9.5px] font-semibold dark:fill-cyan-300">
              Northbound Interface: REST API over HTTPS • JSON Payloads ({verb})
            </text>
          </g>

          {/* Northbound Connector */}
          <line
            x1="330"
            y1="62"
            x2="330"
            y2="98"
            className={
              focus === 'northbound'
                ? 'stroke-cyan-500 dark:stroke-cyan-400'
                : 'stroke-slate-400 dark:stroke-slate-600'
            }
            strokeWidth={focus === 'northbound' ? 3.2 : 2}
          />
          <rect
            x="236"
            y="69"
            width="188"
            height="20"
            rx="4"
            className="fill-white stroke-cyan-500/60 dark:fill-slate-950 dark:stroke-cyan-400/60"
          />
          <text x="330" y="82" textAnchor="middle" className="fill-cyan-700 font-mono text-[9px] font-bold dark:fill-cyan-300">
            NORTHBOUND REST API ({verb} / JSON)
          </text>

          {/* Layer 2: SDN Controller Brain */}
          <g
            transform="translate(90, 98)"
            className="cursor-pointer"
            onClick={() => setFocus('controller')}
          >
            <rect
              x="0"
              y="0"
              width="480"
              height="68"
              rx="11"
              className={
                focus === 'controller'
                  ? 'fill-emerald-500/15 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400'
                  : 'fill-slate-100 stroke-emerald-500/50 dark:fill-slate-900 dark:stroke-emerald-400/40'
              }
              strokeWidth={focus === 'controller' ? 2.4 : 1.5}
            />
            <text x="240" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold dark:fill-slate-100">
              SDN Controller — Cisco Catalyst Center (DNA Center)
            </text>
            <text x="240" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-300">
              Centralized Control Plane • Intent-Based Policy Engine • Assurance &amp; AI Analytics
            </text>
            <text x="240" y="57" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
              Translates High-Level Intent → Automated Device Configurations
            </text>
          </g>

          {/* Southbound Fan-Out Lines */}
          <line
            x1="210"
            y1="166"
            x2="130"
            y2="210"
            className={
              focus === 'southbound'
                ? 'stroke-amber-500 dark:stroke-amber-400'
                : 'stroke-slate-400 dark:stroke-slate-600'
            }
            strokeWidth={focus === 'southbound' ? 3 : 1.8}
          />
          <line
            x1="330"
            y1="166"
            x2="330"
            y2="210"
            className={
              focus === 'southbound'
                ? 'stroke-amber-500 dark:stroke-amber-400'
                : 'stroke-slate-400 dark:stroke-slate-600'
            }
            strokeWidth={focus === 'southbound' ? 3 : 1.8}
          />
          <line
            x1="450"
            y1="166"
            x2="530"
            y2="210"
            className={
              focus === 'southbound'
                ? 'stroke-amber-500 dark:stroke-amber-400'
                : 'stroke-slate-400 dark:stroke-slate-600'
            }
            strokeWidth={focus === 'southbound' ? 3 : 1.8}
          />

          <rect
            x="220"
            y="177"
            width="220"
            height="20"
            rx="4"
            className="fill-white stroke-amber-500/60 dark:fill-slate-950 dark:stroke-amber-400/60"
          />
          <text x="330" y="190" textAnchor="middle" className="fill-amber-700 font-mono text-[9px] font-bold dark:fill-amber-300">
            SOUTHBOUND API: {southbound} / SSH
          </text>

          {/* Layer 3: Network Infrastructure Devices (Data Plane) */}
          {(
            [
              { x: 48, title: 'Core Router', sub: 'IOS XE • Underlay' },
              { x: 248, title: 'Distribution SW', sub: 'Catalyst 9300 • VXLAN' },
              { x: 448, title: 'Wireless WLC / AP', sub: 'Catalyst 9800 • Overlay' },
            ] as const
          ).map((dev) => (
            <g
              key={dev.title}
              transform={`translate(${dev.x}, 210)`}
              className="cursor-pointer"
              onClick={() => setFocus('southbound')}
            >
              <rect
                x="0"
                y="0"
                width="164"
                height="50"
                rx="8"
                className={
                  focus === 'southbound'
                    ? 'fill-amber-500/15 stroke-amber-500 dark:fill-amber-400/15 dark:stroke-amber-400'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                }
                strokeWidth={focus === 'southbound' ? 2 : 1.3}
              />
              <text x="82" y="21" textAnchor="middle" className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-slate-100">
                {dev.title}
              </text>
              <text x="82" y="38" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] dark:fill-slate-400">
                {dev.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Contextual Detail Panel */}
      {focus === 'northbound' && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60 lg:col-span-6">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="HTTP REST Verbs">
              {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVerb(v)}
                  aria-pressed={verb === v}
                  className={[
                    'rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                    verb === v
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
                      : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                  ].join(' ')}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
              {restExample.verb} → {restExample.crud}
            </div>
            <div className="rounded bg-white px-2.5 py-1.5 font-mono text-[11px] text-cyan-700 dark:bg-slate-950 dark:text-cyan-300">
              {restExample.endpoint}{' '}
              <span className="ml-1 text-emerald-600 dark:text-emerald-400">
                [{restExample.status}]
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {restExample.descriptionTh}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5 lg:col-span-6">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
              Sample JSON Payload ({restExample.verb})
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-emerald-300">
              {restExample.payload}
            </pre>
          </div>
        </div>
      )}

      {focus === 'controller' && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
          <div className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300">
            SDN Controller — Centralized Control Plane vs Traditional Distributed Control Plane
          </div>
          <p className="mt-2">
            ในเครือข่ายแบบดั้งเดิม (Traditional Networking) อุปกรณ์แต่ละตัวรัน Control Plane (เช่น OSPF/STP) แยกกันและต้อง SSH เข้าไปตั้งค่าทีละตัว แต่ในสถาปัตยกรรม Controller-Based (SDN เช่น Cisco Catalyst Center / SD-Access) จะรวมศูนย์การตัดสินใจ (Control &amp; Management Plane) ไว้ที่ Controller ช่วยลดข้อผิดพลาดจากมนุษย์ แยกโครงสร้างพื้นฐาน <strong className="font-mono">Underlay</strong> ออกจากเครือข่ายเสมือน <strong className="font-mono">Overlay (VXLAN/LISP)</strong> และรองรับ AI Assurance
          </p>
        </div>
      )}

      {focus === 'southbound' && (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Southbound API protocols">
            {(['NETCONF', 'RESTCONF', 'OpenFlow'] as const).map((proto) => (
              <button
                key={proto}
                type="button"
                onClick={() => setSouthbound(proto)}
                aria-pressed={southbound === proto}
                className={[
                  'rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
                  southbound === proto
                    ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                ].join(' ')}
              >
                {proto}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-2">
            <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950">
              <span className="text-slate-500 dark:text-slate-400">Transport: </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{sbInfo.transport}</span>
            </div>
            <div className="rounded border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950">
              <span className="text-slate-500 dark:text-slate-400">Encoding / Model: </span>
              <span className="font-semibold text-cyan-700 dark:text-cyan-300">{sbInfo.dataModel}</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {sbInfo.summaryTh}
          </p>
        </div>
      )}
    </div>
  );
}
