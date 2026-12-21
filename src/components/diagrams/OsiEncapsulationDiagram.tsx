import { useState } from 'react';

interface OsiLayerInfo {
  number: 7 | 6 | 5 | 4 | 3 | 2 | 1;
  nameEn: string;
  nameTh: string;
  tcpIpLayer: string;
  pdu: string;
  headerTag: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  svgFillClass: string;
  devices: string;
  protocols: string[];
  descriptionTh: string;
  examTipTh: string;
}

const OSI_LAYERS: readonly OsiLayerInfo[] = [
  {
    number: 7,
    nameEn: 'Application',
    nameTh: 'ชั้นประยุกต์ใช้งาน',
    tcpIpLayer: 'Application',
    pdu: 'Data',
    headerTag: 'L7 Data',
    accentBg: 'bg-cyan-500/15 dark:bg-cyan-400/15',
    accentBorder: 'border-cyan-500/50 dark:border-cyan-400/50',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    svgFillClass: 'fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400',
    devices: 'NGFW (App Inspection), Load Balancer, End Host',
    protocols: ['HTTP / HTTPS', 'DNS', 'DHCP', 'SSH', 'SNMP', 'NTP', 'SMTP'],
    descriptionTh:
      'ให้บริการโปรโตคอลระดับเครือข่ายแก่ซอฟต์แวร์ผู้ใช้โดยตรง เช่น Web Browser หรือ Terminal Client โดยยังไม่มีการเติม Header ของชั้นขนส่งหรือไอพี',
    examTipTh:
      'ข้อสอบชอบหลอกว่า Web Browser คือ Layer 7 — จริงๆ แล้ว Layer 7 คือโปรโตคอล (เช่น HTTP/HTTPS) ที่แอปพลิเคชันเรียกใช้',
  },
  {
    number: 6,
    nameEn: 'Presentation',
    nameTh: 'ชั้นนำเสนอข้อมูล',
    tcpIpLayer: 'Application',
    pdu: 'Data',
    headerTag: 'Format / TLS',
    accentBg: 'bg-sky-500/15 dark:bg-sky-400/15',
    accentBorder: 'border-sky-500/50 dark:border-sky-400/50',
    accentText: 'text-sky-700 dark:text-sky-300',
    svgFillClass: 'fill-sky-500/20 stroke-sky-500 dark:fill-sky-400/20 dark:stroke-sky-400',
    devices: 'SSL/TLS Offloader, End Host OS',
    protocols: ['TLS / SSL', 'ASCII / UTF-8', 'JSON / XML', 'JPEG / MPEG'],
    descriptionTh:
      'ทำหน้าที่แปลงรูปแบบข้อมูล (Data Formatting), เข้ารหัส/ถอดรหัส (Encryption/Decryption) และบีบอัดข้อมูล (Compression) ให้ปลายทางเข้าใจตรงกัน',
    examTipTh:
      'จำคีย์เวิร์ด 3 คำสำหรับ Layer 6: Format (รูปแบบ), Encrypt (เข้ารหัส TLS), Compress (บีบอัด)',
  },
  {
    number: 5,
    nameEn: 'Session',
    nameTh: 'ชั้นจัดการเซสชัน',
    tcpIpLayer: 'Application',
    pdu: 'Data',
    headerTag: 'Session Ctrl',
    accentBg: 'bg-indigo-500/15 dark:bg-indigo-400/15',
    accentBorder: 'border-indigo-500/50 dark:border-indigo-400/50',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    svgFillClass: 'fill-indigo-500/20 stroke-indigo-500 dark:fill-indigo-400/20 dark:stroke-indigo-400',
    devices: 'Session Border Controller, Host OS',
    protocols: ['NetBIOS', 'RPC', 'SIP (Signaling)', 'PPTP'],
    descriptionTh:
      'จัดตั้ง ดูแล และยุติการเชื่อมต่อระดับ Session (Dialog Control) ระหว่างแอปพลิเคชันต้นทางกับปลายทาง รวมถึงจุด Checkpoint สำหรับกู้คืน',
    examTipTh:
      'ในโมเดล TCP/IP ทั้ง Layer 7, 6 และ 5 ของ OSI จะถูกรวมเป็นชั้นเดียวคือ Application Layer',
  },
  {
    number: 4,
    nameEn: 'Transport',
    nameTh: 'ชั้นขนส่งข้อมูล',
    tcpIpLayer: 'Transport',
    pdu: 'Segment (TCP) / Datagram (UDP)',
    headerTag: 'L4 Port Hdr',
    accentBg: 'bg-emerald-500/15 dark:bg-emerald-400/15',
    accentBorder: 'border-emerald-500/50 dark:border-emerald-400/50',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    svgFillClass:
      'fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400',
    devices: 'Stateful Firewall (L4 Ports), Load Balancer',
    protocols: ['TCP (Reliable, 3-Way Handshake)', 'UDP (Fast, Connectionless)'],
    descriptionTh:
      'แบ่งข้อมูลเป็นชิ้นย่อย (Segmentation) และเติม Source/Destination Port Number เพื่อระบุ Service ปลายทาง โดย TCP ให้ความน่าเชื่อถือ (ACK/Windowing) ส่วน UDP เน้นความเร็ว',
    examTipTh:
      'จำให้แม่น: PDU ของ Layer 4 คือ Segment (TCP) หรือ Datagram (UDP) และใช้ Port Number ในการ Multiplexing',
  },
  {
    number: 3,
    nameEn: 'Network',
    nameTh: 'ชั้นเครือข่ายและเส้นทาง',
    tcpIpLayer: 'Internet',
    pdu: 'Packet',
    headerTag: 'L3 IP Hdr',
    accentBg: 'bg-amber-500/15 dark:bg-amber-400/15',
    accentBorder: 'border-amber-500/50 dark:border-amber-400/50',
    accentText: 'text-amber-700 dark:text-amber-300',
    svgFillClass: 'fill-amber-500/20 stroke-amber-500 dark:fill-amber-400/20 dark:stroke-amber-400',
    devices: 'Router, Layer 3 Switch, Firewall (Routing)',
    protocols: ['IPv4 / IPv6', 'ICMP', 'OSPFv2', 'EIGRP', 'BGP', 'IPsec'],
    descriptionTh:
      'เติม Logical Address (Source IP / Destination IP) เพื่อหาเส้นทางข้ามเครือข่าย (End-to-End Routing) โดยอ้างอิง Routing Table และ Longest Prefix Match',
    examTipTh:
      'IP Header จะไม่เปลี่ยนต้นทาง/ปลายทางตลอดเส้นทาง (ยกเว้นผ่าน NAT) ต่างจาก MAC Address ที่เปลี่ยนทุก Hop',
  },
  {
    number: 2,
    nameEn: 'Data Link',
    nameTh: 'ชั้นเชื่อมโยงข้อมูล',
    tcpIpLayer: 'Network Access',
    pdu: 'Frame',
    headerTag: 'L2 MAC + FCS',
    accentBg: 'bg-teal-500/15 dark:bg-teal-400/15',
    accentBorder: 'border-teal-500/50 dark:border-teal-400/50',
    accentText: 'text-teal-700 dark:text-teal-300',
    svgFillClass: 'fill-teal-500/20 stroke-teal-500 dark:fill-teal-400/20 dark:stroke-teal-400',
    devices: 'Layer 2 Switch, Wireless Access Point, NIC',
    protocols: ['Ethernet (802.3)', '802.1Q VLAN', 'Wi-Fi (802.11)', 'ARP', 'STP / CDP / LLDP'],
    descriptionTh:
      'เป็นชั้นเดียวที่เติมทั้ง Header (Source/Destination MAC) และ Trailer (FCS - Frame Check Sequence) สำหรับตรวจสอบความผิดพลาดและส่งข้อมูลแบบ Hop-to-Hop ภายใน LAN',
    examTipTh:
      'จำไว้ว่า Layer 2 เท่านั้นที่มี Trailer (FCS สำหรับ Error Detection ด้วย CRC) และเมื่อ Packet ข้าม Router ตัว L2 Header จะถูกถอดและสร้างใหม่ทุกครั้ง',
  },
  {
    number: 1,
    nameEn: 'Physical',
    nameTh: 'ชั้นกายภาพ',
    tcpIpLayer: 'Network Access',
    pdu: 'Bits',
    headerTag: '010110... Signals',
    accentBg: 'bg-rose-500/15 dark:bg-rose-400/15',
    accentBorder: 'border-rose-500/50 dark:border-rose-400/50',
    accentText: 'text-rose-700 dark:text-rose-300',
    svgFillClass: 'fill-rose-500/20 stroke-rose-500 dark:fill-rose-400/20 dark:stroke-rose-400',
    devices: 'Cables (UTP/Fiber), SFP Transceiver, Hub, Repeater',
    protocols: ['1000BASE-T', '1000BASE-LX / SX', '10GBASE-SR', 'RF Modulation'],
    descriptionTh:
      'แปลง Frame เป็นบิต 0 และ 1 แล้วส่งผ่านตัวกลางทางกายภาพในรูปสัญญาณไฟฟ้า (Copper UTP), แสงเลเซอร์/LED (Fiber Optic) หรือคลื่นวิทยุ (Wireless RF)',
    examTipTh:
      'ปัญหาสายขาด, Duplex Mismatch, หรือ SFP ไม่ตรงมาตรฐาน (SMF vs MMF) คือปัญหาที่เริ่มตรวจสอบจาก Layer 1',
  },
];

type FlowDirection = 'encapsulate' | 'de-encapsulate';

export function OsiEncapsulationDiagram() {
  const [selectedLayerNum, setSelectedLayerNum] = useState<OsiLayerInfo['number']>(3);
  const [direction, setDirection] = useState<FlowDirection>('encapsulate');

  const activeLayer =
    OSI_LAYERS.find((layer) => layer.number === selectedLayerNum) ?? OSI_LAYERS[4];

  const isL2Active = selectedLayerNum <= 2;
  const isL3Active = selectedLayerNum <= 3;
  const isL4Active = selectedLayerNum <= 4;

  return (
    <div className="space-y-4">
      {/* Direction Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Encapsulation flow direction">
          <button
            type="button"
            onClick={() => setDirection('encapsulate')}
            aria-pressed={direction === 'encapsulate'}
            className={[
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
              direction === 'encapsulate'
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:border-cyan-400 dark:text-cyan-300'
                : 'border-slate-300 bg-white text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            ].join(' ')}
          >
            Encapsulation (Sender: L7 ↓ L1)
          </button>
          <button
            type="button"
            onClick={() => setDirection('de-encapsulate')}
            aria-pressed={direction === 'de-encapsulate'}
            className={[
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
              direction === 'de-encapsulate'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
                : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
            ].join(' ')}
          >
            De-encapsulation (Receiver: L1 ↑ L7)
          </button>
        </div>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          คลิกเลือกแต่ละ Layer เพื่อดู Header &amp; PDU
        </span>
      </div>

      {/* Main Grid: Interactive Layer Selector + SVG Visual */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Layer Stack Buttons */}
        <div className="space-y-1.5 lg:col-span-5" role="listbox" aria-label="OSI 7 Layers">
          {OSI_LAYERS.map((layer) => {
            const isSelected = layer.number === selectedLayerNum;
            return (
              <button
                key={layer.number}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedLayerNum(layer.number)}
                className={[
                  'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500',
                  isSelected
                    ? `${layer.accentBg} ${layer.accentBorder} shadow-sm`
                    : 'border-slate-200 bg-white/80 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700',
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={[
                      'inline-flex h-6 w-8 items-center justify-center rounded font-mono text-xs font-bold',
                      isSelected
                        ? `${layer.accentBg} ${layer.accentText}`
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                    ].join(' ')}
                  >
                    L{layer.number}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {layer.nameEn}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {layer.nameTh}
                    </div>
                  </div>
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {layer.pdu.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* SVG Encapsulation Diagram */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70 lg:col-span-7">
          <svg
            viewBox="0 0 560 285"
            className="h-auto w-full"
            role="img"
            aria-label={`OSI Encapsulation visual highlighting Layer ${activeLayer.number} ${activeLayer.nameEn}`}
          >
            {/* Title bar inside SVG */}
            <text
              x="16"
              y="22"
              className="fill-slate-700 font-mono text-[11px] font-semibold dark:fill-slate-300"
            >
              {direction === 'encapsulate'
                ? 'SENDER ENCAPSULATION PIPELINE (ADDING HEADERS)'
                : 'RECEIVER DE-ENCAPSULATION PIPELINE (STRIPPING HEADERS)'}
            </text>

            {/* TCP/IP 4-Layer Reference Strip */}
            <g transform="translate(16, 36)">
              <rect
                x="0"
                y="0"
                width="148"
                height="26"
                rx="5"
                className={
                  selectedLayerNum >= 5
                    ? 'fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-400/20 dark:stroke-cyan-400'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                }
                strokeWidth="1.2"
              />
              <text
                x="74"
                y="16.5"
                textAnchor="middle"
                className="fill-slate-800 font-mono text-[9.5px] font-semibold dark:fill-slate-200"
              >
                Application (L5–L7)
              </text>

              <rect
                x="156"
                y="0"
                width="108"
                height="26"
                rx="5"
                className={
                  selectedLayerNum === 4
                    ? 'fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-400/20 dark:stroke-emerald-400'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                }
                strokeWidth="1.2"
              />
              <text
                x="210"
                y="16.5"
                textAnchor="middle"
                className="fill-slate-800 font-mono text-[9.5px] font-semibold dark:fill-slate-200"
              >
                Transport (L4)
              </text>

              <rect
                x="272"
                y="0"
                width="102"
                height="26"
                rx="5"
                className={
                  selectedLayerNum === 3
                    ? 'fill-amber-500/20 stroke-amber-500 dark:fill-amber-400/20 dark:stroke-amber-400'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                }
                strokeWidth="1.2"
              />
              <text
                x="323"
                y="16.5"
                textAnchor="middle"
                className="fill-slate-800 font-mono text-[9.5px] font-semibold dark:fill-slate-200"
              >
                Internet (L3)
              </text>

              <rect
                x="382"
                y="0"
                width="146"
                height="26"
                rx="5"
                className={
                  selectedLayerNum <= 2
                    ? 'fill-teal-500/20 stroke-teal-500 dark:fill-teal-400/20 dark:stroke-teal-400'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                }
                strokeWidth="1.2"
              />
              <text
                x="455"
                y="16.5"
                textAnchor="middle"
                className="fill-slate-800 font-mono text-[9.5px] font-semibold dark:fill-slate-200"
              >
                Network Access (L1–L2)
              </text>
            </g>

            {/* Direction Vertical Arrow on Left */}
            <g transform="translate(28, 80)">
              <line
                x1="10"
                y1="10"
                x2="10"
                y2="170"
                className={
                  direction === 'encapsulate'
                    ? 'stroke-cyan-500 dark:stroke-cyan-400'
                    : 'stroke-emerald-500 dark:stroke-emerald-400'
                }
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              {direction === 'encapsulate' ? (
                <polygon
                  points="10,178 4,166 16,166"
                  className="fill-cyan-500 dark:fill-cyan-400"
                />
              ) : (
                <polygon
                  points="10,2 4,14 16,14"
                  className="fill-emerald-500 dark:fill-emerald-400"
                />
              )}
              <text
                x="10"
                y="194"
                textAnchor="middle"
                className="fill-slate-500 font-mono text-[9px] font-bold dark:fill-slate-400"
              >
                {direction === 'encapsulate' ? 'TX' : 'RX'}
              </text>
            </g>

            {/* Row 1: L7-L5 Data */}
            <g transform="translate(64, 82)">
              <text
                x="0"
                y="18"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                L7–L5
              </text>
              <rect
                x="230"
                y="0"
                width="180"
                height="28"
                rx="5"
                className={
                  selectedLayerNum >= 5
                    ? 'fill-cyan-500/25 stroke-cyan-500 dark:fill-cyan-400/25 dark:stroke-cyan-400'
                    : 'fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                }
                strokeWidth={selectedLayerNum >= 5 ? 2 : 1.2}
              />
              <text
                x="320"
                y="18"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[11px] font-semibold dark:fill-slate-100"
              >
                Application Data
              </text>
            </g>

            {/* Row 2: L4 Segment */}
            <g transform="translate(64, 122)">
              <text
                x="0"
                y="18"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                L4
              </text>
              <rect
                x="160"
                y="0"
                width="70"
                height="28"
                rx="4"
                className={
                  selectedLayerNum === 4
                    ? 'fill-emerald-500/30 stroke-emerald-500 dark:fill-emerald-400/30 dark:stroke-emerald-400'
                    : isL4Active
                      ? 'fill-emerald-500/12 stroke-emerald-500/50 dark:fill-emerald-400/12 dark:stroke-emerald-400/50'
                      : 'fill-slate-100/60 stroke-slate-300/70 dark:fill-slate-900/50 dark:stroke-slate-800'
                }
                strokeWidth={selectedLayerNum === 4 ? 2 : 1.2}
              />
              <text
                x="195"
                y="18"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[10px] font-bold dark:fill-slate-100"
              >
                TCP/UDP
              </text>
              <rect
                x="230"
                y="0"
                width="180"
                height="28"
                rx="4"
                className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
              <text
                x="320"
                y="18"
                textAnchor="middle"
                className="fill-slate-600 font-mono text-[10px] dark:fill-slate-400"
              >
                Payload (Data)
              </text>
            </g>

            {/* Row 3: L3 Packet */}
            <g transform="translate(64, 162)">
              <text
                x="0"
                y="18"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                L3
              </text>
              <rect
                x="95"
                y="0"
                width="65"
                height="28"
                rx="4"
                className={
                  selectedLayerNum === 3
                    ? 'fill-amber-500/30 stroke-amber-500 dark:fill-amber-400/30 dark:stroke-amber-400'
                    : isL3Active
                      ? 'fill-amber-500/12 stroke-amber-500/50 dark:fill-amber-400/12 dark:stroke-amber-400/50'
                      : 'fill-slate-100/60 stroke-slate-300/70 dark:fill-slate-900/50 dark:stroke-slate-800'
                }
                strokeWidth={selectedLayerNum === 3 ? 2 : 1.2}
              />
              <text
                x="127"
                y="18"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[10px] font-bold dark:fill-slate-100"
              >
                IP Hdr
              </text>
              <rect
                x="160"
                y="0"
                width="250"
                height="28"
                rx="4"
                className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
              <text
                x="285"
                y="18"
                textAnchor="middle"
                className="fill-slate-600 font-mono text-[10px] dark:fill-slate-400"
              >
                L4 Segment (Src/Dst Port + Data)
              </text>
            </g>

            {/* Row 4: L2 Frame (Header + Trailer) */}
            <g transform="translate(64, 202)">
              <text
                x="0"
                y="18"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                L2
              </text>
              <rect
                x="35"
                y="0"
                width="60"
                height="28"
                rx="4"
                className={
                  selectedLayerNum === 2
                    ? 'fill-teal-500/30 stroke-teal-500 dark:fill-teal-400/30 dark:stroke-teal-400'
                    : isL2Active
                      ? 'fill-teal-500/12 stroke-teal-500/50 dark:fill-teal-400/12 dark:stroke-teal-400/50'
                      : 'fill-slate-100/60 stroke-slate-300/70 dark:fill-slate-900/50 dark:stroke-slate-800'
                }
                strokeWidth={selectedLayerNum === 2 ? 2 : 1.2}
              />
              <text
                x="65"
                y="18"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[10px] font-bold dark:fill-slate-100"
              >
                L2 MAC
              </text>
              <rect
                x="95"
                y="0"
                width="315"
                height="28"
                rx="4"
                className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
              <text
                x="252"
                y="18"
                textAnchor="middle"
                className="fill-slate-600 font-mono text-[10px] dark:fill-slate-400"
              >
                L3 Packet (Src/Dst IP + Segment)
              </text>
              <rect
                x="410"
                y="0"
                width="58"
                height="28"
                rx="4"
                className={
                  selectedLayerNum === 2
                    ? 'fill-teal-500/30 stroke-teal-500 dark:fill-teal-400/30 dark:stroke-teal-400'
                    : isL2Active
                      ? 'fill-teal-500/12 stroke-teal-500/50 dark:fill-teal-400/12 dark:stroke-teal-400/50'
                      : 'fill-slate-100/60 stroke-slate-300/70 dark:fill-slate-900/50 dark:stroke-slate-800'
                }
                strokeWidth={selectedLayerNum === 2 ? 2 : 1.2}
              />
              <text
                x="439"
                y="18"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[10px] font-bold dark:fill-slate-100"
              >
                FCS
              </text>
            </g>

            {/* Row 5: L1 Physical Bits */}
            <g transform="translate(64, 242)">
              <text
                x="0"
                y="18"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                L1
              </text>
              <rect
                x="35"
                y="0"
                width="433"
                height="28"
                rx="4"
                className={
                  selectedLayerNum === 1
                    ? 'fill-rose-500/25 stroke-rose-500 dark:fill-rose-400/25 dark:stroke-rose-400'
                    : 'fill-slate-100/70 stroke-slate-300 dark:fill-slate-900/70 dark:stroke-slate-700'
                }
                strokeWidth={selectedLayerNum === 1 ? 2 : 1.2}
              />
              <text
                x="251"
                y="18"
                textAnchor="middle"
                className="fill-slate-800 font-mono text-[10px] font-semibold tracking-widest dark:fill-slate-200"
              >
                10110010 01001101 11010100 00101110 [RF / Fiber / UTP]
              </text>
            </g>
          </svg>

          {/* Active Layer Inspector */}
          <div className={`rounded-lg border p-3.5 ${activeLayer.accentBg} ${activeLayer.accentBorder}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`font-mono text-xs font-bold ${activeLayer.accentText}`}>
                  Layer {activeLayer.number}: {activeLayer.nameEn}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  ({activeLayer.nameTh})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                <span className="rounded bg-white/80 px-2 py-0.5 text-slate-800 dark:bg-slate-900/80 dark:text-slate-200">
                  PDU: {activeLayer.pdu}
                </span>
                <span className="rounded bg-white/80 px-2 py-0.5 text-slate-800 dark:bg-slate-900/80 dark:text-slate-200">
                  TCP/IP: {activeLayer.tcpIpLayer}
                </span>
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {activeLayer.descriptionTh}
            </p>

            <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-md bg-white/75 px-2.5 py-2 dark:bg-slate-900/75">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Key Protocols
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {activeLayer.protocols.map((proto) => (
                    <span
                      key={proto}
                      className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {proto}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-md bg-white/75 px-2.5 py-2 dark:bg-slate-900/75">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Network Devices
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                  {activeLayer.devices}
                </div>
              </div>
            </div>

            <div className="mt-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
              <span className="font-semibold">Exam Tip: </span>
              {activeLayer.examTipTh}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
