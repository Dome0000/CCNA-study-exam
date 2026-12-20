import type { ExamQuestion } from '../../types';

export const DOMAIN1_QUESTIONS: ExamQuestion[] = [
  {
    id: 'D1-001',
    domainId: 1,
    topicTag: 'Network Devices',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'A company wants to deploy a perimeter security appliance that performs deep packet inspection, identifies applications regardless of port number, and integrates intrusion prevention. Which device meets these requirements?',
    questionTh:
      'บริษัทต้องการติดตั้งอุปกรณ์รักษาความปลอดภัยที่ขอบเครือข่ายซึ่งสามารถตรวจสอบเนื้อหาแพ็กเก็ตเชิงลึก (Deep Packet Inspection), ระบุแอปพลิเคชันได้โดยไม่ขึ้นกับหมายเลขพอร์ต และมีระบบป้องกันการบุกรุกในตัว อุปกรณ์ใดตรงตามความต้องการนี้?',
    options: [
      'Layer 2 managed switch',
      'Next-Generation Firewall (NGFW)',
      'Wireless LAN Controller (WLC)',
      'Traditional stateless packet-filtering router',
    ],
    correctIndices: [1],
    explanationTh:
      'ตัวเลือกที่ถูกต้องคือ Next-Generation Firewall (NGFW) เพราะ NGFW ทำงานเหนือกว่า Stateful Firewall ทั่วไปโดยมี Application Visibility and Control (AVC), Deep Packet Inspection (DPI), Integrated IPS และ URL Filtering ส่วน Layer 2 managed switch ทำหน้าที่สลับเฟรมด้วย MAC Address เท่านั้น, Wireless LAN Controller (WLC) ใช้บริหารจัดการ Lightweight Access Points แบบรวมศูนย์ และ Traditional stateless packet-filtering router ตรวจสอบเฉพาะ Header ระดับ Layer 3/4 (IP/Port) โดยไม่ตรวจเนื้อหาแอปพลิเคชันหรือสถานะเซสชัน',
    explanationEn:
      'An NGFW combines traditional stateful firewalling with deep packet inspection, application-layer awareness, and integrated IPS. Layer 2 switches forward frames by MAC address, WLCs manage APs, and stateless routers only filter Layer 3/4 headers.',
    examTipTh:
      'จำคีย์เวิร์ดข้อสอบ: Application awareness + Deep Packet Inspection + Integrated IPS = Next-Generation Firewall (NGFW)',
  },
  {
    id: 'D1-002',
    domainId: 1,
    topicTag: 'Network Topologies',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'Which characteristic is a primary advantage of a Spine-and-Leaf data center topology compared to a traditional three-tier architecture?',
    questionTh:
      'คุณสมบัติใดคือข้อได้เปรียบหลักของโครงสร้างดาต้าเซ็นเตอร์แบบ Spine-and-Leaf เมื่อเทียบกับสถาปัตยกรรมแบบ Three-Tier ดั้งเดิม?',
    options: [
      'Every leaf switch connects directly to every other leaf switch to minimize hop count.',
      'East-west server-to-server traffic experiences predictable, consistent low latency across equal-cost paths.',
      'Spanning Tree Protocol is required on all uplinks to prevent Layer 2 loops between spine switches.',
      'Endpoints connect directly to spine switches to avoid oversubscription at the access layer.',
    ],
    correctIndices: [1],
    explanationTh:
      'ในสถาปัตยกรรม Spine-and-Leaf สวิตช์ Leaf ทุกตัวเชื่อมต่อกับสวิตช์ Spine ทุกตัวด้วยลิงก์ Layer 3 (ECMP) ทำให้การรับส่งข้อมูลระหว่างเซิร์ฟเวอร์ (East-West Traffic) ใช้จำนวน Hop เท่ากันเสมอ (Leaf -> Spine -> Leaf) จึงได้ Latency ที่ต่ำและคาดการณ์ได้ ตัวเลือกอื่นผิดเพราะ Leaf ไม่เชื่อมต่อกันเองโดยตรง, Spine ไม่เชื่อมต่อกันเองและใช้ Layer 3 Routing แทนการพึ่งพา STP และ Endpoints/Servers จะเชื่อมต่อเข้ากับ Leaf Switch เท่านั้น ไม่ต่อตรงเข้ากับ Spine Switch',
    explanationEn:
      'In a Spine-and-Leaf design, every leaf connects to every spine over Layer 3 ECMP links, giving east-west traffic predictable low latency. Leaves never connect to leaves, spines never connect to spines, and endpoints attach only to leaf switches.',
    examTipTh:
      'ข้อสอบออกบ่อยมาก: Spine-and-Leaf = East-West traffic + Predictable latency + ห้ามต่อ Leaf-to-Leaf หรือ Spine-to-Spine และ Server ต่อที่ Leaf เท่านั้น',
  },
  {
    id: 'D1-003',
    domainId: 1,
    topicTag: 'OSI & Encapsulation',
    type: 'drag-drop',
    difficulty: 'foundation',
    questionEn:
      'Match each OSI model layer on the left to its corresponding Protocol Data Unit (PDU) on the right.',
    questionTh:
      'จับคู่เลเยอร์ของแบบจำลอง OSI ทางซ้ายให้ตรงกับหน่วยข้อมูล Protocol Data Unit (PDU) ทางขวา',
    dragDropPairs: [
      { left: 'Layer 4 (Transport)', right: 'Segment / Datagram' },
      { left: 'Layer 3 (Network)', right: 'Packet' },
      { left: 'Layer 2 (Data Link)', right: 'Frame' },
      { left: 'Layer 1 (Physical)', right: 'Bits' },
    ],
    explanationTh:
      'ลำดับการห่อหุ้มข้อมูล (Encapsulation) จากบนลงล่าง: Layer 4 (Transport) แบ่งข้อมูลเป็น Segment (TCP) หรือ Datagram (UDP), Layer 3 (Network) เติม IP Header กลายเป็น Packet, Layer 2 (Data Link) เติม MAC Header และ FCS Trailer กลายเป็น Frame และ Layer 1 (Physical) แปลงเป็นสัญญาณไฟฟ้า/แสงในรูป Bits',
    explanationEn:
      'OSI encapsulation maps Transport to Segment/Datagram, Network to Packet, Data Link to Frame, and Physical to Bits.',
    examTipTh:
      'ท่องลำดับ PDU จาก Layer 4 ลง Layer 1 ว่า "SPFB" (Segment -> Packet -> Frame -> Bits) หรือ "Some People Fear Birthdays"',
  },
  {
    id: 'D1-004',
    domainId: 1,
    topicTag: 'Physical Media & Cabling',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'A network engineer is designing a fiber-optic uplink between two campus buildings located 3 kilometers apart. Which two statements accurately compare single-mode fiber (SMF) and multi-mode fiber (MMF)? (Choose two.)',
    questionTh:
      'วิศวกรเครือข่ายกำลังออกแบบลิงก์ไฟเบอร์ออปติกระหว่างอาคาร 2 แห่งที่ห่างกัน 3 กิโลเมตร ข้อความใด 2 ข้อเปรียบเทียบ Single-Mode Fiber (SMF) กับ Multi-Mode Fiber (MMF) ได้ถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'SMF uses a smaller core diameter and laser light source, supporting much longer distances than MMF.',
      'MMF supports longer cable runs than SMF because multiple light paths reduce signal attenuation.',
      'MMF typically uses lower-cost LED or VCSEL transceivers and is best suited for short distances within a building.',
      'SMF is immune to optical dispersion only when used with RJ-45 connectors.',
      'Both SMF and MMF suffer from electromagnetic interference (EMI) when run near power cables.',
    ],
    correctIndices: [0, 2],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ SMF มีแกนกลางขนาดเล็กมาก (~9 ไมครอน) ใช้แสงเลเซอร์จึงลด Modal Dispersion และส่งได้ไกลหลายกิโลเมตร (เหมาะกับระยะ 3 กม.) ตัวเลือก C ถูกต้องเพราะ MMF ใช้แกนใหญ่กว่า (50/62.5 ไมครอน) และตัวส่งแสง LED/VCSEL ที่ราคาถูกกว่า เหมาะกับระยะสั้นภายในอาคาร ตัวเลือก B ผิดเพราะหลายเส้นทางแสงใน MMF ทำให้เกิด Modal Dispersion จึงส่งได้สั้นกว่า SMF, ตัวเลือก D ผิดเพราะไฟเบอร์ใช้หัวต่อ LC/SC/ST ไม่ใช่ RJ-45 และตัวเลือก E ผิดเพราะสายไฟเบอร์ส่งด้วยแสงจึงทนทานต่อ EMI 100%',
    explanationEn:
      'SMF uses a small core (~9 µm) with laser optics for multi-kilometer runs, whereas MMF uses a larger core with lower-cost LED/VCSEL optics for shorter intra-building links. Fiber is immune to EMI and uses LC/SC connectors, not RJ-45.',
    examTipTh:
      'จำง่ายๆ: Single-mode = แกนเล็ก, เลเซอร์, แพงกว่า, ระยะไกล (กิโลเมตร) / Multi-mode = แกนใหญ่, LED/VCSEL, ถูกกว่า, ระยะสั้น (ในอาคาร)',
  },
  {
    id: 'D1-005',
    domainId: 1,
    topicTag: 'Interface Troubleshooting',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Users connected to switch SW1 report extremely slow file transfers to a server attached to GigabitEthernet0/1. Based on the CLI output shown, what is the most likely root cause?',
    questionTh:
      'ผู้ใช้งานบนสวิตช์ SW1 แจ้งว่าการถ่ายโอนไฟล์ไปยังเซิร์ฟเวอร์ที่ต่อกับพอร์ต GigabitEthernet0/1 ช้ามาก จากผลลัพธ์ CLI ที่แสดง สาเหตุหลักที่เป็นไปได้มากที่สุดคืออะไร?',
    cliExhibit: {
      deviceName: 'SW1',
      command: 'show interfaces GigabitEthernet0/1',
      output: `GigabitEthernet0/1 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 001b.54c2.1101 (bia 001b.54c2.1101)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
     reliability 255/255, txload 1/255, rxload 1/255
  Encapsulation ARPA, loopback not set
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  input flow-control is off, output flow-control is unsupported
  5 minute input rate 124000 bits/sec, 85 packets/sec
  5 minute output rate 98000 bits/sec, 72 packets/sec
     48210 packets input, 31940220 bytes, 0 no buffer
     1428 input errors, 1102 CRC, 0 frame, 0 overrun, 0 ignored
     41920 packets output, 27410880 bytes, 0 underruns
     0 output errors, 2894 collisions, 1 interface resets
     1640 late collisions, 0 deferred, 0 lost carrier`,
    },
    options: [
      'A VLAN mismatch between the switch port and the server NIC',
      'A duplex mismatch between SW1 and the connected server',
      'An MTU mismatch causing jumbo frames to be dropped as giants',
      'A spanning-tree loop flooding broadcast frames on GigabitEthernet0/1',
    ],
    correctIndices: [1],
    explanationTh:
      'จากผลลัพธ์จะเห็นพอร์ตทำงานที่ Half-duplex, 100Mb/s พร้อมกับตัวเลข Late Collisions (1640) และ CRC errors (1102) สูงผิดปกติ ซึ่งเป็นอาการคลาสสิกของ Duplex Mismatch (ฝั่งหนึ่งตั้ง Full-duplex แบบตายตัว อีกฝั่งทำ Auto-negotiation ไม่สำเร็จจึงตกลงไปเป็น Half-duplex) ตัวเลือก A ผิดเพราะ VLAN mismatch จะสื่อสารไม่ได้เลยและไม่ทำให้เกิด Late Collisions, ตัวเลือก C ผิดเพราะไม่มีตัวเลข Giants และตัวเลือก D ผิดเพราะ Loop จะทำให้ CPU สูงและ Broadcast พุ่งแต่ไม่ทำให้เกิด Late Collisions เฉพาะพอร์ตนี้',
    explanationEn:
      'High late collisions on a half-duplex interface combined with CRC errors strongly indicate a duplex mismatch (typically one side hardcoded to full duplex and the other defaulting to half duplex).',
    examTipTh:
      'สูตรลัด CCNA: เห็น "Half-duplex" + "late collisions" พุ่งสูง = Duplex Mismatch แน่นอน (มักเกิดจากฝั่งหนึ่ง hardcode full-duplex อีกฝั่งปล่อย auto)',
  },
  {
    id: 'D1-006',
    domainId: 1,
    topicTag: 'TCP vs UDP',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'Why do real-time voice (VoIP) and live video streaming applications typically use UDP instead of TCP at the Transport layer?',
    questionTh:
      'เหตุใดแอปพลิเคชันเสียงแบบเรียลไทม์ (VoIP) และการสตรีมวิดีโอสดจึงมักเลือกใช้ UDP แทน TCP ที่เลเยอร์ Transport?',
    options: [
      'UDP guarantees in-order packet delivery through sequence numbers and acknowledgments.',
      'UDP performs a three-way handshake that encrypts voice payloads automatically.',
      'UDP has lower header overhead and avoids retransmission delays that degrade real-time audio.',
      'UDP dynamically adjusts window sizes to eliminate packet loss across congested WAN links.',
    ],
    correctIndices: [2],
    explanationTh:
      'UDP มีขนาด Header เพียง 8 bytes (เทียบกับ TCP ที่อย่างน้อย 20 bytes) และไม่มีกระบวนการ Three-way handshake, Windowing หรือ Retransmission ทำให้มี Latency ต่ำ เหมาะกับเสียงและวิดีโอสดที่แพ็กเก็ตมาช้าไม่มีประโยชน์แล้ว ตัวเลือก A และ D เป็นคุณสมบัติของ TCP ส่วนตัวเลือก B ผิดเพราะทั้ง UDP ไม่ได้ทำ Three-way handshake และไม่ได้เข้ารหัสข้อมูลโดยอัตโนมัติ',
    explanationEn:
      'UDP uses a lightweight 8-byte header with no handshake, flow control, or retransmissions, minimizing delay and jitter for real-time voice and video. Ordering, handshakes, and windowing are TCP features.',
    examTipTh:
      'TCP = น่าเชื่อถือ (Handshake, Seq/Ack, Windowing, Retransmit) Header 20+ bytes / UDP = เร็ว เบา Best-effort Header 8 bytes เหมาะกับ Voice/Video/DNS/DHCP/TFTP',
  },
  {
    id: 'D1-007',
    domainId: 1,
    topicTag: 'TCP/UDP Well-Known Ports',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each network protocol on the left with its default transport protocol and port number on the right.',
    questionTh:
      'จับคู่โปรโตคอลเครือข่ายทางซ้ายให้ตรงกับโปรโตคอลระดับ Transport และหมายเลขพอร์ตเริ่มต้นทางขวา',
    dragDropPairs: [
      { left: 'SSH', right: 'TCP 22' },
      { left: 'TFTP', right: 'UDP 69' },
      { left: 'HTTPS', right: 'TCP 443' },
      { left: 'SNMP Polling', right: 'UDP 161' },
      { left: 'Syslog', right: 'UDP 514' },
    ],
    explanationTh:
      'พอร์ตมาตรฐานที่ต้องจำให้แม่นใน CCNA: SSH ใช้ TCP 22 สำหรับรีโมตแบบเข้ารหัส, TFTP ใช้ UDP 69 สำหรับโอนไฟล์ขนาดเล็กแบบไม่มี Authentication, HTTPS ใช้ TCP 443, SNMP Polling (Get/Set) ใช้ UDP 161 (ส่วน SNMP Trap ใช้ UDP 162) และ Syslog ใช้ UDP 514 เป็นค่าเริ่มต้น',
    explanationEn:
      'Standard port mappings: SSH uses TCP 22, TFTP uses UDP 69, HTTPS uses TCP 443, SNMP polling uses UDP 161, and Syslog uses UDP 514.',
    examTipTh:
      'ระวังสับสน: SNMP Poll = UDP 161 vs SNMP Trap = UDP 162 และ TFTP = UDP 69 vs FTP = TCP 20/21',
  },
  {
    id: 'D1-008',
    domainId: 1,
    topicTag: 'IPv4 Subnetting',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A workstation is assigned the IPv4 address 172.16.45.130/26. What are the network address and broadcast address for this workstation’s subnet?',
    questionTh:
      'เครื่องคอมพิวเตอร์ได้รับ IPv4 Address เป็น 172.16.45.130/26 จงหา Network Address และ Broadcast Address ของซับเน็ตนี้',
    options: [
      'Network: 172.16.45.128, Broadcast: 172.16.45.191',
      'Network: 172.16.45.128, Broadcast: 172.16.45.255',
      'Network: 172.16.45.64, Broadcast: 172.16.45.191',
      'Network: 172.16.45.129, Broadcast: 172.16.45.190',
    ],
    correctIndices: [0],
    explanationTh:
      'Prefix /26 คือ Subnet Mask 255.255.255.192 มี Block Size ใน Octet ที่ 4 เท่ากับ 256 - 192 = 64 ดังนั้นช่วงซับเน็ตคือ .0–.63, .64–.127, .128–.191 และ .192–.255 เมื่อนำ .130 มาเทียบจะอยู่ในช่วง .128–.191 จึงได้ Network Address = 172.16.45.128 และ Broadcast Address = 172.16.45.191 ส่วนตัวเลือก B เป็นขอบเขตของ /25, ตัวเลือก C เริ่มต้นผิดช่วง และตัวเลือก D คือช่วง Usable Host Range (.129–.190) ไม่ใช่ Network/Broadcast',
    explanationEn:
      'A /26 mask (255.255.255.192) uses a block size of 64 in the fourth octet (0, 64, 128, 192). Host .130 belongs to 172.16.45.128/26, whose broadcast address is 172.16.45.191 (usable hosts .129–.190).',
    examTipTh:
      'สูตร Block Size: /26 = 256 - 192 = 64 ไล่ทีละ 64 (0, 64, 128, 192) แล้วลบ 1 จากซับเน็ตถัดไปจะได้ Broadcast (192 - 1 = 191)',
  },
  {
    id: 'D1-009',
    domainId: 1,
    topicTag: 'VLSM Design',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'An administrator must subnet 192.168.10.0/24 using VLSM from largest to smallest with zero wasted space between subnets: Sales requires 50 hosts, Engineering requires 25 hosts, and HR requires 12 hosts. Which subnet should be assigned to HR?',
    questionTh:
      'ผู้ดูแลระบบต้องแบ่งซับเน็ต 192.168.10.0/24 แบบ VLSM จากขนาดใหญ่ไปเล็กโดยไม่เว้นช่องว่าง: ฝ่ายขาย (Sales) ต้องการ 50 โฮสต์, วิศวกรรม (Engineering) ต้องการ 25 โฮสต์ และฝ่ายบุคคล (HR) ต้องการ 12 โฮสต์ ซับเน็ตใดควรจัดสรรให้ฝ่าย HR?',
    options: [
      '192.168.10.96/28',
      '192.168.10.96/29',
      '192.168.10.128/28',
      '192.168.10.80/28',
    ],
    correctIndices: [0],
    explanationTh:
      'จัดสรรจากใหญ่ไปเล็ก: 1) Sales 50 โฮสต์ ต้องใช้ /26 (62 usable hosts) ได้ช่วง 192.168.10.0 – 192.168.10.63; 2) Engineering 25 โฮสต์ ต้องใช้ /27 (30 usable hosts) ได้ช่วง 192.168.10.64 – 192.168.10.95; 3) HR 12 โฮสต์ ต้องใช้ /28 (2^4 - 2 = 14 usable hosts) เริ่มต่อทันทีที่ 192.168.10.96/28 (ช่วง .96 – .111) ตัวเลือก B ผิดเพราะ /29 รองรับได้เพียง 6 โฮสต์, ตัวเลือก C เว้นช่องว่าง .96–.127 และตัวเลือก D ทับซ้อนกับซับเน็ตของ Engineering (.64–.95)',
    explanationEn:
      'Sales (50 hosts) takes 192.168.10.0/26 (.0–.63), Engineering (25 hosts) takes 192.168.10.64/27 (.64–.95), and HR (12 hosts, needing /28 for 14 usable hosts) starts at 192.168.10.96/28.',
    examTipTh:
      'VLSM ต้องจัดสรรจาก "จำนวนโฮสต์มากที่สุดก่อนเสมอ" และเช็กสูตร 2^h - 2 >= จำนวนโฮสต์ที่ต้องการ (12 โฮสต์ -> 2^4 - 2 = 14 -> /28)',
  },
  {
    id: 'D1-010',
    domainId: 1,
    topicTag: 'Private IPv4 Addresses',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two IPv4 addresses fall within the RFC 1918 private address ranges? (Choose two.)',
    questionTh:
      'IPv4 Address ใด 2 หมายเลขที่อยู่ในช่วง Private IP Address ตามมาตรฐาน RFC 1918? (เลือก 2 ข้อ)',
    options: [
      '172.31.255.10',
      '172.32.0.1',
      '192.169.1.50',
      '10.254.12.1',
      '169.254.10.5',
    ],
    correctIndices: [0, 3],
    selectCount: 2,
    explanationTh:
      'ช่วง RFC 1918 Private IPv4 ได้แก่ 10.0.0.0/8 (10.0.0.0–10.255.255.255), 172.16.0.0/12 (172.16.0.0–172.31.255.255) และ 192.168.0.0/16 (192.168.0.0–192.168.255.255) ดังนั้น 172.31.255.10 และ 10.254.12.1 ถูกต้อง ส่วน 172.32.0.1 และ 192.169.1.50 เป็น Public IP และ 169.254.10.5 เป็น APIPA (Link-Local 169.254.0.0/16) เมื่อขอ DHCP ไม่สำเร็จ',
    explanationEn:
      'RFC 1918 defines 10.0.0.0/8, 172.16.0.0/12 (172.16.x.x–172.31.x.x), and 192.168.0.0/16 as private. 172.32.0.1 and 192.169.1.50 are public, while 169.254.10.5 is APIPA link-local.',
    examTipTh:
      'กับดักยอดฮิต: 172.16.0.0/12 สิ้นสุดที่ 172.31.255.255 เท่านั้น! 172.32.x.x เป็น Public IP และ 169.254.x.x คือ APIPA ไม่ใช่ RFC 1918',
  },
  {
    id: 'D1-011',
    domainId: 1,
    topicTag: 'IPv6 Compression',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'What is the shortest valid compressed representation of the IPv6 address 2001:0db8:0000:0000:0000:00a0:0000:0001 according to RFC 5952?',
    questionTh:
      'รูปแบบย่อที่สั้นที่สุดและถูกต้องตามมาตรฐาน RFC 5952 ของ IPv6 Address 2001:0db8:0000:0000:0000:00a0:0000:0001 คือข้อใด?',
    options: [
      '2001:db8::a0:0:1',
      '2001:db8::a0::1',
      '2001:db8::a:0:1',
      '2001:db8:0:0:0:a0::1',
    ],
    correctIndices: [0],
    explanationTh:
      'กฎการย่อ IPv6 มี 2 ข้อ: 1) ตัดเลข 0 นำหน้าในแต่ละ Hextet ออก (ห้ามตัดเลข 0 ต่อท้าย เช่น 00a0 ย่อได้เป็น a0 ไม่ใช่ a) จะได้ 2001:db8:0:0:0:a0:0:1; 2) ใช้ "::" แทนกลุ่ม 0 ที่ติดกันยาวที่สุดได้เพียงครั้งเดียว (กลุ่มแรกมี 3 Hextet ยาวกว่ากลุ่มหลังที่มี 1 Hextet) จึงได้ 2001:db8::a0:0:1 ตัวเลือก B ผิดเพราะใช้ "::" สองครั้ง, ตัวเลือก C ตัดเลข 0 ท้ายของ a0 ผิดกฎ และตัวเลือก D ย่อกลุ่มสั้นกว่าแทนกลุ่มยาวที่สุด',
    explanationEn:
      'Omit leading zeros (00a0 becomes a0, never a) and replace the longest consecutive run of all-zero hextets with :: once, yielding 2001:db8::a0:0:1.',
    examTipTh:
      'กฎเหล็ก IPv6: ใช้ "::" ได้แค่ครั้งเดียวต่อ Address และตัดได้เฉพาะ "เลข 0 นำหน้า" ห้ามตัดเลข 0 ต่อท้ายเด็ดขาด!',
  },
  {
    id: 'D1-012',
    domainId: 1,
    topicTag: 'IPv6 Address Types',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each IPv6 address prefix on the left with its corresponding address type on the right.',
    questionTh:
      'จับคู่ IPv6 Prefix ทางซ้ายให้ตรงกับประเภทของ IPv6 Address ทางขวา',
    dragDropPairs: [
      { left: '2000::/3', right: 'Global Unicast' },
      { left: 'FC00::/7', right: 'Unique Local' },
      { left: 'FE80::/10', right: 'Link-Local' },
      { left: 'FF00::/8', right: 'Multicast' },
    ],
    explanationTh:
      '2000::/3 คือ Global Unicast (เทียบเท่า Public IPv4 สามารถเราต์บนอินเทอร์เน็ตได้), FC00::/7 (นิยมใช้ FD00::/8) คือ Unique Local (เทียบเท่า Private IPv4), FE80::/10 คือ Link-Local ใช้สื่อสารเฉพาะในลิงก์เดียวกันและใช้เป็น Next-Hop ของโปรโตคอลเราติ้ง และ FF00::/8 คือ Multicast (IPv6 ไม่มี Broadcast)',
    explanationEn:
      'IPv6 prefixes: 2000::/3 is Global Unicast, FC00::/7 is Unique Local, FE80::/10 is Link-Local, and FF00::/8 is Multicast.',
    examTipTh:
      'ท่อง 4 Prefix หลักของ IPv6: 2xxx/3xxx = Global, FC/FD = Unique Local (Private), FE80 = Link-Local, FF = Multicast',
  },
  {
    id: 'D1-013',
    domainId: 1,
    topicTag: 'IPv6 EUI-64',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'A router interface with MAC address 101A.2B3C.4D5E is configured with the command "ipv6 address 2001:db8:1:2::/64 eui-64". What IPv6 address is assigned to the interface?',
    questionTh:
      'อินเทอร์เฟซเราเตอร์ที่มี MAC Address 101A.2B3C.4D5E ถูกตั้งค่าด้วยคำสั่ง "ipv6 address 2001:db8:1:2::/64 eui-64" อินเทอร์เฟซนี้จะได้รับ IPv6 Address ใด?',
    options: [
      '2001:db8:1:2:121a:2bff:fe3c:4d5e',
      '2001:db8:1:2:101a:2bff:fe3c:4d5e',
      '2001:db8:1:2:121a:2bfe:ff3c:4d5e',
      '2001:db8:1:2:111a:2bff:fe3c:4d5e',
    ],
    correctIndices: [0],
    explanationTh:
      'ขั้นตอน EUI-64: 1) แบ่ง MAC 101A.2B3C.4D5E เป็นสองครึ่งคือ 101A:2B และ 3C:4D5E; 2) แทรก FFFE ตรงกลางได้ 101A:2BFF:FE3C:4D5E; 3) กลับบิตที่ 7 (U/L bit) ของไบต์แรก: 0x10 ในฐานสองคือ 0001 0000 เมื่อกลับบิตที่ 7 จะเป็น 0001 0010 = 0x12 ดังนั้น Interface ID จึงเป็น 121a:2bff:fe3c:4d5e ตัวเลือก B ลืมกลับบิตที่ 7, ตัวเลือก C แทรก FEFF สลับลำดับ และตัวเลือก D กลับบิตที่ 8 แทนบิตที่ 7',
    explanationEn:
      'Split 101A.2B3C.4D5E, insert FFFE to get 101a:2bff:fe3c:4d5e, then invert the 7th bit of 0x10 (00010000 -> 00010010 = 0x12), producing 2001:db8:1:2:121a:2bff:fe3c:4d5e.',
    examTipTh:
      'EUI-64 มี 2 สเต็ป: แทรก "FFFE" ตรงกลาง (ไม่ใช่ FEFF) แล้วกลับบิตที่ 7 ของตัวเลขคู่แรก (ค่าตำแหน่งที่ 2 ของเลขฐาน 16 ตัวที่สอง เช่น 0<->2, 4<->6, 8<->A)',
  },
  {
    id: 'D1-014',
    domainId: 1,
    topicTag: 'IPv6 Verification',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Hosts on the LAN connected to GigabitEthernet0/1 cannot ping their IPv6 default gateway 2001:DB8:ACAD:20::1. Based on the CLI output from R1, which command resolves the issue?',
    questionTh:
      'เครื่องโฮสต์ใน LAN ที่ต่อกับพอร์ต GigabitEthernet0/1 ไม่สามารถ ping ไปยัง IPv6 Default Gateway 2001:DB8:ACAD:20::1 ได้ จากผลลัพธ์ CLI ของ R1 คำสั่งใดจะช่วยแก้ปัญหานี้?',
    cliExhibit: {
      deviceName: 'R1',
      command: 'show ipv6 interface brief',
      output: `GigabitEthernet0/0     [up/up]
    FE80::1
    2001:DB8:ACAD:10::1
GigabitEthernet0/1     [administratively down/down]
    FE80::1
    2001:DB8:ACAD:20::1
Serial0/0/0            [up/up]
    FE80::1
    2001:DB8:ACAD:99::1`,
    },
    options: [
      'Configure "ipv6 enable" under interface GigabitEthernet0/1',
      'Configure "no shutdown" under interface GigabitEthernet0/1',
      'Assign a unique link-local address to GigabitEthernet0/1 because FE80::1 is duplicated',
      'Configure "ipv6 unicast-routing" under interface GigabitEthernet0/1',
    ],
    correctIndices: [1],
    explanationTh:
      'จากผลลัพธ์จะเห็นว่า GigabitEthernet0/1 มีสถานะ [administratively down/down] ซึ่งหมายความว่าพอร์ตถูกปิดด้วยคำสั่ง shutdown อยู่ (ค่าเริ่มต้นของพอร์ตเราเตอร์ Cisco) จึงต้องเข้าไปสั่ง "no shutdown" ภายใต้ interface GigabitEthernet0/1 ตัวเลือก A ผิดเพราะพอร์ตมี IPv6 อยู่แล้ว, ตัวเลือก C ผิดเพราะ Link-Local Address (FE80::1) สามารถใช้ซ้ำกันในหลายอินเทอร์เฟซบนเราเตอร์ตัวเดียวกันได้เนื่องจากมีขอบเขตเฉพาะลิงก์ และตัวเลือก D ผิดเพราะ ipv6 unicast-routing เป็นคำสั่งระดับ Global Config ไม่ใช่ระดับ Interface และไม่ใช่สาเหตุที่พอร์ต administratively down',
    explanationEn:
      'GigabitEthernet0/1 is administratively down/down, so issuing "no shutdown" brings it up. Reusing the same link-local address FE80::1 across different router interfaces is completely valid.',
    examTipTh:
      'จำไว้สองเรื่อง: [administratively down/down] = ลืมสั่ง no shutdown และเราเตอร์สามารถใช้ Link-Local FE80::1 ซ้ำกันทุกอินเทอร์เฟซได้ (เป็น Best Practice เสียด้วย!)',
  },
  {
    id: 'D1-015',
    domainId: 1,
    topicTag: 'PoE Standards',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'An enterprise is deploying new indoor Wi-Fi 6 access points that require 22 watts of power each over Cat6 twisted-pair cabling. What is the minimum IEEE Power over Ethernet (PoE) standard required on the access switch?',
    questionTh:
      'องค์กรกำลังติดตั้ง Access Point รุ่นใหม่แบบ Wi-Fi 6 ซึ่งต้องการกำลังไฟเครื่องละ 22 วัตต์ผ่านสาย Cat6 มาตรฐาน IEEE Power over Ethernet (PoE) ขั้นต่ำที่สวิตช์ต้องรองรับคือข้อใด?',
    options: [
      'IEEE 802.3af (PoE)',
      'IEEE 802.3at (PoE+)',
      'IEEE 802.3ad (LACP)',
      'IEEE 802.1Q',
    ],
    correctIndices: [1],
    explanationTh:
      'IEEE 802.3at (PoE+) จ่ายไฟจาก PSE ได้สูงสุด 30W (ปลายทาง PD ได้รับสูงสุด 25.5W) จึงเพียงพอต่ออุปกรณ์ที่ต้องการ 22W ส่วน IEEE 802.3af (PoE) จ่ายได้เพียง 15.4W (ปลายทางได้ 12.95W) ซึ่งไม่พอ, IEEE 802.3ad คือมาตรฐาน Link Aggregation และ IEEE 802.1Q คือมาตรฐาน VLAN Trunking',
    explanationEn:
      'IEEE 802.3at (PoE+) delivers up to 30W at the switch port (25.5W at the PD), meeting a 22W requirement. 802.3af only provides 15.4W/12.95W, while 802.3ad and 802.1Q are unrelated to PoE.',
    examTipTh:
      'ตารางกำลังไฟ PoE: 802.3af (PoE) = 15.4W / 802.3at (PoE+) = 30W / 802.3bt Type 3 = 60W / Type 4 = 90–100W',
  },
  {
    id: 'D1-016',
    domainId: 1,
    topicTag: 'Virtualization & Cloud',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two statements accurately describe virtualization concepts in modern enterprise data centers? (Choose two.)',
    questionTh:
      'ข้อความใด 2 ข้ออธิบายแนวคิด Virtualization ในดาต้าเซ็นเตอร์สมัยใหม่ได้อย่างถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'A Type 1 (bare-metal) hypervisor runs directly on the physical server hardware without an underlying host OS.',
      'Containers require a full guest operating system kernel inside each container instance.',
      'Virtual machines share the physical server CPU, RAM, and NIC resources allocated by the hypervisor.',
      'A Type 2 hypervisor offers higher performance than a Type 1 hypervisor for production data center workloads.',
      'Virtual switches (vSwitches) cannot tag Ethernet frames with 802.1Q VLAN IDs.',
    ],
    correctIndices: [0, 2],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ Type 1 Hypervisor (เช่น VMware ESXi, KVM, Hyper-V) ติดตั้งลงบนฮาร์ดแวร์โดยตรงเพื่อประสิทธิภาพสูงสุด ตัวเลือก C ถูกต้องเพราะ Hypervisor ทำหน้าที่จัดสรรทรัพยากร CPU, RAM และ NIC ของเครื่องจริงให้แก่ VM หลายเครื่อง ตัวเลือก B ผิดเพราะ Containers แชร์ Kernel ของ Host OS เดียวกันจึงเบาและบูตเร็วกว่า VM, ตัวเลือก D ผิดเพราะ Type 2 (เช่น VMware Workstation, VirtualBox) รันบน Host OS จึงมี Overhead มากกว่า Type 1 และตัวเลือก E ผิดเพราะ vSwitch รองรับ 802.1Q VLAN tagging เต็มรูปแบบ',
    explanationEn:
      'Type 1 bare-metal hypervisors run directly on physical hardware and allocate CPU, memory, and NIC resources to VMs. Containers share the host OS kernel (no full guest OS per container), and vSwitches support 802.1Q VLAN tagging.',
    examTipTh:
      'แยกให้ชัด: Type 1 = Bare-metal (Data Center เช่น ESXi) / Type 2 = Hosted บน OS (Lab บนโน้ตบุ๊ก) / Container = แชร์ Host OS Kernel ไม่มี Guest OS แยก',
  },
  {
    id: 'D1-017',
    domainId: 1,
    topicTag: 'Switching Fundamentals',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'A Layer 2 Ethernet switch receives a unicast frame on port Gi0/2 with a source MAC of AAAA.AAAA.AAAA and a destination MAC of BBBB.BBBB.BBBB. Neither MAC address is currently in the MAC address table. How does the switch process this frame?',
    questionTh:
      'สวิตช์ Layer 2 ได้รับ Unicast Frame เข้ามาทางพอร์ต Gi0/2 โดยมี Source MAC เป็น AAAA.AAAA.AAAA และ Destination MAC เป็น BBBB.BBBB.BBBB ซึ่งทั้งสอง MAC ยังไม่อยู่ในตาราง MAC Address Table สวิตช์จะจัดการเฟรมนี้อย่างไร?',
    options: [
      'It drops the frame and sends an ICMP Destination Unreachable message back to the sender.',
      'It records AAAA.AAAA.AAAA on Gi0/2 and floods the frame out all other active ports in the same VLAN.',
      'It records BBBB.BBBB.BBBB on Gi0/2 and forwards the frame only out trunk ports.',
      'It sends an ARP request on all ports before recording AAAA.AAAA.AAAA in the MAC table.',
    ],
    correctIndices: [1],
    explanationTh:
      'สวิตช์เรียนรู้ MAC Address จาก "Source MAC" ของเฟรมที่เข้ามาเสมอ จึงบันทึก AAAA.AAAA.AAAA คู่กับพอร์ต Gi0/2 ลงตาราง MAC Table และเมื่อค้นหา Destination MAC (BBBB.BBBB.BBBB) ไม่พบ (Unknown Unicast) สวิตช์จะทำการ Flood เฟรมออกทุกพอร์ตที่อยู่ใน VLAN เดียวกันยกเว้นพอร์ตขาเข้า (Gi0/2) ตัวเลือก A ผิดเพราะสวิตช์ Layer 2 ไม่ดรอป Unknown Unicast และไม่สร้าง ICMP, ตัวเลือก C ผิดเพราะสวิตช์ไม่บันทึก Destination MAC ลงพอร์ตขาเข้า และตัวเลือก D ผิดเพราะสวิตช์ Layer 2 ไม่ส่ง ARP Request แทนโฮสต์',
    explanationEn:
      'A switch always learns the source MAC address on the ingress port and floods unknown unicast frames out every other active port in the same VLAN.',
    examTipTh:
      'กฎการจำสวิตช์ Layer 2: "Learn from Source, Forward by Destination" — ถ้าไม่เจอ Destination MAC = Flood ออกทุกพอร์ตใน VLAN เดียวกันยกเว้นพอร์ตที่เข้ามา',
  },
  {
    id: 'D1-018',
    domainId: 1,
    topicTag: 'Wireless RF Principles',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A wireless engineer is deploying three adjacent 2.4 GHz access points using 20 MHz channel widths in an office floor plan. Which set of channels should be assigned to prevent adjacent-channel interference?',
    questionTh:
      'วิศวกรระบบไร้สายกำลังติดตั้ง Access Point ย่าน 2.4 GHz จำนวน 3 ตัวใกล้กันโดยใช้ความกว้างช่องสัญญาณ 20 MHz ควรเลือกใช้ชุดช่องสัญญาณ (Channels) ใดเพื่อป้องกันการรบกวนจากช่องสัญญาณข้างเคียง (Adjacent-Channel Interference)?',
    options: [
      'Channels 1, 2, and 3',
      'Channels 1, 6, and 11',
      'Channels 3, 6, and 9',
      'Channels 2, 7, and 12',
    ],
    correctIndices: [1],
    explanationTh:
      'ในย่านความถี่ 2.4 GHz (มาตรฐาน FCC/ทั่วไป) ช่องสัญญาณกว้าง 20/22 MHz ขณะที่ศูนย์กลางแต่ละช่องห่างกันเพียง 5 MHz ดังนั้นชุดช่องสัญญาณที่ไม่ซ้อนทับกัน (Non-overlapping Channels) คือ 1, 6 และ 11 การใช้ช่องที่ซ้อนทับกันอย่าง 1, 2, 3 หรือ 3, 6, 9 จะทำให้เกิด Adjacent-Channel Interference ซึ่งแย่กว่า Co-Channel Interference ส่วนช่อง 12 ไม่รองรับในมาตรฐาน FCC (อเมริกาเหนือ)',
    explanationEn:
      'In the 2.4 GHz ISM band, channels 1, 6, and 11 are the three standard non-overlapping 20 MHz channels, preventing adjacent-channel overlap.',
    examTipTh:
      'ย่าน 2.4 GHz จำเลขเดียว: Non-overlapping channels = 1, 6, 11 (ห่างกันอย่างน้อย 5 ช่อง = 25 MHz)',
  },
  {
    id: 'D1-019',
    domainId: 1,
    topicTag: 'IPv6 Multicast',
    type: 'multiple',
    difficulty: 'hard',
    questionEn:
      'Which two statements correctly identify well-known IPv6 multicast addresses and their purposes? (Choose two.)',
    questionTh:
      'ข้อความใด 2 ข้อระบุ IPv6 Multicast Address มาตรฐานและหน้าที่ได้อย่างถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'FF02::1 represents the link-local All-Nodes multicast group.',
      'FF02::2 represents the link-local All-Routers multicast group.',
      'FF02::1 represents the All-OSPFv3-Routers multicast group.',
      'FF02::9 represents the All-DHCP-Servers multicast group.',
      'FF02::A represents the All-Nodes broadcast replacement group.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'FF02::1 คือ Link-Local All-Nodes (ทุกอุปกรณ์ IPv6 บนลิงก์รับฟัง คล้าย Broadcast ใน IPv4) และ FF02::2 คือ Link-Local All-Routers (เราเตอร์ IPv6 ทุกตัวบนลิงก์รับฟัง เช่น เวลาโฮสต์ส่ง Router Solicitation) ส่วนตัวเลือก C ผิดเพราะ OSPFv3 ใช้ FF02::5 (All OSPF Routers) และ FF02::6 (DR/BDR), ตัวเลือก D ผิดเพราะ FF02::9 คือ RIPng (DHCPv6 ใช้ FF02::1:2) และตัวเลือก E ผิดเพราะ FF02::A คือ EIGRP for IPv6',
    explanationEn:
      'FF02::1 is the all-nodes link-local multicast address and FF02::2 is the all-routers link-local multicast address. OSPFv3 uses FF02::5/FF02::6, RIPng uses FF02::9, and EIGRP uses FF02::A.',
    examTipTh:
      'จำชุด FF02:: ยอดฮิต: ::1 = All Nodes, ::2 = All Routers, ::5 = OSPFv3 Routers, ::6 = OSPFv3 DR, ::A = EIGRP',
  },
  {
    id: 'D1-020',
    domainId: 1,
    topicTag: 'Campus Architecture',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A medium-sized enterprise campus network combines the functions of the Core and Distribution layers into a single pair of high-speed multilayer switches while keeping dedicated Access switches for endpoints. What is this architecture called?',
    questionTh:
      'เครือข่ายแคมปัสขนาดกลางแห่งหนึ่งรวมหน้าที่ของเลเยอร์ Core และ Distribution เข้าไว้ในสวิตช์ Multilayer ความเร็วสูงคู่เดียวกัน โดยยังคงมีสวิตช์ Access แยกสำหรับอุปกรณ์ปลายทาง สถาปัตยกรรมนี้เรียกว่าอะไร?',
    options: [
      'Three-tier hierarchical model',
      'Two-tier (Collapsed Core) architecture',
      'Full-mesh WAN architecture',
      'Small Office/Home Office (SOHO) topology',
    ],
    correctIndices: [1],
    explanationTh:
      'Two-tier หรือ Collapsed Core Architecture เป็นการยุบรวม Core Layer และ Distribution Layer เข้าด้วยกันเพื่อลดต้นทุนและจุดเชื่อมต่อในองค์กรขนาดเล็กถึงกลาง โดยยังรักษาการเชื่อมต่อแบบ Redundant จาก Access Switches ขึ้นไป ตัวเลือก A แยก Core, Distribution, Access เป็น 3 ชั้นชัดเจน, ตัวเลือก C คือการต่อ WAN ระหว่างสาขาทุกแห่งเข้าหากันทั้งหมด และตัวเลือก D คือเครือข่ายขนาดเล็กที่รวมทุกหน้าที่ไว้ในอุปกรณ์ตัวเดียว',
    explanationEn:
      'A Two-tier (Collapsed Core) campus design merges the Core and Distribution layers into one layer while maintaining a dedicated Access layer for endpoints.',
    examTipTh:
      'เห็นคำว่า "combines Core and Distribution" = Collapsed Core (Two-tier) ทันที!',
  },
];
