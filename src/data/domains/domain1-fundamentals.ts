import type { StudyDomain } from '../../types';

export const DOMAIN_1_FUNDAMENTALS: StudyDomain = {
  id: 1,
  slug: 'network-fundamentals',
  titleEn: 'Network Fundamentals',
  titleTh: 'พื้นฐานระบบเครือข่าย',
  weightPercent: 20,
  estimatedMinutes: 75,
  descriptionTh:
    'ปูรากฐานระบบเครือข่ายตั้งแต่โมเดล OSI และ TCP/IP, บทบาทของ Router / Switch / Firewall / AP / WLC, สถาปัตยกรรม 2-Tier, 3-Tier และ Spine-Leaf, สาย Copper/Fiber, โปรโตคอล TCP/UDP ไปจนถึงการคำนวณ IPv4 Subnetting และ IPv6 Addressing',
  heroImage: 'images/network-hardware-cabling.png',
  diagramIds: ['osi-encapsulation'],
  sections: [
    {
      id: 'd1-s1',
      titleTh: 'โมเดล OSI 7 ชั้น vs TCP/IP และกระบวนการ Encapsulation',
      titleEn: 'OSI vs TCP/IP Model & Data Encapsulation',
      summaryTh:
        'โมเดล OSI (Open Systems Interconnection) แบ่งการทำงานของเครือข่ายออกเป็น 7 เลเยอร์เพื่อใช้เป็นมาตรฐานอ้างอิงและช่วยวิเคราะห์ปัญหา (Troubleshooting) ขณะที่ TCP/IP Model เป็นชุดโปรโตคอลที่ใช้งานจริงบนอินเทอร์เน็ต เมื่อข้อมูลถูกส่งจากเครื่องต้นทางลงมาตามแต่ละเลเยอร์จะเกิดการห่อหุ้มส่วนหัว (Encapsulation) จนกลายเป็นบิตส่งผ่านสายสัญญาณ และฝั่งรับจะแกะออกทีละชั้น (De-encapsulation)',
      keyPointsTh: [
        'ลำดับ OSI 7 เลเยอร์จากล่างขึ้นบน: Layer 1 Physical (Bits), Layer 2 Data Link (Frames / MAC), Layer 3 Network (Packets / IP), Layer 4 Transport (Segments / Port), Layer 5 Session, Layer 6 Presentation, Layer 7 Application (Data)',
        'จำ PDU (Protocol Data Unit) ให้แม่น: L4 = Segment (TCP) หรือ Datagram (UDP), L3 = Packet, L2 = Frame (มีทั้ง Header และ Trailer FCS), L1 = Bits',
        'เมื่อ Packet เดินทางผ่าน Router ในแต่ละ Hop ค่า Source IP และ Destination IP (L3) จะคงเดิมตลอดทาง (ยกเว้นผ่าน NAT) แต่ Source MAC และ Destination MAC (L2) จะถูกเขียนใหม่ทุกครั้งที่ข้าม Router',
        'Layer 2 Switch ตัดสินใจส่งต่อ Frame โดยดู Destination MAC Address จาก MAC Address Table (CAM Table) ขณะที่ Router ตัดสินใจส่งต่อ Packet โดยดู Destination IP Address จาก Routing Table',
      ],
      codeExample: {
        title: 'ตรวจสอบข้อมูล Layer 1-3 ของ Interface บน Cisco IOS',
        language: 'cisco-ios',
        snippet: `R1# show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.10.1    YES manual up                    up
GigabitEthernet0/1     10.0.12.1       YES manual up                    up
Serial0/0/0            unassigned      YES unset  administratively down down

R1# show arp
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  192.168.10.1            -   0050.56c0.0001  ARPA   GigabitEthernet0/0
Internet  192.168.10.25           4   000c.29a4.51b2  ARPA   GigabitEthernet0/0`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบ OSI Model กับ TCP/IP Model และ PDU ประจำเลเยอร์',
        headers: ['OSI Layer', 'TCP/IP Model (Updated)', 'PDU', 'อุปกรณ์ / โปรโตคอลหลัก'],
        rows: [
          ['7. Application', 'Application', 'Data', 'HTTP/HTTPS, DNS, SSH, DHCP, SNMP'],
          ['6. Presentation', 'Application', 'Data', 'TLS/SSL Encryption, JSON, JPEG, ASCII'],
          ['5. Session', 'Application', 'Data', 'Session setup/teardown, NetBIOS, RPC'],
          ['4. Transport', 'Transport', 'Segment / Datagram', 'TCP (Port, Sequence), UDP (Port)'],
          ['3. Network', 'Internet', 'Packet', 'Router, L3 Switch, IPv4, IPv6, ICMP, OSPF'],
          ['2. Data Link', 'Data Link', 'Frame', 'L2 Switch, Bridge, Ethernet 802.3, 802.1Q, ARP'],
          ['1. Physical', 'Physical', 'Bits', 'Hub, Repeater, RJ-45, UTP, Fiber Optic, NIC'],
        ],
      },
      examTraps: [
        {
          titleTh: 'กับดัก MAC Address vs IP Address เมื่อข้าม Router',
          misconceptionTh:
            'หลายคนเข้าใจว่าเมื่อ Packet ผ่าน Router ทั้ง Source IP และ Source MAC จะเปลี่ยนเป็นของ Router ทั้งคู่',
          realityTh:
            'Router เปลี่ยนเฉพาะ Layer 2 Header (Source MAC = ขาออกของ Router, Destination MAC = Next-Hop Router หรือปลายทางใน Subnet เดียวกัน) ส่วน Source IP และ Destination IP ยังคงเป็นของเครื่องต้นทางและปลายทางเดิมเสมอ (ถ้าไม่มี NAT)',
        },
      ],
    },
    {
      id: 'd1-s2',
      titleTh: 'อุปกรณ์เครือข่ายและสถาปัตยกรรม (2-Tier, 3-Tier, Spine-Leaf)',
      titleEn: 'Network Devices & Enterprise Topologies',
      summaryTh:
        'การออกแบบเครือข่ายระดับองค์กรต้องเลือกอุปกรณ์ให้ตรงกับบทบาท ตั้งแต่ Router, L2/L3 Switch, Next-Generation Firewall (NGFW), Intrusion Prevention System (IPS), Access Point (AP) และ Wireless LAN Controller (WLC) รวมถึงเลือก Topology ที่รองรับการขยายตัวและลด Latency ได้เหมาะสมกับงาน Campus หรือ Data Center',
      keyPointsTh: [
        'Router ทำหน้าที่แบ่ง Broadcast Domain และเชื่อมระหว่าง Subnet/WAN ด้วย Routing Table ส่วน L2 Switch แบ่ง Collision Domain (1 พอร์ต = 1 Collision Domain) แต่อยู่ใน Broadcast Domain เดียวกันหากอยู่ VLAN เดียวกัน',
        'NGFW (Next-Generation Firewall) ตรวจจับทราฟฟิกได้ลึกถึง Layer 7 Application Inspection, ผสาน IPS/IDS และกรอง URL ได้ ต่างจาก Stateful Firewall แบบเดิมที่ดูแค่ IP/Port และสถานะ TCP Session',
        '3-Tier Campus Architecture ประกอบด้วย Access Layer (เชื่อมต่อ Endpoint/PoE/Port Security), Distribution Layer (รวมทราฟฟิก, Policy/ACL, Default Gateway/FHRP) และ Core Layer (High-speed switching ไม่ทำ ACL ซับซ้อน)',
        '2-Tier (Collapsed Core) รวม Core และ Distribution ไว้ในชั้นเดียวกันเพื่อลดต้นทุนสำหรับองค์กรขนาดกลาง ส่วน Spine-Leaf (Clos Fabric) ใช้ใน Data Center โดย Leaf ทุกตัวเชื่อมตรงถึง Spine ทุกตัว ทำให้ East-West Traffic มี Latency คงที่เพียง 2 Hops (Leaf → Spine → Leaf)',
      ],
      comparisonTable: {
        titleTh: 'เปรียบเทียบสถาปัตยกรรมเครือข่ายหลักในข้อสอบ CCNA',
        headers: ['สถาปัตยกรรม', 'โครงสร้างชั้น', 'จุดเด่น', 'เหมาะสำหรับ'],
        rows: [
          ['3-Tier Campus', 'Access → Distribution → Core', 'รองรับการขยายขนาดใหญ่ แยก Fault Domain ชัดเจน', 'Campus ขนาดใหญ่หลายอาคาร'],
          ['2-Tier (Collapsed Core)', 'Access → Distribution/Core', 'ประหยัดงบประมาณและลดจำนวนอุปกรณ์ลง', 'องค์กรขนาดกลาง / สาขาขนาดใหญ่'],
          ['Spine-Leaf', 'Leaf (ToR) ↔ Spine (Full Mesh)', 'East-West Latency คงที่และต่ำมาก ใช้ ECMP ไม่พึ่ง STP', 'Modern Data Center / Cloud'],
          ['SOHO', 'All-in-One Router/Switch/AP', 'ติดตั้งง่าย ดูแลน้อย ต้นทุนต่ำ', 'สำนักงานขนาดเล็ก / โฮมออฟฟิศ'],
        ],
      },
      examTraps: [
        {
          titleTh: 'การเชื่อมต่อใน Spine-Leaf Topology',
          misconceptionTh:
            'คิดว่า Spine Switch เชื่อมต่อกันเองระหว่าง Spine-to-Spine และ Leaf เชื่อมกันเองเพื่อทำ Redundancy',
          realityTh:
            'ตามกฎมาตรฐาน Spine-Leaf: Leaf ห้ามเชื่อมตรงหา Leaf อื่น และ Spine ห้ามเชื่อมตรงหา Spine อื่น แต่ Leaf ทุกตัวจะต้องเชื่อมต่อกับ Spine ทุกตัว และ Server/Endpoint เชื่อมที่ Leaf เท่านั้น',
        },
      ],
    },
    {
      id: 'd1-s3',
      titleTh: 'สายสัญญาณ Copper/Fiber, PoE และการวิเคราะห์ Interface Errors',
      titleEn: 'Physical Media, Fiber Optics & Interface Troubleshooting',
      summaryTh:
        'ปัญหาในระบบเครือข่ายจำนวนมากเริ่มจาก Layer 1 ไม่ว่าจะเป็นการเลือกประเภทสายผิด ระยะทางเกินมาตรฐาน Duplex Mismatch หรือสัญญาณรบกวนทางแม่เหล็กไฟฟ้า (EMI) วิศวกรเครือข่ายจึงต้องแยกความแตกต่างระหว่าง Copper UTP, Single-Mode Fiber (SMF) และ Multi-Mode Fiber (MMF) รวมถึงอ่านค่าตัวนับ Error จากคำสั่ง show interfaces ได้อย่างแม่นยำ',
      keyPointsTh: [
        'สาย Copper UTP (Cat5e/Cat6/Cat6a) มีระยะสูงสุดมาตรฐาน 100 เมตร ใช้หัว RJ-45; ปัจจุบันอุปกรณ์ส่วนใหญ่มี Auto-MDIX ทำให้สลับขาสัญญาณให้อัตโนมัติ แต่ตามทฤษฎี อุปกรณ์ต่างกลุ่ม (Switch-Router, Switch-PC) ใช้ Straight-Through ส่วนอุปกรณ์กลุ่มเดียวกัน (Switch-Switch, Router-Router, Router-PC) ใช้ Crossover',
        'มาตรฐาน PoE (Power over Ethernet): 802.3af (PoE) จ่ายสูงสุด 15.4W, 802.3at (PoE+) จ่ายสูงสุด 30W, 802.3bt (4PPoE / UPOE) จ่าย 60W (Type 3) ถึง 100W (Type 4)',
        'Single-Mode Fiber (SMF) แกนขนาดเล็ก ~9 µm ใช้ Laser เดินสายได้ไกลหลายสิบกิโลเมตร ราคาหัวแสง SFP สูงกว่า (ปลอกมักสีเหลือง) ส่วน Multi-Mode Fiber (MMF) แกนขนาด 50 หรือ 62.5 µm ใช้ LED/VCSEL ระยะทางสั้นกว่า ~300–550 เมตร เหมาะกับภายในอาคาร/Data Center (ปลอกสีส้มหรือฟ้า Aqua)',
        'การอ่านค่า Interface Errors: Duplex Mismatch (ฝั่งหนึ่ง Full ฝั่งหนึ่ง Half) มักทำให้ฝั่ง Half เกิด Late Collisions และฝั่ง Full เกิด FCS/CRC Errors ส่วนสายชำรุดหรือสัญญาณรบกวนจะเห็น Input Errors และ CRC Errors เพิ่มขึ้นต่อเนื่อง',
      ],
      codeExample: {
        title: 'วิเคราะห์สถานะ Duplex, Speed และตัวนับ Error จาก show interfaces',
        language: 'cisco-ios',
        snippet: `SW1# show interfaces GigabitEthernet0/1
GigabitEthernet0/1 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 0050.56a1.1101 (bia 0050.56a1.1101)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
  Full-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  0 runts, 0 giants, 0 throttles
  482 input errors, 479 CRC, 0 frame, 0 overrun, 0 ignored
  0 output errors, 0 collisions, 2 interface resets
  0 babbles, 0 late collision, 0 deferred`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบ Single-Mode Fiber (SMF) กับ Multi-Mode Fiber (MMF)',
        headers: ['คุณสมบัติ', 'Single-Mode Fiber (SMF)', 'Multi-Mode Fiber (MMF)'],
        rows: [
          ['ขนาดแกนแก้ว (Core)', 'ขนาดเล็ก (~8–10 µm)', 'ขนาดใหญ่กว่า (50 µm หรือ 62.5 µm)'],
          ['แหล่งกำเนิดแสง', 'Laser (แสงเดินทางแนวเดียว)', 'LED / VCSEL (แสงสะท้อนหลายโหมด)'],
          ['ระยะทางสูงสุด', 'ไกลมาก (10 km – 100+ km)', 'ระยะใกล้–กลาง (~300 m – 550 m ที่ 1G/10G)'],
          ['ต้นทุนอุปกรณ์ Optics', 'สูงกว่า', 'ประหยัดกว่า'],
          ['สีปลอกหุ้มทั่วไป', 'สีเหลือง (OS1/OS2)', 'สีส้ม (OM1/OM2), ฟ้า Aqua (OM3/OM4)'],
        ],
      },
      examTraps: [
        {
          titleTh: 'สถานะ up/down vs administratively down/down',
          misconceptionTh:
            'เห็น Interface ขึ้น "down, line protocol is down" แล้วรีบสรุปว่าลืมพิมพ์ no shutdown',
          realityTh:
            'ถ้าพอร์ตถูกปิดด้วยคำสั่ง shutdown จะขึ้นว่า "administratively down, line protocol is down" แต่ถ้าขึ้น "down/down" แปลว่าพอร์ตเปิดอยู่แต่ไม่มีสัญญาณ Layer 1 (สายหลุด/ขาด หรือฝั่งตรงข้าม shutdown) ส่วน "up/down" คือ Layer 1 ผ่านแต่ Layer 2 ไม่ผ่าน (เช่น Keepalive/Encapsulation mismatch)',
        },
      ],
    },
    {
      id: 'd1-s4',
      titleTh: 'Layer 4 Transport: TCP vs UDP และ Well-Known Ports',
      titleEn: 'TCP vs UDP Characteristics & Well-Known Ports',
      summaryTh:
        'Layer 4 ทำหน้าที่ส่งข้อมูลแบบ End-to-End ระหว่าง Process ด้วยหมายเลข Port (0–65535) โดยแบ่งเป็น TCP ที่เน้นความน่าเชื่อถือสูง มีการตรวจสอบและส่งซ้ำหากข้อมูลสูญหาย และ UDP ที่เน้นความเร็ว Overhead ต่ำ เหมาะกับงาน Real-time อย่าง Voice/Video หรือการร้องขอสั้นๆ อย่าง DNS และ DHCP',
      keyPointsTh: [
        'TCP (Connection-Oriented) เริ่มการเชื่อมต่อด้วย 3-Way Handshake (SYN → SYN-ACK → ACK), จัดลำดับข้อมูลด้วย Sequence Number, ส่งซ้ำ (Retransmission) เมื่อหาย และควบคุมปริมาณการรับส่งด้วย Windowing (Flow Control)',
        'UDP (Connectionless) มี Header เพียง 8 Bytes (เทียบกับ TCP ขั้นต่ำ 20 Bytes) ไม่มี Handshake ไม่มี ACK และไม่มีการส่งซ้ำที่ Layer 4 แต่แอปพลิเคชันสามารถจัดการความถูกต้องเองได้ที่ Layer 7',
        'กลุ่ม Port ที่ต้องจำแม่น: Well-Known Ports (0–1023), Registered Ports (1024–49151), Dynamic/Ephemeral Ports (49152–65535)',
        'โปรโตคอล TCP ยอดนิยม: FTP (20/21), SSH (22), Telnet (23), SMTP (25), HTTP (80), HTTPS (443), BGP (179) — โปรโตคอล UDP ยอดนิยม: DHCP (67/68), TFTP (69), NTP (123), SNMP (161/162), Syslog (514) — ส่วน DNS (53) ใช้ทั้ง UDP (Query ปกติ) และ TCP (Zone Transfer / แพ็กเก็ตขนาดใหญ่)',
      ],
      comparisonTable: {
        titleTh: 'เปรียบเทียบคุณสมบัติหลักของ TCP และ UDP',
        headers: ['คุณสมบัติ', 'TCP (Protocol 6)', 'UDP (Protocol 17)'],
        rows: [
          ['รูปแบบการเชื่อมต่อ', 'Connection-oriented (3-Way Handshake)', 'Connectionless (ส่งทันทีไม่ต้องจับมือ)'],
          ['ขนาด Header ขั้นต่ำ', '20 Bytes', '8 Bytes'],
          ['การรับประกันข้อมูล', 'Reliable (ACK + Retransmission)', 'Best-Effort (ไม่ส่งซ้ำ)'],
          ['Flow Control / Sequencing', 'มี (Windowing, Sequence/Ack Number)', 'ไม่มี'],
          ['ตัวอย่างการใช้งาน', 'HTTPS, SSH, FTP, SMTP, BGP', 'VoIP (RTP), DNS Query, DHCP, TFTP, SNMP, NTP'],
        ],
      },
    },
    {
      id: 'd1-s5',
      titleTh: 'IPv4 Subnetting, Private Ranges และ IPv6 Addressing',
      titleEn: 'IPv4 Subnetting (VLSM) & IPv6 Address Types',
      summaryTh:
        'การคำนวณ IPv4 Subnetting อย่างแม่นยำเป็นทักษะหัวใจของ CCNA ทั้งเพื่อหา Network ID, Broadcast Address, ช่วง Usable Host และออกแบบ VLSM ไม่ให้สิ้นเปลือง IP ขณะเดียวกัน IPv6 ขนาด 128 บิต (เลขฐาน 16 แบ่ง 8 กลุ่มๆ ละ 4 หลัก) ก็เป็นมาตรฐานสมัยใหม่ที่ต้องเข้าใจกฎการย่อและประเภทของแอดเดรสทุกชนิด',
      keyPointsTh: [
        'ช่วง Private IPv4 (RFC 1918): Class A = 10.0.0.0/8, Class B = 172.16.0.0/12 (172.16.0.0 – 172.31.255.255), Class C = 192.168.0.0/16 ส่วน APIPA (Link-Local IPv4 เมื่อขอ DHCP ไม่ได้) คือ 169.254.0.0/16 และ Loopback คือ 127.0.0.0/8',
        'สูตรลัด IPv4 Subnetting: จำนวน Usable Hosts = 2^(32 - prefix) - 2 (ยกเว้น /31 สำหรับ Point-to-Point RFC 3021 และ /32 สำหรับ Host Route) และ Block Size = 256 - ค่า Octet ที่ไม่เป็น 0 หรือ 255 ของ Subnet Mask',
        'กฎการย่อ IPv6 มี 2 ข้อ: (1) ตัดเลข 0 นำหน้าในแต่ละกลุ่มได้ เช่น 00ab → ab, 0000 → 0 (2) ยุบกลุ่ม 0 ที่ติดกันด้วยเครื่องหมาย :: ได้เพียงครั้งเดียวต่อแอดเดรสเท่านั้นเพื่อไม่ให้กำกวม',
        'ประเภท IPv6 Address ที่ออกสอบประจำ: Global Unicast (2000::/3), Unique Local (FC00::/7 โดยใช้งานจริง FD00::/8), Link-Local (FE80::/10 ใช้สื่อสารภายในลิงก์เดียว ไม่ถูก Route ข้าม Router), Multicast (FF00::/8 เช่น FF02::1 All Nodes, FF02::2 All Routers), Loopback (::1/128), Unspecified (::/128) และ Anycast (ใช้ IP เดียวกันบนหลายโหนด ส่งหาเครื่องที่ใกล้ที่สุดตาม Routing Metric)',
      ],
      codeExample: {
        title: 'การตั้งค่า IPv6 Global Unicast และ Modified EUI-64 บน Cisco IOS',
        language: 'cisco-ios',
        snippet: `R1(config)# ipv6 unicast-routing
R1(config)# interface GigabitEthernet0/0
R1(config-if)# ipv6 address 2001:db8:acad:1::/64 eui-64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown

! ตัวอย่าง EUI-64 จาก MAC Address: 001a.2b3c.4d5e
! 1) แบ่งครึ่งแล้วแทรก FFFE -> 001a:2bff:fe3c:4d5e
! 2) กลับบิตที่ 7 (U/L bit) ของไบต์แรก: 00 (0000 0000) -> 02 (0000 0010)
! ผลลัพธ์ Interface ID -> 021a:2bff:fe3c:4d5e`,
      },
      examTraps: [
        {
          titleTh: 'กับดักช่วง Private IPv4 Class B และการใช้ :: ซ้ำใน IPv6',
          misconceptionTh:
            'เข้าใจว่า 172.32.1.1 เป็น Private IP หรือย่อ IPv6 2001:0db8:0000:0000:0001:0000:0000:0005 เป็น 2001:db8::1::5',
          realityTh:
            '172.16.0.0/12 สิ้นสุดที่ 172.31.255.255 ดังนั้น 172.32.x.x เป็น Public IP! และใน IPv6 ห้ามใช้ :: มากกว่า 1 ครั้ง รูปย่อที่ถูกต้องคือ 2001:db8::1:0:0:5 หรือ 2001:db8:0:0:1::5',
        },
      ],
    },
  ],
  cheatSheet: [
    {
      command: 'show ip interface brief',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'สรุปสถานะ Layer 1 (Status), Layer 2 (Protocol) และ IPv4 ของทุก Interface แบบกระชับ',
      example: 'R1# show ip interface brief',
    },
    {
      command: 'show ipv6 interface brief',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบสถานะ Interface พร้อม Link-Local (FE80::) และ Global Unicast IPv6 ของทุกพอร์ต',
      example: 'R1# show ipv6 interface brief',
    },
    {
      command: 'show interfaces <type> <num>',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูรายละเอียด Speed, Duplex, MTU, Bandwidth, MAC Address และตัวนับ Error (CRC, Runts, Collisions)',
      example: 'SW1# show interfaces GigabitEthernet0/1',
    },
    {
      command: 'show mac address-table',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'แสดงตาราง MAC Address (CAM Table) บน Switch เพื่อตรวจสอบว่า MAC ปลายทางเรียนมาจากพอร์ตใดและ VLAN ใด',
      example: 'SW1# show mac address-table dynamic',
    },
    {
      command: 'show arp',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบตารางจับคู่ IPv4 Address กับ Layer 2 MAC Address ที่อุปกรณ์เรียนรู้ไว้',
      example: 'R1# show arp',
    },
    {
      command: 'ipv6 unicast-routing',
      mode: 'Global Config (config)#',
      descriptionTh: 'เปิดใช้งานความสามารถในการ Route แพ็กเก็ต IPv6 บน Cisco Router (จำเป็นก่อนเปิด Routing/RA)',
      example: 'R1(config)# ipv6 unicast-routing',
    },
    {
      command: 'speed {10 | 100 | 1000 | auto} / duplex {half | full | auto}',
      mode: 'Interface Config (config-if)#',
      descriptionTh: 'กำหนดความเร็วและโหมด Duplex ด้วยตนเองหรือปล่อย Auto-negotiation เพื่อแก้ปัญหา Duplex Mismatch',
      example: 'SW1(config-if)# duplex full',
    },
    {
      command: 'copy running-config startup-config',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'บันทึกค่าการตั้งค่าปัจจุบันใน RAM ลง NVRAM เพื่อให้คงอยู่หลังรีสตาร์ทอุปกรณ์ (หรือใช้คำสั่งย่อ wr)',
      example: 'R1# copy running-config startup-config',
    },
  ],
  miniQuiz: [
    {
      id: 'd1-q1',
      questionEn:
        'A network engineer observes rapidly increasing CRC errors and input errors on a GigabitEthernet link, while the remote switch port set to half-duplex reports late collisions. What is the most likely cause?',
      questionTh:
        'วิศวกรเครือข่ายพบค่า CRC Errors และ Input Errors เพิ่มขึ้นอย่างรวดเร็วบนลิงก์ GigabitEthernet ขณะที่พอร์ตฝั่งตรงข้ามซึ่งตั้งค่าเป็น Half-Duplex รายงานค่า Late Collisions สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?',
      options: [
        'A VLAN mismatch on the access link',
        'A duplex mismatch between the two connected interfaces',
        'An MTU mismatch causing fragmentation',
        'An expired ARP entry on the local switch',
      ],
      correctIndex: 1,
      explanationTh:
        'Duplex Mismatch (ฝั่งหนึ่ง Full-Duplex อีกฝั่ง Half-Duplex) เป็นสาเหตุคลาสสิกที่ทำให้ฝั่ง Half-Duplex เกิด Late Collisions (เพราะส่งพร้อมกันขณะที่ฝั่ง Full ไม่รอ CSMA/CD) และฝั่ง Full-Duplex รับ Frame ที่ขาดวิ่นจึงนับเป็น CRC/FCS Errors และ Input Errors',
    },
    {
      id: 'd1-q2',
      questionEn:
        'Which IPv4 subnet mask provides the most efficient allocation for a point-to-point WAN link requiring exactly 2 usable host IP addresses while conserving address space?',
      questionTh:
        'Subnet Mask แบบ IPv4 ใดที่จัดสรร IP สำหรับลิงก์ WAN แบบ Point-to-Point ซึ่งต้องการ Usable Host จำนวน 2 แอดเดรสได้อย่างประหยัดพื้นที่มากที่สุดตามมาตรฐานหลักสูตร CCNA?',
      options: ['255.255.255.240 (/28)', '255.255.255.248 (/29)', '255.255.255.252 (/30)', '255.255.255.255 (/32)'],
      correctIndex: 2,
      explanationTh:
        '/30 (255.255.255.252) เหลือบิตสำหรับ Host 2 บิต คำนวณได้ 2^2 - 2 = 2 Usable Hosts พอดี (มี 4 IP รวม Network และ Broadcast) ส่วน /29 ได้ 6 Hosts, /28 ได้ 14 Hosts และ /32 เป็น Host Route เดี่ยวสำหรับ Loopback หรือระบุปลายทางเครื่องเดียว',
    },
    {
      id: 'd1-q3',
      questionEn:
        'Which IPv6 address type is automatically assigned to every IPv6-enabled interface and is strictly non-routable beyond the local network segment?',
      questionTh:
        'IPv6 Address ประเภทใดที่จะถูกสร้างขึ้นโดยอัตโนมัติบนทุก Interface ที่เปิดใช้งาน IPv6 และไม่สามารถถูก Route ออกนอก Network Segment ปัจจุบันได้?',
      options: [
        'Global Unicast (2000::/3)',
        'Unique Local (FC00::/7)',
        'Link-Local (FE80::/10)',
        'Anycast Address',
      ],
      correctIndex: 2,
      explanationTh:
        'Link-Local Address (FE80::/10) ถูกสร้างอัตโนมัติบนทุก IPv6 Interface เพื่อใช้ติดต่อภายในลิงก์เดียวกัน (เช่น NDP, SLAAC, และ Next-Hop ของ Routing Protocol) และ Router จะไม่ Forward แพ็กเก็ตที่มีปลายทางเป็น FE80::/10 ข้าม Subnet',
    },
    {
      id: 'd1-q4',
      questionEn:
        'In a modern Data Center Spine-Leaf topology, how are switch interconnections structured to guarantee predictable low-latency East-West traffic?',
      questionTh:
        'ในสถาปัตยกรรม Data Center แบบ Spine-Leaf การเชื่อมต่อระหว่างสวิตช์ถูกออกแบบอย่างไรเพื่อรับประกันค่า Latency ของทราฟฟิกแบบ East-West ให้ต่ำและคงที่?',
      options: [
        'Each Leaf switch connects to every Spine switch, with no Leaf-to-Leaf or Spine-to-Spine links',
        'Spine switches connect in a full mesh to each other and only two Leaf switches connect to Spine',
        'Access switches connect in a daisy chain to the Collapsed Core',
        'Leaf switches connect directly to each other using Spanning Tree Protocol',
      ],
      correctIndex: 0,
      explanationTh:
        'หลักการของ Spine-Leaf คือ Leaf Switch ทุกตัวเชื่อมตรงไปยัง Spine Switch ทุกตัว และห้ามต่อ Spine-to-Spine หรือ Leaf-to-Leaf ทำให้ทราฟฟิกระหว่าง Server ที่ต่าง Leaf วิ่งแค่ 2 Hops เสมอ (Leaf → Spine → Leaf)',
    },
    {
      id: 'd1-q5',
      questionEn:
        'Which shortened IPv6 representation is valid for the address 2001:0db8:0000:0000:0042:0000:0000:0001?',
      questionTh:
        'การย่อ IPv6 Address จาก 2001:0db8:0000:0000:0042:0000:0000:0001 ข้อใดถูกต้องตามมาตรฐาน RFC 5952?',
      options: [
        '2001:db8::42::1',
        '2001:db8::42:0:0:1',
        '2001:db8:0:0:42:0:0:0001',
        '2001:0db8::0042::1',
      ],
      correctIndex: 1,
      explanationTh:
        'เครื่องหมาย :: ใช้ได้เพียงครั้งเดียวต่อ 1 IPv6 Address (ตัวเลือก A และ D ผิดเพราะใช้ :: สองครั้ง) และตามมาตรฐาน RFC 5952 หากมีกลุ่มศูนย์ยาวเท่ากัน 2 ช่วง ให้ย่อช่วงแรก (ซ้ายสุด) เป็น :: พร้อมตัดศูนย์นำหน้าทุกกลุ่มออก จึงได้ 2001:db8::42:0:0:1',
    },
  ],
};
