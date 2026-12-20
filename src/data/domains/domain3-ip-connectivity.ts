import type { StudyDomain } from '../../types';

export const DOMAIN_3_IP_CONNECTIVITY: StudyDomain = {
  id: 3,
  slug: 'ip-connectivity',
  titleEn: 'IP Connectivity',
  titleTh: 'การเชื่อมต่อและเส้นทาง IP Routing',
  weightPercent: 25,
  estimatedMinutes: 95,
  descriptionTh:
    'โดเมนที่มีน้ำหนักคะแนนสูงสุดในข้อสอบ CCNA (25%) ครอบคลุมกลไกการเลือกเส้นทางใน Routing Table (Longest Prefix Match, Administrative Distance, Metric), IPv4/IPv6 Static Routing และ Floating Static, Single-Area OSPFv2 ตั้งแต่การสร้าง Neighbor จนถึงการคำนวณ Cost และ First Hop Redundancy Protocols (HSRP/VRRP/GLBP)',
  heroImage: 'images/campus-architecture.png',
  diagramIds: ['ospf-neighbor'],
  sections: [
    {
      id: 'd3-s1',
      titleTh: 'โครงสร้าง Routing Table, Longest Prefix Match และ Administrative Distance',
      titleEn: 'Routing Table Anatomy, Longest Prefix Match & Administrative Distance',
      summaryTh:
        'Router ใช้ Routing Table (RIB) เพื่อตัดสินใจส่งต่อ Packet ไปยังปลายทาง โดยต้องแยกให้ออกระหว่าง 2 ขั้นตอนสำคัญ: ขั้นตอนสร้างตาราง (ใช้ Administrative Distance เลือกว่าจะเชื่อ Routing Source ใดเมื่อได้ Prefix เดียวกัน) และขั้นตอนส่งต่อ Packet จริง (ใช้ Longest Prefix Match เสมอเป็นอันดับแรก)',
      keyPointsTh: [
        'กฎเหล็กอันดับ 1 ตอน Forward Packet คือ Longest Prefix Match (LPM): เส้นทางที่มีความยาว Prefix (Subnet Mask) เจาะจงมากที่สุดจะชนะเสมอ แม้จะมี Administrative Distance สูงกว่าก็ตาม เช่น /26 (RIP, AD 120) ชนะ /24 (Static, AD 1)',
        'Administrative Distance (AD) ใช้ตัดสินเมื่อหลาย Routing Protocol แจ้งเส้นทางไปยัง Prefix และ Mask เดียวกันเป๊ะ (ค่ายิ่งต่ำยิ่งน่าเชื่อถือ): Connected=0, Static=1, eBGP=20, Internal EIGRP=90, OSPF=110, IS-IS=115, RIP=120, iBGP=200, Unreachable=255',
        'Metric ใช้เปรียบเทียบหลายเส้นทางที่มาจาก Routing Protocol ชนิดเดียวกันเท่านั้น เช่น OSPF ใช้ Cost, RIP ใช้ Hop Count, EIGRP ใช้ Composite Bandwidth/Delay หากได้ Metric เท่ากันจะทำ Equal-Cost Multi-Path (ECMP) Load Balancing',
        'รหัสในคำสั่ง show ip route: C = Connected (เครือข่ายที่ต่อตรง), L = Local (/32 IP ของ Interface Router เอง), S = Static, S* = Static Default Route, O = OSPF, D = EIGRP, B = BGP, R = RIP',
      ],
      codeExample: {
        title: 'อ่านองค์ประกอบ [AD/Metric] และ Longest Prefix Match จาก show ip route',
        language: 'cisco-ios',
        snippet: `R1# show ip route
Codes: L - local, C - connected, S - static, R - RIP, O - OSPF, D - EIGRP
Gateway of last resort is 203.0.113.2 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.2
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.1.1.0/24 is directly connected, GigabitEthernet0/0
L        10.1.1.1/32 is directly connected, GigabitEthernet0/0
O        10.2.0.0/16 [110/2] via 10.1.1.2, 01:12:44, GigabitEthernet0/0
D        10.2.10.0/24 [90/3072] via 10.1.1.3, 00:45:10, GigabitEthernet0/0
R        10.2.10.128/25 [120/2] via 10.1.1.4, 00:10:05, GigabitEthernet0/0

! หากมี Packet ส่งไป 10.2.10.200 -> เลือกเส้นทาง RIP (10.2.10.128/25) เพราะ /25 ยาวที่สุด!`,
      },
      comparisonTable: {
        titleTh: 'ตารางค่า Administrative Distance (AD) มาตรฐานของ Cisco ที่ต้องจำขึ้นใจ',
        headers: ['แหล่งที่มาของเส้นทาง (Route Source)', 'Default AD', 'หมายเหตุ'],
        rows: [
          ['Connected Interface', '0', 'น่าเชื่อถือสูงสุด ต่อตรงกับพอร์ต Router'],
          ['Static Route', '1', 'กำหนดเองโดยผู้ดูแล (สามารถตั้ง AD สูงขึ้นเพื่อทำ Floating Static ได้)'],
          ['eBGP (External BGP)', '20', 'Routing ระหว่าง Autonomous System'],
          ['Internal EIGRP', '90', 'Cisco Advanced Distance-Vector IGP'],
          ['OSPF (OSPFv2 / OSPFv3)', '110', 'Link-State IGP มาตรฐานเปิด'],
          ['IS-IS', '115', 'Link-State IGP นิยมในเครือข่าย ISP'],
          ['RIP', '120', 'Distance-Vector รุ่นเก่า ใช้ Hop Count (สูงสุด 15)'],
          ['iBGP (Internal BGP)', '200', 'BGP ภายใน AS เดียวกัน'],
        ],
      },
      examTraps: [
        {
          titleTh: 'กับดัก AD ต่ำกว่า แต่ Prefix สั้นกว่า',
          misconceptionTh:
            'เห็น Static Route (AD 1) ไป 192.168.10.0/24 กับ OSPF Route (AD 110) ไป 192.168.10.64/26 แล้วเลือก Static Route สำหรับปลายทาง 192.168.10.70 เพราะ AD 1 ต่ำกว่า 110',
          realityTh:
            'ผิด! AD ไม่เคยถูกใช้เทียบระหว่าง Prefix ที่ต่างความยาวกัน Router จะเลือก Longest Prefix Match ก่อนเสมอ ดังนั้น /26 (OSPF) จะชนะ /24 (Static) สำหรับปลายทาง 192.168.10.70',
        },
      ],
    },
    {
      id: 'd3-s2',
      titleTh: 'IPv4/IPv6 Static Routing, Default Route และ Floating Static Route',
      titleEn: 'IPv4/IPv6 Static, Default & Floating Static Routes',
      summaryTh:
        'Static Route ให้ความควบคุมสูงสุด ไม่เปลือง CPU/Bandwidth และปลอดภัยจาก Route Injection เหมาะสำหรับ Stub Network, Default Route ออกสู่อินเทอร์เน็ต และการทำเส้นทางสำรองอัตโนมัติด้วย Floating Static Route',
      keyPointsTh: [
        'รูปแบบ IPv4 Static Route: ip route <network> <mask> {<next-hop-ip> | <exit-interface>} [distance] และ IPv6 Static Route: ipv6 route <prefix/len> {<next-hop-ipv6> | <exit-interface>} [distance]',
        'ข้อควรระวัง IPv6 Link-Local Next-Hop: หากระบุ Next-Hop เป็น Link-Local (เช่น fe80::2) จำเป็นต้องระบุ Exit Interface คู่ไปด้วยเสมอ เช่น ipv6 route 2001:db8:2::/64 GigabitEthernet0/1 fe80::2 เพราะ Link-Local ซ้ำกันได้ในหลายพอร์ต',
        'Default Route (Gateway of Last Resort): IPv4 ใช้ 0.0.0.0 0.0.0.0 และ IPv6 ใช้ ::/0 จะถูกเลือกเมื่อไม่มีเส้นทางอื่นที่เจาะจงกว่าตรงกับปลายทาง',
        'Floating Static Route คือ Static Route ที่จงใจตั้งค่า Administrative Distance ให้สูงกว่าโปรโตคอลหลัก (เช่น ตั้ง AD 125 หรือ 130 เมื่อหลักใช้ OSPF AD 110) เส้นทางนี้จะซ่อนอยู่ไม่ปรากฏใน show ip route จนกว่าเส้นทาง OSPF หลักจะล่มลงจึงจะโผล่ขึ้นมาทำงานแทนอัตโนมัติ',
      ],
      codeExample: {
        title: 'ตั้งค่า Default Route, Host Route และ Floating Static Route (IPv4 & IPv6)',
        language: 'cisco-ios',
        snippet: `! IPv4 Default Route ออก ISP หลัก
R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.2

! IPv4 Floating Static Route สำรองสำหรับเส้นทาง OSPF (AD 110 -> ตั้งสำรองเป็น 130)
R1(config)# ip route 10.20.0.0 255.255.0.0 198.51.100.2 130

! IPv4 Host Route (/32) ไปยังเครื่อง Server เฉพาะเจาะจง
R1(config)# ip route 172.16.50.10 255.255.255.255 10.0.12.2

! IPv6 Default Route และ Static Route ผ่าน Link-Local (ต้องระบุ Exit Interface ด้วย)
R1(config)# ipv6 unicast-routing
R1(config)# ipv6 route ::/0 2001:db8:ffff::2
R1(config)# ipv6 route 2001:db8:20::/64 GigabitEthernet0/1 fe80::2`,
      },
    },
    {
      id: 'd3-s3',
      titleTh: 'Single-Area OSPFv2: สถาปัตยกรรม, Router ID และ Neighbor States',
      titleEn: 'Single-Area OSPFv2: Router ID & Neighbor Adjacency',
      summaryTh:
        'OSPFv2 (Open Shortest Path First version 2, RFC 2328) เป็น Link-State IGP มาตรฐานเปิดที่ใช้ SPF (Dijkstra) Algorithm สร้างแผนที่เครือข่าย (LSDB) ให้เหมือนกันทุกตัวใน Area 0 (Backbone Area) ทำให้คำนวณเส้นทางได้ปลอดลูปและฟื้นตัวเร็ว',
      keyPointsTh: [
        'ลำดับการเลือก OSPF Router ID (32-bit รูปแบบ IPv4): (1) ค่าที่ตั้งเองด้วยคำสั่ง router-id <a.b.c.d> → (2) IP สูงสุดของ Loopback Interface ที่สถานะ Up → (3) IP สูงสุดของ Physical Interface ที่สถานะ Up/Up; หากเปลี่ยนทีหลังต้องรีสตาร์ทโปรเซสด้วย clear ip ospf process',
        '7 สถานะของ OSPF Neighbor: Down → Init (ได้รับ Hello ที่มีชื่อเราหรือไม่) → 2-Way (เห็น RID ตัวเองใน Hello ของเพื่อน, เลือก DR/BDR ขั้นนี้) → ExStart (เลือก Master/Slave จาก RID สูงสุด) → Exchange (แลก DBD สรุป LSDB) → Loading (ขอ/ส่ง LSR-LSU-LSAck) → Full (LSDB ตรงกันสมบูรณ์)',
        'เงื่อนไขบังคับเพื่อให้สร้าง Neighbor Adjacency สำเร็จ: (1) Area ID ตรงกัน (2) Hello และ Dead Timer ตรงกัน (ค่าเริ่มต้น Broadcast = 10s/40s) (3) Subnet และ Mask ตรงกัน (4) Authentication ตรงกัน (5) Router ID ห้ามซ้ำกัน (6) MTU ตรงกัน (มิฉะนั้นค้างที่ ExStart/Exchange)',
        'เปิดใช้งาน OSPF บน Interface ได้ 2 วิธี: คำสั่ง network <ip> <wildcard> area 0 ใต้ router ospf <pid> (Process ID มีผลเฉพาะ Local ไม่ต้องตรงกันระหว่าง Router) หรือเปิดตรงบนพอร์ตด้วย ip ospf <pid> area 0',
      ],
      codeExample: {
        title: 'ตั้งค่า Single-Area OSPFv2 ทั้งแบบ network และ interface-level',
        language: 'cisco-ios',
        snippet: `R1(config)# router ospf 10
R1(config-router)# router-id 1.1.1.1
R1(config-router)# network 10.0.12.0 0.0.0.3 area 0
R1(config-router)# passive-interface GigabitEthernet0/0
R1(config-router)# default-information originate
R1(config-router)# auto-cost reference-bandwidth 10000

! วิธีที่ 2: เปิด OSPF โดยตรงที่ Interface (แม่นยำและนิยมในปัจจุบัน)
R1(config)# interface GigabitEthernet0/1
R1(config-if)# ip ospf 10 area 0
R1(config-if)# ip ospf network point-to-point`,
      },
      examTraps: [
        {
          titleTh: 'เข้าใจผิดว่า OSPF Process ID ต้องตรงกันระหว่าง Neighbor',
          misconceptionTh:
            'เห็น R1 ใช้ router ospf 1 และ R2 ใช้ router ospf 100 แล้วตอบว่าทั้งสองเครื่องไม่สามารถเป็น OSPF Neighbor กันได้',
          realityTh:
            'OSPF Process ID มีความหมายเฉพาะภายในเครื่อง Router นั้นๆ (Locally Significant) ไม่จำเป็นต้องตรงกัน! สิ่งที่ต้องตรงกันคือ Area ID, Subnet/Mask, Hello/Dead Timers และ Authentication',
        },
      ],
    },
    {
      id: 'd3-s4',
      titleTh: 'OSPFv2 Operations: DR/BDR, การคำนวณ Cost และ Passive Interface',
      titleEn: 'OSPFv2 DR/BDR Election, Cost Metric & Passive Interface',
      summaryTh:
        'บนเครือข่ายแบบ Broadcast Multi-Access (เช่น Ethernet Switch ที่มี Router หลายตัว) OSPF จะเลือก DR และ BDR เพื่อลดจำนวน Full Adjacency และลดการส่ง LSA ซ้ำซ้อน พร้อมใช้ Bandwidth ในการคำนวณค่า Cost ของเส้นทาง',
      keyPointsTh: [
        'การเลือก DR (Designated Router) และ BDR (Backup DR): พิจารณา Interface Priority สูงที่สุดก่อน (ค่าเริ่มต้น = 1, ตั้งเป็น 0 = ไม่ลงสมัครเป็น DR/BDR เด็ดขาด) หากเท่ากันเลือก Router ID สูงที่สุด; การเลือกเป็นแบบ Non-Preemptive (หากมี Router ใหม่ Priority สูงกว่าเข้ามาทีหลังจะไม่แย่งตำแหน่งจนกว่า DR/BDR เดิมจะล่ม)',
        'บน Broadcast Segment: DROTHER ทุกตัวจะสร้างสถานะ FULL กับ DR และ BDR เท่านั้น แต่ระหว่าง DROTHER ด้วยกันเองจะคงอยู่ที่สถานะ 2-WAY (ถือเป็นเรื่องปกติ ไม่ใช่ Error!)',
        'Multicast Address ของ OSPF: 224.0.0.5 (AllSPFRouters) และ 224.0.0.6 (AllDRouters ใช้เมื่อ DROTHER ส่งอัปเดตหา DR/BDR); ส่วนบนลิงก์ที่ตั้งเป็น ip ospf network point-to-point จะไม่มีการเลือก DR/BDR ทำให้ Converge เร็วขึ้น',
        'สูตรคำนวณ OSPF Cost = Reference Bandwidth (ค่าเริ่มต้น 100 Mbps = 10^8 bps) / Interface Bandwidth; ปัญหาคือ 100 Mbps, 1 Gbps และ 10 Gbps จะได้ Cost = 1 เท่ากันหมด จึงควรปรับ auto-cost reference-bandwidth 10000 (หรือ 100000) ให้เท่ากันทุก Router ใน Area',
        'passive-interface หยุดการส่ง OSPF Hello ออกพอร์ตที่หันหา LAN ผู้ใช้ (เพิ่มความปลอดภัยและประหยัด Bandwidth) แต่ยังคงประกาศ Subnet ของพอร์ตนั้นเข้าสู่ OSPF ตามปกติ',
      ],
      comparisonTable: {
        titleTh: 'ค่า OSPF Cost เมื่อใช้ Reference Bandwidth เริ่มต้น (100 Mbps) vs ปรับเป็น 10 Gbps',
        headers: ['Interface Bandwidth', 'Cost (Ref = 100 Mbps เดิม)', 'Cost (Ref = 10,000 Mbps)'],
        rows: [
          ['10 Gbps (TenGig)', '1 (แยกจาก FastEthernet ไม่ได้)', '1'],
          ['1 Gbps (GigabitEthernet)', '1 (แยกจาก FastEthernet ไม่ได้)', '10'],
          ['100 Mbps (FastEthernet)', '1', '100'],
          ['10 Mbps (Ethernet)', '10', '1000'],
          ['1.544 Mbps (T1 Serial)', '64', '6476'],
        ],
      },
    },
    {
      id: 'd3-s5',
      titleTh: 'First Hop Redundancy Protocols (FHRP): HSRP, VRRP และ GLBP',
      titleEn: 'First Hop Redundancy Protocols (HSRP, VRRP, GLBP)',
      summaryTh:
        'เครื่องลูกข่าย (Endpoint) สามารถกำหนด Default Gateway ได้เพียง IP เดียว หาก Router ตัวนั้นล่มลงทั้ง Subnet จะออกเน็ตไม่ได้ทันที FHRP แก้ปัญหานี้ด้วยการให้ Router หลายตัวแชร์ Virtual IP และ Virtual MAC ร่วมกันเพื่อให้สลับการทำงานได้โดยที่ผู้ใช้ไม่รู้ตัว',
      keyPointsTh: [
        'HSRP (Hot Standby Router Protocol) เป็นมาตรฐานของ Cisco ทำงานแบบ Active / Standby โดย Active Router ส่งต่อทราฟฟิกทั้งหมด; Priority เริ่มต้น 100 (สูงสุดชนะ, Tie-breaker คือ IP Interface สูงสุด) และปิด Preemption เป็นค่าเริ่มต้น (ต้องพิมพ์ standby <grp> preempt หากต้องการให้ตัวหลักยึดคืนเมื่อกลับมา)',
        'HSRP Virtual MAC: เวอร์ชัน 1 ใช้ 0000.0c07.acXX และเวอร์ชัน 2 ใช้ 0000.0c9f.fXXX (XX/XXX คือหมายเลขกลุ่มในฐาน 16)',
        'VRRP (Virtual Router Redundancy Protocol) เป็นมาตรฐานเปิด IETF ทำงานแบบ Master / Backup (Virtual MAC 0000.5e00.01XX) และเปิด Preemption เป็นค่าเริ่มต้น',
        'GLBP (Gateway Load Balancing Protocol) เป็นมาตรฐานของ Cisco ที่ทำ Load Balancing ได้จริงในกลุ่มเดียว โดยมี 1 AVG (Active Virtual Gateway) แจก Virtual MAC ต่างกันให้สูงสุด 4 AVF (Active Virtual Forwarder) เมื่อลูกข่ายส่ง ARP Request',
      ],
      comparisonTable: {
        titleTh: 'เปรียบเทียบ HSRP, VRRP และ GLBP',
        headers: ['คุณสมบัติ', 'HSRP', 'VRRP', 'GLBP'],
        rows: [
          ['มาตรฐาน', 'Cisco Proprietary', 'IETF Open Standard', 'Cisco Proprietary'],
          ['บทบาท Router', 'Active / Standby', 'Master / Backup', '1 AVG + สูงสุด 4 AVFs'],
          ['Load Balancing ใน 1 Group', 'ไม่ (ต้องแยกกลุ่มต่อ VLAN)', 'ไม่ (ต้องแยกกลุ่มต่อ VLAN)', 'ได้ (แจกหลาย Virtual MAC)'],
          ['Preemption เริ่มต้น', 'ปิด (Disabled)', 'เปิด (Enabled)', 'ปิดสำหรับ AVG (เปิดสำหรับ AVF)'],
          ['Virtual MAC Address', '0000.0c07.acXX (v1) / 0000.0c9f.fXXX (v2)', '0000.5e00.01XX', '0007.b400.XXYY'],
        ],
      },
    },
  ],
  cheatSheet: [
    {
      command: 'show ip route [ospf | static | connected]',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบตารางเส้นทาง IPv4 ทั้งหมด หรือกรองดูเฉพาะเส้นทางตามแหล่งที่มา',
      example: 'R1# show ip route ospf',
    },
    {
      command: 'show ipv6 route',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'แสดงตารางเส้นทาง IPv6 และ Gateway of Last Resort (::/0)',
      example: 'R1# show ipv6 route',
    },
    {
      command: 'ip route <net> <mask> <next-hop> [ad]',
      mode: 'Global Config (config)#',
      descriptionTh: 'สร้าง IPv4 Static Route หรือเพิ่มค่า AD ท้ายคำสั่งเพื่อทำ Floating Static Route',
      example: 'R1(config)# ip route 10.20.0.0 255.255.0.0 10.0.12.2 130',
    },
    {
      command: 'ipv6 route <prefix/len> [exit-int] <next-hop> [ad]',
      mode: 'Global Config (config)#',
      descriptionTh: 'สร้าง IPv6 Static Route (หากใช้ Link-Local Next-Hop ต้องระบุ exit-int ด้วยเสมอ)',
      example: 'R1(config)# ipv6 route ::/0 GigabitEthernet0/1 fe80::2',
    },
    {
      command: 'show ip ospf neighbor',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบเพื่อนบ้าน OSPF, สถานะ Adjacency (FULL/2WAY), บทบาท DR/BDR/DROTHER และ Dead Time',
      example: 'R1# show ip ospf neighbor',
    },
    {
      command: 'show ip ospf interface brief',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'สรุปพอร์ตที่รัน OSPF, Area, ค่า Cost, สถานะ DR/BDR และจำนวน Neighbor',
      example: 'R1# show ip ospf interface brief',
    },
    {
      command: 'show ip protocols',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูรายละเอียด Dynamic Routing Protocol ที่ทำงานอยู่, Router ID, Passive Interfaces และค่า AD',
      example: 'R1# show ip protocols',
    },
    {
      command: 'ip ospf priority <0-255> / ip ospf cost <1-65535>',
      mode: 'Interface Config (config-if)#',
      descriptionTh: 'ปรับ Priority สำหรับเลือก DR/BDR (0 = ไม่เป็น DR/BDR) หรือกำหนดค่า Cost ของลิงก์โดยตรง',
      example: 'R1(config-if)# ip ospf priority 200',
    },
    {
      command: 'default-information originate [always]',
      mode: 'Router OSPF (config-router)#',
      descriptionTh: 'กระจาย Default Route (0.0.0.0/0) เข้าสู่ OSPF Domain ให้ Router อื่นๆ เรียนรู้แบบ O*E2',
      example: 'R1(config-router)# default-information originate',
    },
    {
      command: 'show standby brief',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบสถานะ HSRP Group, Priority, Preempt, Active/Standby และ Virtual IP',
      example: 'R1# show standby brief',
    },
  ],
  miniQuiz: [
    {
      id: 'd3-q1',
      questionEn:
        'A router has the following four entries in its routing table. Which route will be chosen to forward a packet destined for 10.10.20.35?\n1) S 10.10.0.0/16 [1/0] via 192.168.1.1\n2) D 10.10.20.0/24 [90/2816] via 192.168.1.2\n3) O 10.10.20.32/27 [110/2] via 192.168.1.3\n4) R 10.10.20.0/26 [120/1] via 192.168.1.4',
      questionTh:
        'Router มีเส้นทางใน Routing Table 4 รายการดังโจทย์ เส้นทางใดจะถูกเลือกเพื่อส่งต่อ Packet ไปยังปลายทาง 10.10.20.35?',
      options: [
        '10.10.0.0/16 via 192.168.1.1 (Static)',
        '10.10.20.0/24 via 192.168.1.2 (EIGRP)',
        '10.10.20.32/27 via 192.168.1.3 (OSPF)',
        '10.10.20.0/26 via 192.168.1.4 (RIP)',
      ],
      correctIndex: 2,
      explanationTh:
        'ปลายทาง 10.10.20.35 ตรงกับทั้ง 4 เส้นทาง (10.10.20.32/27 ครอบคลุม 10.10.20.32 – 10.10.20.63) ตามกฎ Longest Prefix Match เส้นทาง /27 มี Prefix ยาวและเจาะจงที่สุด จึงชนะทันทีแม้ OSPF จะมี AD 110 สูงกว่า Static (1) และ EIGRP (90)',
    },
    {
      id: 'd3-q2',
      questionEn:
        'An engineer wants to configure a floating static route to 172.16.40.0/24 via 10.0.99.2 that serves as a backup ONLY when the primary OSPFv2 route fails. Which command achieves this?',
      questionTh:
        'วิศวกรต้องการตั้งค่า Floating Static Route ไปยัง 172.16.40.0/24 ผ่าน 10.0.99.2 เพื่อเป็นเส้นทางสำรองเฉพาะเมื่อเส้นทาง OSPFv2 หลักล่ม คำสั่งใดถูกต้อง?',
      options: [
        'ip route 172.16.40.0 255.255.255.0 10.0.99.2 90',
        'ip route 172.16.40.0 255.255.255.0 10.0.99.2 100',
        'ip route 172.16.40.0 255.255.255.0 10.0.99.2 110',
        'ip route 172.16.40.0 255.255.255.0 10.0.99.2 125',
      ],
      correctIndex: 3,
      explanationTh:
        'OSPFv2 มี Administrative Distance ค่าเริ่มต้นเท่ากับ 110 ดังนั้น Floating Static Route จะต้องมีค่า AD สูงกว่า 110 (เช่น 125) เพื่อไม่ให้ไปแทนที่เส้นทาง OSPF ในภาวะปกติ แต่จะขึ้นมาทำงานทันทีเมื่อเส้นทาง OSPF หายไป',
    },
    {
      id: 'd3-q3',
      questionEn:
        'On an Ethernet broadcast segment with four OSPFv2 routers (R1–R4), R1 is the DR and R2 is the BDR. What neighbor state is expected between R3 and R4?',
      questionTh:
        'บนลิงก์ Ethernet แบบ Broadcast ที่มี OSPFv2 Router 4 ตัว (R1–R4) โดย R1 เป็น DR และ R2 เป็น BDR สถานะ Neighbor ระหว่าง R3 และ R4 ที่ถือว่าทำงานปกติควรเป็นสถานะใด?',
      options: ['INIT/DROTHER', '2WAY/DROTHER', 'EXSTART/DROTHER', 'FULL/DROTHER'],
      correctIndex: 1,
      explanationTh:
        'บน Broadcast Segment ทั้ง R3 และ R4 ต่างเป็น DROTHER จึงสร้างสถานะ FULL กับ DR (R1) และ BDR (R2) เท่านั้น ส่วนระหว่าง DROTHER ด้วยกันเองจะหยุดที่สถานะ 2WAY/DROTHER ซึ่งเป็นพฤติกรรมปกติเพื่อลดการส่ง LSA ซ้ำซ้อน',
    },
    {
      id: 'd3-q4',
      questionEn:
        'Which OSPFv2 router configuration value is selected as the Router ID if no manual router-id command is configured?',
      questionTh:
        'หากไม่ได้กำหนดคำสั่ง router-id ด้วยตนเอง OSPFv2 จะเลือกค่าใดมาเป็น Router ID เป็นอันดับแรก?',
      options: [
        'The lowest IPv4 address of any active physical interface',
        'The highest IPv4 address of any active loopback interface',
        'The IPv4 address of GigabitEthernet0/0',
        'The highest IPv4 address of any administratively down loopback interface',
      ],
      correctIndex: 1,
      explanationTh:
        'ลำดับการเลือก OSPF Router ID คือ (1) ค่าจากคำสั่ง router-id → (2) IPv4 สูงสุดของ Loopback Interface ที่อยู่ในสถานะ Up → (3) IPv4 สูงสุดของ Physical Interface ที่อยู่ในสถานะ Up/Up',
    },
    {
      id: 'd3-q5',
      questionEn:
        'Which First Hop Redundancy Protocol (FHRP) is an open IETF standard with preemption enabled by default?',
      questionTh:
        'First Hop Redundancy Protocol (FHRP) ใดที่เป็นมาตรฐานเปิดของ IETF และเปิดใช้งาน Preemption เป็นค่าเริ่มต้น?',
      options: ['HSRP version 1', 'HSRP version 2', 'VRRP', 'GLBP'],
      correctIndex: 2,
      explanationTh:
        'VRRP (Virtual Router Redundancy Protocol) เป็นมาตรฐานเปิดของ IETF (ใช้บทบาท Master/Backup) และเปิด Preemption เป็นค่าเริ่มต้น ส่วน HSRP และ GLBP เป็นโปรโตคอลของ Cisco',
    },
  ],
};
