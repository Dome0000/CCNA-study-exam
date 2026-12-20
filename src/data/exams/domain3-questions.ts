import type { ExamQuestion } from '../../types';

export const DOMAIN3_QUESTIONS: ExamQuestion[] = [
  {
    id: 'D3-001',
    domainId: 3,
    topicTag: 'Longest Prefix Match',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Router R1 receives an IPv4 packet destined for 10.20.30.70. Based on the routing table output shown, which next-hop IP address will R1 forward the packet to?',
    questionTh:
      'เราเตอร์ R1 ได้รับแพ็กเก็ต IPv4 ที่มีปลายทางเป็น 10.20.30.70 จากตาราง Routing Table ที่แสดง R1 จะส่งต่อแพ็กเก็ตนี้ไปยัง Next-Hop IP Address ใด?',
    cliExhibit: {
      deviceName: 'R1',
      command: 'show ip route',
      output: `Codes: L - local, C - connected, S - static, O - OSPF, D - EIGRP
Gateway of last resort is 192.168.1.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 192.168.1.1
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
D        10.20.0.0/16 [90/28160] via 172.16.1.2, 01:12:04, GigabitEthernet0/0
S        10.20.30.0/24 [1/0] via 172.16.2.2
O        10.20.30.64/26 [110/20] via 172.16.3.2, 00:45:19, GigabitEthernet0/1
O        10.20.30.128/26 [110/10] via 172.16.4.2, 00:45:19, GigabitEthernet0/2`,
    },
    options: [
      '192.168.1.1',
      '172.16.1.2',
      '172.16.2.2',
      '172.16.3.2',
    ],
    correctIndices: [3],
    explanationTh:
      'เมื่อเราเตอร์ตัดสินใจส่งต่อแพ็กเก็ตจากตาราง Routing Table กฎอันดับหนึ่งเสมอคือ "Longest Prefix Match" (เลือกเส้นทางที่มี Prefix Length ยาวที่สุดและตรงกับปลายทาง) โดยไม่สนใจ Administrative Distance หรือ Metric ของเส้นทางที่สั้นกว่า ปลายทาง 10.20.30.70 ตรงกับ 0.0.0.0/0, 10.20.0.0/16, 10.20.30.0/24 และ 10.20.30.64/26 (ช่วง .64–.127) แต่ไม่ตรงกับ 10.20.30.128/26 (.128–.191) ดังนั้น /26 ยาวที่สุด จึงส่งไปที่ 172.16.3.2 แม้ Static 10.20.30.0/24 จะมี AD 1 ต่ำกว่า OSPF (AD 110) ก็ตาม',
    explanationEn:
      'Routers always forward using the Longest Prefix Match among installed routes, regardless of Administrative Distance. 10.20.30.70 falls inside 10.20.30.64/26 (.64–.127), which is more specific than /24, /16, or /0, so R1 forwards via 172.16.3.2.',
    examTipTh:
      'กฎทองคำของ Routing: Longest Prefix Match ชนะทุกอย่างเสมอ! AD เอาไว้เทียบตอน "เลือกเส้นทางเข้าตาราง" เมื่อ Prefix เท่ากันเป๊ะเท่านั้น',
  },
  {
    id: 'D3-002',
    domainId: 3,
    topicTag: 'Administrative Distance',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A Cisco router learns routes to the exact same destination prefix 192.168.50.0/24 from four different dynamic routing protocols simultaneously (all with default Administrative Distance values): OSPF (metric 2), Internal EIGRP (metric 30720), RIP (metric 1), and iBGP (metric 0). Which route is installed in the routing table?',
    questionTh:
      'เราเตอร์ Cisco เรียนรู้เส้นทางไปยังปลายทาง 192.168.50.0/24 (Prefix เดียวกันเป๊ะ) จาก 4 โปรโตคอลเราติ้งพร้อมกันโดยใช้ค่า Administrative Distance เริ่มต้น ได้แก่ OSPF (metric 2), Internal EIGRP (metric 30720), RIP (metric 1) และ iBGP (metric 0) เส้นทางใดจะถูกติดตั้งลงใน Routing Table?',
    options: [
      'OSPF',
      'Internal EIGRP',
      'RIP',
      'iBGP',
    ],
    correctIndices: [1],
    explanationTh:
      'เมื่อหลายโปรโตคอลเสนอ Prefix เดียวกันเป๊ะ (192.168.50.0/24) เราเตอร์จะเปรียบเทียบค่า Administrative Distance (AD) ที่ "ต่ำที่สุด" ไม่ใช่ Metric เพราะแต่ละโปรโตคอลมีหน่วย Metric ต่างกัน ค่า AD เริ่มต้นของ Cisco คือ Internal EIGRP = 90, OSPF = 110, RIP = 120 และ iBGP = 200 ดังนั้น Internal EIGRP (AD 90) ชนะและเข้าสู่ Routing Table แม้ Metric จะเป็น 30720 ก็ตาม',
    explanationEn:
      'When multiple routing protocols advertise the exact same prefix, the router selects the source with the lowest Administrative Distance: Internal EIGRP (90) beats OSPF (110), RIP (120), and iBGP (200). Metrics are never compared across different protocols.',
    examTipTh:
      'จำแม่นๆ: ห้ามเทียบ Metric ข้ามโปรโตคอล! Prefix เดียวกันต่างโปรโตคอล -> เทียบ AD ต่ำสุด (Connected 0 < Static 1 < eBGP 20 < EIGRP 90 < OSPF 110 < IS-IS 115 < RIP 120 < iBGP 200)',
  },
  {
    id: 'D3-003',
    domainId: 3,
    topicTag: 'Administrative Distance',
    type: 'drag-drop',
    difficulty: 'foundation',
    questionEn:
      'Match each route source on the left to its default Cisco IOS Administrative Distance value on the right.',
    questionTh:
      'จับคู่แหล่งที่มาของเส้นทาง (Route Source) ทางซ้ายให้ตรงกับค่า Administrative Distance เริ่มต้นบน Cisco IOS ทางขวา',
    dragDropPairs: [
      { left: 'Connected Interface', right: '0' },
      { left: 'Static Route', right: '1' },
      { left: 'External BGP (eBGP)', right: '20' },
      { left: 'Internal EIGRP', right: '90' },
      { left: 'OSPF', right: '110' },
    ],
    explanationTh:
      'ตารางค่า AD มาตรฐานของ Cisco IOS ที่ต้องจำขึ้นใจ: Connected = 0 (น่าเชื่อถือสูงสุด), Static = 1, eBGP = 20, Internal EIGRP = 90, OSPF = 110 (รวมถึง IS-IS = 115, RIP = 120, External EIGRP = 170, iBGP = 200)',
    explanationEn:
      'Default Cisco IOS Administrative Distances: Connected = 0, Static = 1, eBGP = 20, Internal EIGRP = 90, and OSPF = 110.',
    examTipTh:
      'ค่า AD ออกสอบเกือบทุกชุด โดยเฉพาะ eBGP (20) vs iBGP (200) และ EIGRP (90) vs OSPF (110) — ยิ่งเลขน้อยยิ่งน่าเชื่อถือมาก!',
  },
  {
    id: 'D3-004',
    domainId: 3,
    topicTag: 'Floating Static Route',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A branch router normally reaches network 10.1.0.0/16 via OSPFv2 over its primary fiber link. An engineer needs to configure a backup static route via 192.168.1.2 that enters the routing table only if the OSPF route fails. Which command accomplishes this?',
    questionTh:
      'เราเตอร์สาขาปกติเข้าถึงเครือข่าย 10.1.0.0/16 ผ่าน OSPFv2 บนลิงก์ไฟเบอร์หลัก วิศวกรต้องการตั้งค่า Static Route สำรองผ่าน 192.168.1.2 โดยให้เข้าสู่ Routing Table เฉพาะตอนที่เส้นทาง OSPF ล่มเท่านั้น คำสั่งใดถูกต้อง?',
    options: [
      'ip route 10.1.0.0 255.255.0.0 192.168.1.2',
      'ip route 10.1.0.0 255.255.0.0 192.168.1.2 90',
      'ip route 10.1.0.0 255.255.0.0 192.168.1.2 120',
      'ip route 10.1.0.0 0.0.255.255 192.168.1.2 120',
    ],
    correctIndices: [2],
    explanationTh:
      'Floating Static Route ต้องกำหนดค่า Administrative Distance ให้ "สูงกว่า" โปรโตคอลหลักเพื่อให้ลอยรออยู่เบื้องหลัง เนื่องจาก OSPF มี AD = 110 การกำหนด AD เป็น 120 (มากกว่า 110) ด้วยคำสั่ง "ip route 10.1.0.0 255.255.0.0 192.168.1.2 120" จะทำให้ OSPF ชนะในภาวะปกติ และสลับมาใช้ Static อัตโนมัติเมื่อ OSPF ล่ม ตัวเลือก A (AD 1) และ B (AD 90) มี AD ต่ำกว่า 110 จึงจะทับ OSPF ทันที ส่วนตัวเลือก D ใช้ Wildcard Mask (0.0.255.255) แทน Subnet Mask ซึ่งผิดไวยากรณ์ของ ip route',
    explanationEn:
      'A floating static route requires an Administrative Distance higher than OSPF (110). Setting AD to 120 with a valid subnet mask ("ip route 10.1.0.0 255.255.0.0 192.168.1.2 120") keeps it as a backup.',
    examTipTh:
      'Floating Static = ตั้ง AD ให้ "สูงกว่า" โปรโตคอลหลัก (สำรอง OSPF 110 -> ตั้ง AD >= 111) และระวัง! คำสั่ง ip route ใช้ Subnet Mask เสมอ ไม่ใช่ Wildcard Mask',
  },
  {
    id: 'D3-005',
    domainId: 3,
    topicTag: 'Default Static Route',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'Which Cisco IOS global configuration command configures an IPv4 default static route pointing to ISP next-hop 203.0.113.2 and causes an "S*" entry to appear in the routing table?',
    questionTh:
      'คำสั่งระดับ Global Configuration ใดบน Cisco IOS ที่ใช้ตั้งค่า IPv4 Default Static Route ชี้ไปยัง Next-Hop ของ ISP ที่ 203.0.113.2 และแสดงสัญลักษณ์ "S*" ใน Routing Table?',
    options: [
      'ip default-gateway 203.0.113.2',
      'ip route 0.0.0.0 0.0.0.0 203.0.113.2',
      'ip route 255.255.255.255 0.0.0.0 203.0.113.2',
      'ipv6 route ::/0 203.0.113.2',
    ],
    correctIndices: [1],
    explanationTh:
      'คำสั่ง "ip route 0.0.0.0 0.0.0.0 203.0.113.2" สร้าง IPv4 Default Static Route (Gateway of Last Resort) บนเราเตอร์และสวิตช์ Layer 3 ที่เปิด ip routing โดยจะแสดงโค้ด "S*" (Static + Candidate Default) ตัวเลือก A (ip default-gateway) ใช้สำหรับสวิตช์ Layer 2 ที่ไม่ได้เปิด ip routing เท่านั้น, ตัวเลือก C ใช้ Network 255.255.255.255 ไม่ถูกต้อง และตัวเลือก D เป็นคำสั่งของ IPv6',
    explanationEn:
      '"ip route 0.0.0.0 0.0.0.0 203.0.113.2" installs an IPv4 default static route (S*) on routers. "ip default-gateway" is used only on Layer 2 switches without IP routing enabled.',
    examTipTh:
      'แยกให้ขาด: Router / L3 Switch ใช้ "ip route 0.0.0.0 0.0.0.0 <next-hop>" ส่วน L2 Switch (สำหรับ SSH จัดการ) ใช้ "ip default-gateway <ip>"',
  },
  {
    id: 'D3-006',
    domainId: 3,
    topicTag: 'IPv6 Static Route',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An engineer wants to configure an IPv6 static route on R1 to reach 2001:db8:2::/64 using the directly connected neighbor’s link-local address FE80::2 reachable out of GigabitEthernet0/0. Which command is valid?',
    questionTh:
      'วิศวกรต้องการตั้งค่า IPv6 Static Route บน R1 ไปยังเครือข่าย 2001:db8:2::/64 โดยชี้ไปยัง Link-Local Address FE80::2 ของเราเตอร์เพื่อนบ้านที่ต่ออยู่ทางพอร์ต GigabitEthernet0/0 คำสั่งใดถูกต้อง?',
    options: [
      'ipv6 route 2001:db8:2::/64 fe80::2',
      'ipv6 route 2001:db8:2::/64 GigabitEthernet0/0 fe80::2',
      'ipv6 route 2001:db8:2::/64 fe80::2 GigabitEthernet0/0',
      'ip route 2001:db8:2::/64 GigabitEthernet0/0 fe80::2',
    ],
    correctIndices: [1],
    explanationTh:
      'เมื่อใช้ IPv6 Link-Local Address (FE80::/10) เป็น Next-Hop ใน Static Route จะต้องระบุ "Outgoing Interface" นำหน้า Link-Local Address เสมอ (Fully Specified Static Route) เพราะ Link-Local Address มีขอบเขตเฉพาะลิงก์และอาจซ้ำกันในหลายพอร์ตได้ ดังนั้น "ipv6 route 2001:db8:2::/64 GigabitEthernet0/0 fe80::2" จึงถูกต้อง ตัวเลือก A ผิดเพราะ IOS จะปฏิเสธเนื่องจากไม่รู้ว่า FE80::2 อยู่พอร์ตไหน, ตัวเลือก C สลับลำดับพอร์ตกับ Next-Hop และตัวเลือก D ใช้คำสั่ง ip route (IPv4) แทน ipv6 route',
    explanationEn:
      'When using a link-local next-hop in an IPv6 static route, IOS requires the exit interface first: "ipv6 route <prefix> <exit-interface> <link-local-next-hop>".',
    examTipTh:
      'สูตรจำ IPv6 Static Route กับ FE80:: -> ต้องระบุ "Exit Interface ก่อน แล้วตามด้วย FE80::x" เสมอ! (ถ้าใช้ Global Unicast Next-Hop ไม่บังคับใส่ Interface)',
  },
  {
    id: 'D3-007',
    domainId: 3,
    topicTag: 'Host Routes & Local Entries',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'While inspecting "show ip route" on a Cisco IOS router, an engineer sees both "C 10.1.10.0/24 is directly connected, GigabitEthernet0/0" and "L 10.1.10.1/32 is directly connected, GigabitEthernet0/0". What does the "L" route represent?',
    questionTh:
      'ขณะตรวจสอบคำสั่ง "show ip route" บนเราเตอร์ Cisco IOS วิศวกรเห็นทั้งรายการ "C 10.1.10.0/24 is directly connected, GigabitEthernet0/0" และ "L 10.1.10.1/32 is directly connected, GigabitEthernet0/0" สัญลักษณ์ "L" หมายถึงอะไร?',
    options: [
      'A static loopback route configured manually by an administrator',
      'A Local host route (/32) automatically created for the exact IPv4 address assigned to the router’s own interface',
      'A legacy route learned via LLDP from an adjacent switch',
      'A load-balanced route shared across two equal-cost interfaces',
    ],
    correctIndices: [1],
    explanationTh:
      'ตั้งแต่ Cisco IOS 15 ขึ้นไป เมื่อกำหนด IP Address ให้แก่อินเทอร์เฟซและเปิดใช้งาน (up/up) เราเตอร์จะสร้างรายการใน Routing Table 2 รายการอัตโนมัติ ได้แก่ "C" (Connected) สำหรับทั้งซับเน็ต (10.1.10.0/24) และ "L" (Local /32 หรือ /128 ใน IPv6) สำหรับ IP เฉพาะของอินเทอร์เฟซเราเตอร์เอง (10.1.10.1/32) เพื่อบอกให้เราเตอร์รับแพ็กเก็ตที่ส่งถึงตัวมันเองเข้าสู่ CPU โดยตรง ตัวเลือก A, C และ D ล้วนไม่ถูกต้อง',
    explanationEn:
      'In IOS 15+, every active interface IP automatically creates both a Connected (C) subnet route and a Local (L) /32 (or /128 for IPv6) host route identifying the router’s own interface IP.',
    examTipTh:
      'โค้ดใน show ip route: C = Connected Subnet (เช่น /24) / L = Local Host Route (/32 ใน IPv4, /128 ใน IPv6) คือ IP ของพอร์ตเราเตอร์เอง',
  },
  {
    id: 'D3-008',
    domainId: 3,
    topicTag: 'Router-on-a-Stick Troubleshooting',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'Router R1 is configured for Router-on-a-Stick inter-VLAN routing for VLAN 10 and VLAN 20. Users in VLAN 10 can ping their gateway 10.10.10.1, but users in VLAN 20 cannot ping their gateway 10.10.20.1. Examine the configuration on R1. What is the cause?',
    questionTh:
      'เราเตอร์ R1 ถูกตั้งค่า Router-on-a-Stick สำหรับ VLAN 10 และ VLAN 20 ผู้ใช้ใน VLAN 10 สามารถ ping Gateway 10.10.10.1 ได้ แต่ผู้ใช้ใน VLAN 20 ไม่สามารถ ping Gateway 10.10.20.1 ได้ จากคอนฟิกของ R1 สาเหตุคืออะไร?',
    cliExhibit: {
      deviceName: 'R1',
      command: 'show running-config | section GigabitEthernet0/0',
      output: `interface GigabitEthernet0/0
 no ip address
 duplex auto
 speed auto
!
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 10.10.10.1 255.255.255.0
!
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20 native
 ip address 10.10.20.1 255.255.255.0`,
    },
    options: [
      'The physical parent interface GigabitEthernet0/0 is missing an IP address.',
      'Subinterface GigabitEthernet0/0.20 is configured with the "native" keyword, causing R1 to expect untagged frames for VLAN 20 while the switch tags VLAN 20.',
      'The subinterface number .20 cannot match the VLAN ID 20 on Cisco IOS.',
      'Subinterface GigabitEthernet0/0.20 is missing the "no shutdown" command.',
    ],
    correctIndices: [1],
    explanationTh:
      'ในคอนฟิกจะเห็น "encapsulation dot1Q 20 native" ซึ่งคีย์เวิร์ด "native" สั่งให้ R1 รับส่งเฟรมของ VLAN 20 แบบไม่ติด Tag (Untagged) แต่หากฝั่งสวิตช์ใช้ Native VLAN ค่าเริ่มต้น (VLAN 1) สวิตช์จะติดแท็ก VLAN 20 ส่งมา ทำให้ R1 ไม่แมตช์กับ subinterface .20 จึงสื่อสารไม่ได้ ต้องแก้เป็น "encapsulation dot1Q 20" (เอา native ออก) ตัวเลือก A ผิดเพราะพอร์ตหลักต้องไม่มี IP อยู่แล้ว (และ VLAN 10 ใช้งานได้แสดงว่าพอร์ตหลัก up แล้ว), ตัวเลือก C ผิดเพราะการตั้งเลข Subinterface ตรงกับ VLAN ID เป็น Best Practice และตัวเลือก D ผิดเพราะ Subinterface สืบทอดสถานะ up จากพอร์ตหลักอยู่แล้ว',
    explanationEn:
      'Adding the "native" keyword to "encapsulation dot1Q 20 native" causes R1 to send and expect untagged frames for VLAN 20, mismatching a switch trunk that tags VLAN 20. Removing "native" resolves it.',
    examTipTh:
      'เช็กลิสต์ Router-on-a-Stick: 1) พอร์ตหลักต้อง no shutdown (ไม่มี IP), 2) Subinterface ต้องมี encapsulation dot1Q <vlan> (ห้ามใส่ native มั่วถ้าสวิตช์ไม่ได้ตั้ง Native VLAN เดียวกัน), 3) พอร์ตสวิตช์ฝั่งที่ต่อเราเตอร์ต้องเป็น Trunk',
  },
  {
    id: 'D3-009',
    domainId: 3,
    topicTag: 'Layer 3 Switch Inter-VLAN Routing',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An administrator creates VLAN 10 and VLAN 20 on a Cisco multilayer (Layer 3) switch, assigns active access ports to each VLAN, and configures SVI interfaces "interface vlan 10" and "interface vlan 20" with valid IP addresses and "no shutdown". However, hosts in VLAN 10 still cannot reach hosts in VLAN 20. Which global configuration command was most likely forgotten?',
    questionTh:
      'ผู้ดูแลระบบสร้าง VLAN 10 และ VLAN 20 บนสวิตช์ Multilayer (Layer 3) ของ Cisco พร้อมกำหนด Access Port ที่ใช้งานอยู่ให้ทั้งสอง VLAN และสร้าง SVI "interface vlan 10" กับ "interface vlan 20" พร้อม IP และ no shutdown เรียบร้อยแล้ว แต่โฮสต์ใน VLAN 10 ยังไม่สามารถติดต่อโฮสต์ใน VLAN 20 ได้ คำสั่งระดับ Global ใดที่น่าจะลืมพิมพ์?',
    options: [
      'no switchport',
      'ip routing',
      'ip default-gateway',
      'mls qos',
    ],
    correctIndices: [1],
    explanationTh:
      'บนสวิตช์ Multilayer ของ Cisco หลายรุ่น ฟีเจอร์ Layer 3 Routing จะปิดอยู่เป็นค่าเริ่มต้น จำเป็นต้องเปิดใช้งานด้วยคำสั่ง "ip routing" ใน Global Configuration Mode เพื่อให้สวิตช์สร้างตาราง Routing Table และส่งต่อแพ็กเก็ตข้าม SVI (VLAN 10 <-> VLAN 20) ได้ ตัวเลือก A ("no switchport") ใช้เปลี่ยนพอร์ตกายภาพเป็น Routed Port ไม่ใช่คำสั่งระดับ Global สำหรับ SVI, ตัวเลือก C ใช้กับสวิตช์ L2 และตัวเลือก D เกี่ยวกับ QoS',
    explanationEn:
      'On Cisco multilayer switches, the global "ip routing" command must be enabled before the switch can route packets between SVIs.',
    examTipTh:
      'สร้าง SVI บน L3 Switch ครบแล้วแต่ข้าม VLAN ไม่ได้? เช็ก 2 อย่างทันที: 1) พิมพ์ "ip routing" แล้วหรือยัง? 2) VLAN นั้นมีพอร์ตที่ up/up อย่างน้อย 1 พอร์ต (Access หรือ Trunk) เพื่อให้ SVI เป็น up/up แล้วหรือยัง?',
  },
  {
    id: 'D3-010',
    domainId: 3,
    topicTag: 'OSPF Neighbor Adjacency',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Four routers (R1, R2, R3, and R4) are connected to the same Ethernet broadcast segment running OSPFv2 in Area 0. Based on the CLI output from R3, how should the administrator interpret the "2WAY/DROTHER" state with neighbor 4.4.4.4?',
    questionTh:
      'เราเตอร์ 4 ตัว (R1, R2, R3 และ R4) ต่ออยู่บนเซกเมนต์ Ethernet เดียวกันและรัน OSPFv2 ใน Area 0 จากผลลัพธ์ CLI บน R3 ผู้ดูแลระบบควรตีความสถานะ "2WAY/DROTHER" กับเพื่อนบ้าน 4.4.4.4 อย่างไร?',
    cliExhibit: {
      deviceName: 'R3',
      command: 'show ip ospf neighbor',
      output: `Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           1   FULL/DR         00:00:34    10.0.0.1        GigabitEthernet0/0
2.2.2.2           1   FULL/BDR        00:00:38    10.0.0.2        GigabitEthernet0/0
4.4.4.4           1   2WAY/DROTHER    00:00:31    10.0.0.4        GigabitEthernet0/0`,
    },
    options: [
      'There is an MTU mismatch between R3 and R4 preventing LSDB synchronization.',
      'This is completely normal behavior because two DROTHER routers remain in 2-Way state with each other and form Full adjacencies only with the DR and BDR.',
      'R4 is configured in a different OSPF Area and must be moved to Area 0.',
      'R3 and R4 have mismatched Hello/Dead timers and cannot exchange routes.',
    ],
    correctIndices: [1],
    explanationTh:
      'บนเครือข่าย Broadcast (Ethernet) เราเตอร์ที่เป็น DROTHER (R3 และ R4) จะสร้างความสัมพันธ์ระดับ FULL กับเฉพาะ DR (1.1.1.1) และ BDR (2.2.2.2) เท่านั้น เพื่อลดปริมาณการแลกเปลี่ยน LSA แบบ Full-mesh ส่วนระหว่าง DROTHER ด้วยกันเองจะหยุดอยู่ที่สถานะ 2WAY/DROTHER ซึ่งถือเป็น "ภาวะปกติ 100%" ตัวเลือก A ผิดเพราะ MTU mismatch จะค้างที่ EXSTART/EXCHANGE, ตัวเลือก C และ D ผิดเพราะหาก Area หรือ Hello/Dead timer ไม่ตรงกันจะไม่ขึ้นรายชื่อใน show ip ospf neighbor เลย (ค้างก่อน 2-Way)',
    explanationEn:
      'On a multi-access broadcast segment, DROTHER routers form FULL adjacencies only with the DR and BDR and intentionally remain in 2WAY/DROTHER state with other DROTHERs.',
    examTipTh:
      'กับดัก OSPF คลาสสิก: เห็น "2WAY/DROTHER" บน Ethernet ไม่ใช่ปัญหา! เป็นเรื่องปกติ 100% — แต่ถ้าเห็นค้างที่ "EXSTART" หรือ "EXCHANGE" นั่นแหละคือ MTU Mismatch!',
  },
  {
    id: 'D3-011',
    domainId: 3,
    topicTag: 'OSPF Neighbor Requirements',
    type: 'multiple',
    difficulty: 'hard',
    questionEn:
      'Which three parameters must match between two OSPFv2 routers on a shared Ethernet link to establish a FULL neighbor adjacency? (Choose three.)',
    questionTh:
      'พารามิเตอร์ใด 3 อย่างที่ต้องตรงกันระหว่างเราเตอร์ OSPFv2 สองตัวบนลิงก์ Ethernet เดียวกันจึงจะสร้างความสัมพันธ์ระดับ FULL Adjacency ได้สำเร็จ? (เลือก 3 ข้อ)',
    options: [
      'OSPF Area ID',
      'OSPF Process ID',
      'Hello and Dead interval timers',
      'Interface IP MTU size',
      'OSPF Router ID',
      'Interface OSPF Priority',
    ],
    correctIndices: [0, 2, 3],
    selectCount: 3,
    explanationTh:
      'เงื่อนไขที่ต้องตรงกันเพื่อให้ OSPFv2 ขึ้น FULL Adjacency ได้แก่: Area ID, Hello/Dead timers, Subnet Mask (บน Broadcast), Authentication, Stub area flag และ Interface MTU (หาก MTU ไม่ตรงจะค้างที่ ExStart) ส่วนตัวเลือก B ผิดเพราะ OSPF Process ID มีผลเฉพาะภายในเครื่อง (Locally Significant) ไม่ต้องตรงกัน, ตัวเลือก E ผิดเพราะ Router ID ต้อง "ไม่ซ้ำกัน" (Unique) ห้ามเหมือนกัน และตัวเลือก F ผิดเพราะ Priority ใช้เลือก DR/BDR ไม่จำเป็นต้องเท่ากัน',
    explanationEn:
      'OSPFv2 requires matching Area ID, Hello/Dead timers, subnet mask, authentication, and MTU to reach FULL state. Process ID and Priority are local/independent, and Router IDs must be unique.',
    examTipTh:
      'จำแม่นๆ สำหรับ OSPF: Process ID ไม่ต้องตรงกัน! Router ID ห้ามซ้ำกัน! แต่ Area ID + Subnet Mask + Hello/Dead + Auth + MTU ต้องตรงกันเป๊ะ',
  },
  {
    id: 'D3-012',
    domainId: 3,
    topicTag: 'OSPF Router ID Selection',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An engineer enables OSPFv2 on router R1 without configuring a manual "router-id" command. Given the following interfaces on R1, which IP address will OSPFv2 select as the Router ID?\n• GigabitEthernet0/0: 203.0.113.1/30 (up/up)\n• GigabitEthernet0/1: 192.168.10.1/24 (up/up)\n• Loopback0: 10.1.1.1/32 (up/up)\n• Loopback1: 10.2.2.2/32 (administratively down/down)',
    questionTh:
      'วิศวกรเปิดใช้งาน OSPFv2 บนเราเตอร์ R1 โดยไม่ได้พิมพ์คำสั่ง "router-id" ด้วยตนเอง จากรายการอินเทอร์เฟซของ R1 ด้านล่าง OSPFv2 จะเลือก IP Address ใดเป็น Router ID?\n• GigabitEthernet0/0: 203.0.113.1/30 (up/up)\n• GigabitEthernet0/1: 192.168.10.1/24 (up/up)\n• Loopback0: 10.1.1.1/32 (up/up)\n• Loopback1: 10.2.2.2/32 (administratively down/down)',
    options: [
      '203.0.113.1',
      '192.168.10.1',
      '10.1.1.1',
      '10.2.2.2',
    ],
    correctIndices: [2],
    explanationTh:
      'ลำดับการเลือก OSPF Router ID มี 3 ขั้น: 1) ค่าที่ตั้งเองด้วยคำสั่ง "router-id <x.x.x.x>" (ไม่มีในโจทย์); 2) IP ที่สูงที่สุดของอินเทอร์เฟซ Loopback ที่อยู่ในสถานะ up/up -> Loopback1 (10.2.2.2) ถูก shutdown อยู่จึงไม่ถูกเลือก เหลือ Loopback0 (10.1.1.1) ที่ up/up จึงชนะทันที; 3) IP ที่สูงที่สุดของพอร์ต Physical ที่ up/up (จะใช้เฉพาะกรณีที่ไม่มี Loopback ที่ up เลยเท่านั้น ดังนั้น 203.0.113.1 และ 192.168.10.1 จึงไม่ถูกเลือก)',
    explanationEn:
      'OSPF selects Router ID in order: (1) manual router-id, (2) highest active (up/up) Loopback IP, (3) highest active physical interface IP. Because Loopback1 is down, Loopback0 (10.1.1.1) wins over physical interfaces.',
    examTipTh:
      'กับดัก OSPF Router ID: Loopback ที่ up/up ชนะ Physical Interface เสมอแม้เลข IP จะน้อยกว่า (10.1.1.1 ชนะ 203.0.113.1!) และอย่าลืมเช็กสถานะ administratively down ด้วย',
  },
  {
    id: 'D3-013',
    domainId: 3,
    topicTag: 'OSPF Cost & Reference Bandwidth',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A network uses a mix of 100 Mbps FastEthernet, 1 Gbps GigabitEthernet, and 10 Gbps links running OSPFv2 with default settings. Why does OSPF treat all three link speeds as having the exact same cost of 1, and how should the engineer fix this across the OSPF domain?',
    questionTh:
      'เครือข่ายแห่งหนึ่งมีทั้งลิงก์ 100 Mbps FastEthernet, 1 Gbps GigabitEthernet และ 10 Gbps โดยรัน OSPFv2 ค่าเริ่มต้น เหตุใด OSPF จึงคิดค่า Cost ของทั้ง 3 ความเร็วเท่ากันที่ 1 และวิศวกรควรแก้ไขทั้งโดเมน OSPF อย่างไร?',
    options: [
      'The default reference bandwidth is 100 Mbps; configure "auto-cost reference-bandwidth 10000" on all OSPF routers.',
      'The default reference bandwidth is 1000 Mbps; configure "auto-cost reference-bandwidth 10" on all OSPF routers.',
      'OSPF ignores interface bandwidth by default; configure "bandwidth 10000" on the router process.',
      'OSPF uses hop count by default; configure "metric-style wide" on all routers.',
    ],
    correctIndices: [0],
    explanationTh:
      'สูตรคำนวณ OSPF Cost คือ Reference Bandwidth / Interface Bandwidth (ปัดเศษลงแต่ขั้นต่ำเท่ากับ 1) ค่าเริ่มต้นของ Reference Bandwidth คือ 100 Mbps (10^8 bps) ดังนั้น 100M, 1G และ 10G ล้วนได้ Cost = 1 ทั้งหมด วิธีแก้คือปรับ Reference Bandwidth ให้เท่ากับความเร็วสูงสุดในเครือข่าย (10 Gbps = 10000 Mbps) ด้วยคำสั่ง "auto-cost reference-bandwidth 10000" ภายใต้ router ospf บนเราเตอร์ทุกตัวเพื่อให้คำนวณได้สอดคล้องกัน (10G=1, 1G=10, 100M=100) ตัวเลือก B หน่วยผิด (คำสั่งรับค่าเป็น Mbps), ตัวเลือก C และ D ผิดหลักการ OSPF',
    explanationEn:
      'OSPF default reference bandwidth is 100 Mbps (Cost = RefBW / IntBW, minimum 1), giving 100M/1G/10G links all a cost of 1. Configuring "auto-cost reference-bandwidth 10000" (in Mbps) consistently on all routers fixes this.',
    examTipTh:
      'จำหน่วยให้แม่น: "auto-cost reference-bandwidth <Mbps>" รับค่าเป็น Mbps! สำหรับ 10 Gbps = 10000 และต้องตั้งให้เหมือนกันทุกเราเตอร์ใน OSPF',
  },
  {
    id: 'D3-014',
    domainId: 3,
    topicTag: 'OSPF Wildcard Mask',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'An administrator configures "network 10.10.16.0 0.0.3.255 area 0" under OSPFv2 router configuration mode. Which interface IP address will be matched and enabled for OSPF by this statement?',
    questionTh:
      'ผู้ดูแลระบบตั้งค่าคำสั่ง "network 10.10.16.0 0.0.3.255 area 0" ภายใต้โหมด OSPFv2 อินเทอร์เฟซที่มี IP Address ใดที่จะตรงเงื่อนไขและถูกเปิดใช้งาน OSPF จากคำสั่งนี้?',
    options: [
      '10.10.15.254/24',
      '10.10.19.254/24',
      '10.10.20.1/24',
      '10.10.24.1/24',
    ],
    correctIndices: [1],
    explanationTh:
      'Wildcard Mask 0.0.3.255 หมายความว่า Octet ที่ 1 และ 2 ต้องตรงเป๊ะ (10.10), Octet ที่ 3 ยอมให้บิตท้าย 2 บิตเปลี่ยนได้ (ค่า +0 ถึง +3 จาก 16 คือ 16, 17, 18, 19) และ Octet ที่ 4 เป็นเลขใดก็ได้ (0–255) ดังนั้นช่วงที่ตรงเงื่อนไขคือ 10.10.16.0 ถึง 10.10.19.255 (เทียบเท่า /22) มีเพียง 10.10.19.254 ที่อยู่ในช่วงนี้ ส่วน 10.10.15.254 ต่ำกว่าช่วง และ 10.10.20.1 กับ 10.10.24.1 เกินช่วง',
    explanationEn:
      'Wildcard 0.0.3.255 starting at 10.10.16.0 matches 10.10.16.0 through 10.10.19.255. Only 10.10.19.254 falls within that range.',
    examTipTh:
      'ทริกอ่าน Wildcard ไวๆ: เอาเลขตั้งต้นบวกกับ Wildcard จะได้ขอบเขตสูงสุด (16 + 3 = 19 -> ช่วง 16–19) ตรวจเช็กได้ใน 3 วินาที!',
  },
  {
    id: 'D3-015',
    domainId: 3,
    topicTag: 'OSPF DR/BDR Election',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two statements accurately describe OSPFv2 DR and BDR election on a multi-access Ethernet segment? (Choose two.)',
    questionTh:
      'ข้อความใด 2 ข้ออธิบายการเลือกตั้ง DR และ BDR ของ OSPFv2 บนเซกเมนต์ Ethernet แบบ Multi-access ได้อย่างถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'The router with the highest OSPF interface priority wins the DR election, with highest Router ID as the tiebreaker.',
      'If a new router joins the segment later with a higher OSPF priority, it immediately preempts the current DR.',
      'Configuring "ip ospf priority 0" on an interface prevents that router from ever becoming DR or BDR on that segment.',
      'The router with the lowest OSPF interface priority is elected as the DR.',
      'DR/BDR election is mandatory on point-to-point serial and point-to-point Ethernet links.',
    ],
    correctIndices: [0, 2],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ OSPF เลือก DR จากค่า Priority สูงสุด (ค่าเริ่มต้น 1, ช่วง 0–255) และหากเท่ากันจะใช้ Router ID สูงสุดเป็นผู้ชนะ ตัวเลือก C ถูกต้องเพราะ Priority 0 หมายถึงไม่เข้าร่วมการเลือกตั้ง DR/BDR (เป็น DROTHER ตลอดไป) ตัวเลือก B ผิดเพราะ OSPF DR/BDR เป็นแบบ Non-preemptive (ไม่แย่งตำแหน่งจนกว่า DR/BDR เดิมจะล่มหรือรีเซ็ตโปรเซส), ตัวเลือก D ผิดเพราะ OSPF เอาค่า "สูงสุด" (ตรงข้ามกับ STP ที่เอาต่ำสุด!) และตัวเลือก E ผิดเพราะลิงก์ Point-to-Point ไม่มีการเลือก DR/BDR',
    explanationEn:
      'OSPF elects the DR by highest interface priority (tiebreaker: highest Router ID), and priority 0 disqualifies a router from DR/BDR election. Election is non-preemptive and does not occur on point-to-point links.',
    examTipTh:
      'เทียบอย่าสลับ: STP เลือก "ต่ำสุด" / OSPF DR เลือก "สูงสุด" (และ Non-preemptive — ตัวใหม่มาทีหลังไม่แย่งตำแหน่ง DR เดิม!)',
  },
  {
    id: 'D3-016',
    domainId: 3,
    topicTag: 'OSPF Passive Interface',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An engineer configures "passive-interface GigabitEthernet0/1" under "router ospf 1", where GigabitEthernet0/1 connects to an end-user VLAN subnet 192.168.20.0/24. What is the effect of this command?',
    questionTh:
      'วิศวกรตั้งค่าคำสั่ง "passive-interface GigabitEthernet0/1" ภายใต้ "router ospf 1" โดยพอร์ต GigabitEthernet0/1 ต่ออยู่กับซับเน็ตผู้ใช้ 192.168.20.0/24 คำสั่งนี้ส่งผลอย่างไร?',
    options: [
      'OSPF stops advertising the 192.168.20.0/24 subnet to other OSPF routers.',
      'OSPF stops sending and processing Hello packets on Gi0/1 while still advertising 192.168.20.0/24 to OSPF neighbors.',
      'The interface GigabitEthernet0/1 is placed into administratively down state.',
      'OSPF continues forming neighbor adjacencies on Gi0/1 but refuses to elect a DR.',
    ],
    correctIndices: [1],
    explanationTh:
      'คำสั่ง "passive-interface" ใน OSPF จะระงับการส่งและรับ OSPF Hello Packets บนอินเทอร์เฟซฝั่ง LAN (ป้องกันทั้งการเปลืองแบนด์วิดท์และการที่ผู้ไม่หวังดีนำเราเตอร์เถื่อนมาเสียบสร้าง OSPF Neighbor) แต่ยังคงประกาศซับเน็ต 192.168.20.0/24 ผ่าน LSA ไปยังเราเตอร์เพื่อนบ้าน OSPF ตัวอื่นตามปกติ ตัวเลือก A ผิดเพราะซับเน็ตยังถูกโฆษณาอยู่, ตัวเลือก C ผิดเพราะพอร์ตยัง up/up ส่งข้อมูลผู้ใช้ปกติ และตัวเลือก D ผิดเพราะจะไม่สร้าง Neighbor Adjacency บนพอร์ตนั้น',
    explanationEn:
      '"passive-interface" suppresses OSPF Hello packets (preventing neighbor adjacencies) on that interface while continuing to advertise its connected subnet into OSPF.',
    examTipTh:
      'Passive-Interface = "ไม่ส่ง Hello (ไม่รับเพื่อนบ้าน) แต่ยังโฆษณา Subnet ออกไปหาเพื่อนบ้านตัวอื่นปกติ" — Best Practice สำหรับพอร์ตฝั่ง LAN ผู้ใช้!',
  },
  {
    id: 'D3-017',
    domainId: 3,
    topicTag: 'OSPF Default Route Propagation',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'Edge router R1 has a working static default route to the ISP ("ip route 0.0.0.0 0.0.0.0 203.0.113.2"). Which command under "router ospf 1" on R1 advertises this default route to all other internal OSPF routers as an O*E2 route?',
    questionTh:
      'เราเตอร์ขอบ R1 มี Default Static Route ไปยัง ISP อยู่แล้ว ("ip route 0.0.0.0 0.0.0.0 203.0.113.2") ต้องใช้คำสั่งใดภายใต้ "router ospf 1" บน R1 เพื่อกระจาย Default Route นี้ไปยังเราเตอร์ OSPF ภายในทุกตัวในรูปแบบ O*E2?',
    options: [
      'network 0.0.0.0 255.255.255.255 area 0',
      'default-information originate',
      'redistribute static subnets',
      'ip default-network 0.0.0.0',
    ],
    correctIndices: [1],
    explanationTh:
      'คำสั่ง "default-information originate" ภายใต้ router ospf ใช้สำหรับประกาศ Default Route (0.0.0.0/0) เข้าสู่โดเมน OSPF ให้เราเตอร์อื่นเห็นเป็น O*E2 (External Type 2) หากเราเตอร์ต้นทางมี Default Route ในตารางอยู่แล้ว (และหากเติมคีย์เวิร์ด "always" จะประกาศแม้ยังไม่มี Default Route ในตาราง) ตัวเลือก A ผิดเพราะคำสั่ง network 0.0.0.0 255.255.255.255 เปิด OSPF บนทุกอินเทอร์เฟซแต่ไม่ได้ประกาศ Default Route, ตัวเลือก C ผิดเพราะ redistribute static ไม่กระจาย Default Route 0.0.0.0/0 ใน OSPF และตัวเลือก D ใช้ไม่ได้กับ OSPF',
    explanationEn:
      '"default-information originate" under OSPF configuration advertises an existing default route into OSPF as an O*E2 external route.',
    examTipTh:
      'กระจาย Default Route ใน OSPF มีคำสั่งเดียวที่ต้องจำ: "default-information originate" (เติม "always" เมื่อต้องการประกาศแม้ R1 ยังไม่มี 0.0.0.0/0 ในตาราง)',
  },
  {
    id: 'D3-018',
    domainId: 3,
    topicTag: 'OSPF Interface Verification',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'Examine the OSPFv2 interface output from R1. Which statement about GigabitEthernet0/0 is true?',
    questionTh:
      'พิจารณาผลลัพธ์ของอินเทอร์เฟซ OSPFv2 บนเราเตอร์ R1 ข้อความใดเกี่ยวกับ GigabitEthernet0/0 ถูกต้อง?',
    cliExhibit: {
      deviceName: 'R1',
      command: 'show ip ospf interface GigabitEthernet0/0',
      output: `GigabitEthernet0/0 is up, line protocol is up
  Internet Address 10.1.12.1/24, Area 0, Attached via Interface Enable
  Process ID 1, Router ID 1.1.1.1, Network Type BROADCAST, Cost: 10
  Topology-MTID    Cost    Disabled    Shutdown      Topology Name
        0           10        no          no            Base
  Transmit Delay is 1 sec, State BDR, Priority 1
  Designated Router (ID) 2.2.2.2, Interface address 10.1.12.2
  Backup Designated router (ID) 1.1.1.1, Interface address 10.1.12.1
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5`,
    },
    options: [
      'OSPF was enabled on this interface using a "network" command under "router ospf 1".',
      'R1 is currently the Backup Designated Router (BDR) on this segment, and its OSPF cost is 10.',
      'The Hello and Dead timers have been modified from Cisco Ethernet defaults.',
      'R1 is the Designated Router (DR) because its IP address 10.1.12.1 is lower than 10.1.12.2.',
    ],
    correctIndices: [1],
    explanationTh:
      'จากผลลัพธ์จะเห็นชัดเจน: "State BDR", "Backup Designated router (ID) 1.1.1.1" (ตรงกับ Router ID 1.1.1.1 ของ R1) และ "Cost: 10" ดังนั้นตัวเลือก B ถูกต้อง ตัวเลือก A ผิดเพราะบรรทัดที่ 2 ระบุ "Attached via Interface Enable" แปลว่าเปิด OSPF ด้วยคำสั่งระดับอินเทอร์เฟซ "ip ospf 1 area 0" ไม่ใช่คำสั่ง network, ตัวเลือก C ผิดเพราะ Hello 10 / Dead 40 คือค่าเริ่มต้นมาตรฐานของเครือข่าย Broadcast และตัวเลือก D ผิดเพราะ DR คือ 2.2.2.2 ไม่ใช่ R1',
    explanationEn:
      'The output shows R1 (Router ID 1.1.1.1) is in State BDR with Cost 10. "Attached via Interface Enable" means "ip ospf 1 area 0" was used rather than a "network" statement, and Hello 10 / Dead 40 are default broadcast timers.',
    examTipTh:
      'อ่าน show ip ospf interface ให้ละเอียด: "Attached via Interface Enable" = ใช้ ip ospf <pid> area <id> / "Attached via Network Statement" = ใช้ network ... area ...',
  },
  {
    id: 'D3-019',
    domainId: 3,
    topicTag: 'OSPF Neighbor States',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each OSPFv2 neighbor state on the left with the activity that occurs during that state on the right.',
    questionTh:
      'จับคู่สถานะเพื่อนบ้าน OSPFv2 ทางซ้ายให้ตรงกับกระบวนการที่เกิดขึ้นในสถานะนั้นทางขวา',
    dragDropPairs: [
      { left: 'Init', right: 'Router receives a Hello packet that does not yet list its own Router ID' },
      { left: '2-Way', right: 'Bidirectional communication is confirmed and DR/BDR election occurs' },
      { left: 'ExStart', right: 'Routers negotiate Master/Slave roles and initial DBD sequence numbers' },
      { left: 'Loading', right: 'Routers request missing LSAs via LSR and receive full details via LSU' },
      { left: 'Full', right: 'Link-State Databases (LSDBs) are completely synchronized between neighbors' },
    ],
    explanationTh:
      'ลำดับสถานะ OSPF 7 ขั้น (Down -> Init -> 2-Way -> ExStart -> Exchange -> Loading -> Full): Init = เห็น Hello ฝั่งเดียว, 2-Way = เห็น Router ID ตัวเองใน Hello เพื่อนบ้าน + เลือก DR/BDR, ExStart = ตกลง Master/Slave และ Sequence Number (ตรวจ MTU), Exchange = แลกสารบัญ DBD, Loading = ขอ/ส่ง LSA ที่ขาด (LSR/LSU/LSAck) และ Full = LSDB ซิงก์ครบสมบูรณ์',
    explanationEn:
      'OSPF states progress from Init (unidirectional Hello) -> 2-Way (bidirectional Hello + DR/BDR election) -> ExStart (Master/Slave negotiation) -> Exchange (DBD summaries) -> Loading (LSR/LSU exchange) -> Full (synchronized LSDB).',
    examTipTh:
      'ท่องลำดับ 7 สถานะ OSPF: "Down -> Init -> 2-Way -> ExStart -> Exchange -> Loading -> Full" (จำว่า "Do I 2 E E L F")',
  },
  {
    id: 'D3-020',
    domainId: 3,
    topicTag: 'OSPF Network Types',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'Two routers are directly connected by a GigabitEthernet fiber link carrying only those two devices. Why is configuring "ip ospf network point-to-point" on both ends considered a best practice?',
    questionTh:
      'เราเตอร์ 2 ตัวเชื่อมต่อกันโดยตรงด้วยสายไฟเบอร์ GigabitEthernet ที่มีเพียงสองเครื่องนี้บนลิงก์ เหตุใดการตั้งค่า "ip ospf network point-to-point" ทั้งสองฝั่งจึงถือเป็น Best Practice?',
    options: [
      'It doubles the OSPF reference bandwidth automatically.',
      'It eliminates DR/BDR election and speeds up OSPF adjacency convergence while reducing LSA overhead.',
      'It enables MD5 authentication automatically between the two routers.',
      'It allows the two routers to form an adjacency even if their Area IDs differ.',
    ],
    correctIndices: [1],
    explanationTh:
      'ค่าเริ่มต้นของพอร์ต Ethernet ใน OSPF คือ Network Type BROADCAST ซึ่งเสียเวลา Wait Timer 40 วินาทีเพื่อรอเลือก DR/BDR และสร้าง Type 2 Network LSA เพิ่มเติม เมื่อเปลี่ยนเป็น "ip ospf network point-to-point" บนลิงก์ที่มีเราเตอร์เพียง 2 ตัว จะตัดขั้นตอนเลือก DR/BDR ทิ้ง ทำให้สร้าง Full Adjacency เร็วขึ้นและฐานข้อมูล LSDB สะอาดขึ้น ตัวเลือก A, C และ D ไม่เป็นความจริง',
    explanationEn:
      'Setting "ip ospf network point-to-point" on a two-router Ethernet link bypasses DR/BDR election (saving wait time) and eliminates Type 2 Network LSAs.',
    examTipTh:
      'Ethernet ต่อเราเตอร์ 2 ตัวตรงๆ -> เปลี่ยนเป็น "ip ospf network point-to-point" ช่วยข้ามการเลือก DR/BDR และ Converge เร็วขึ้นมาก!',
  },
  {
    id: 'D3-021',
    domainId: 3,
    topicTag: 'FHRP Concepts',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'What primary problem do First Hop Redundancy Protocols (HSRP, VRRP, and GLBP) solve in an enterprise LAN?',
    questionTh:
      'โปรโตคอล First Hop Redundancy Protocol (HSRP, VRRP และ GLBP) ถูกออกแบบมาเพื่อแก้ปัญหาหลักใดในเครือข่าย LAN ขององค์กร?',
    options: [
      'Preventing Layer 2 switching loops across redundant trunk links',
      'Providing a shared virtual default gateway IP and MAC address so hosts maintain connectivity if one gateway router fails',
      'Automatically assigning IPv4 addresses and DNS servers to workstations',
      'Encrypting traffic between Layer 2 access switches and Layer 3 core routers',
    ],
    correctIndices: [1],
    explanationTh:
      'โฮสต์ทั่วไปสามารถตั้ง Default Gateway ได้เพียง IP เดียว หากเราเตอร์เกตเวย์ล่ม โฮสต์จะออกนอกซับเน็ตไม่ได้ FHRP (HSRP/VRRP/GLBP) แก้ปัญหานี้โดยให้เราเตอร์หลายตัวแชร์ Virtual IP และ Virtual MAC ร่วมกันเป็นเกตเวย์เสมือน เมื่อตัวหลักล่ม ตัวสำรองจะรับช่วงต่อทันทีโดยที่โฮสต์ไม่ต้องเปลี่ยนค่า Default Gateway ตัวเลือก A คือหน้าที่ STP, ตัวเลือก C คือ DHCP และตัวเลือก D คือ IPsec/MACsec',
    explanationEn:
      'FHRPs eliminate single-point-of-failure gateways by sharing a virtual IP and virtual MAC across redundant routers so failover is transparent to end hosts.',
    examTipTh:
      'FHRP = Default Gateway Redundancy (แชร์ Virtual IP + Virtual MAC ให้ Host ชี้เป็น Default Gateway ตัวเดียวตลอดไป)',
  },
  {
    id: 'D3-022',
    domainId: 3,
    topicTag: 'HSRP Verification',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Based on the HSRP output from R1 shown below, what happens if R1’s GigabitEthernet0/0 fails and then later recovers?',
    questionTh:
      'จากผลลัพธ์ HSRP บนเราเตอร์ R1 ด้านล่าง จะเกิดอะไรขึ้นหากพอร์ต GigabitEthernet0/0 ของ R1 ล่มลงแล้วกลับมาทำงานปกติในภายหลัง?',
    cliExhibit: {
      deviceName: 'R1',
      command: 'show standby brief',
      output: `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       10   110 P Active  local           10.1.10.3       10.1.10.1`,
    },
    options: [
      '10.1.10.3 becomes Active during the outage, and when R1 recovers, R1 remains Standby until 10.1.10.3 fails.',
      '10.1.10.3 becomes Active during the outage, and when R1 recovers, R1 reclaims the Active role because preemption is enabled and its priority is higher than default (100).',
      'Hosts must change their default gateway from 10.1.10.1 to 10.1.10.3 during the outage.',
      'HSRP fails completely because both routers must have identical priorities.',
    ],
    correctIndices: [1],
    explanationTh:
      'จากตารางจะเห็นคอลัมน์ "P" มีตัวอักษร P (ยืนยันว่าตั้งคำสั่ง "standby 10 preempt" ไว้แล้ว) และมี Priority 110 (สูงกว่าค่าเริ่มต้น 100 ของ Standby 10.1.10.3) ดังนั้นเมื่อ R1 ล่ม 10.1.10.3 จะขึ้นเป็น Active แทน และเมื่อ R1 กลับมาใช้งานได้ R1 จะทำการ Preempt แย่งตำแหน่ง Active คืนทันที ตัวเลือก A ผิดเพราะนั่นคือกรณีที่ไม่ได้เปิด Preempt, ตัวเลือก C ผิดเพราะโฮสต์ยังคงชี้ Virtual IP 10.1.10.1 เหมือนเดิม และตัวเลือก D ผิดเพราะการตั้ง Priority ต่างกันเป็นเรื่องปกติเพื่อกำหนดตัวหลัก',
    explanationEn:
      'The "P" flag shows preemption is enabled on R1 with priority 110. When R1 fails, Standby 10.1.10.3 takes over; once R1 recovers, R1 preempts and reclaims the Active role while hosts keep using Virtual IP 10.1.10.1.',
    examTipTh:
      'ค่าเริ่มต้น HSRP: Priority = 100 และ Preempt = "ปิด (Disabled)"! ต้องดูคอลัมน์ "P" ใน show standby brief เสมอว่าเปิด preempt หรือยัง',
  },
  {
    id: 'D3-023',
    domainId: 3,
    topicTag: 'HSRP vs VRRP vs GLBP',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two statements accurately compare HSRP, VRRP, and GLBP? (Choose two.)',
    questionTh:
      'ข้อความใด 2 ข้อเปรียบเทียบ HSRP, VRRP และ GLBP ได้อย่างถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'VRRP is an open IETF standard protocol that uses Master and Backup router roles.',
      'GLBP is a Cisco-proprietary protocol that provides active-active load balancing across multiple gateway routers using one virtual IP and multiple virtual MAC addresses.',
      'HSRP is an open IEEE standard protocol supported natively by all network vendors.',
      'HSRP supports active-active traffic load balancing within a single HSRP group.',
      'VRRP disables preemption by default, whereas HSRP enables preemption by default.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ VRRP (RFC 5798) เป็นมาตรฐานเปิดใช้ศัพท์ Master/Backup (และเปิด Preempt เป็นค่าเริ่มต้น) ตัวเลือก B ถูกต้องเพราะ GLBP (Cisco proprietary) ทำ Active-Active Load Balancing ภายใน Group เดียวได้โดยใช้ 1 Virtual IP แต่แจกหลาย Virtual MAC ผ่านบทบาท AVG และ AVF ตัวเลือก C ผิดเพราะ HSRP เป็นของ Cisco, ตัวเลือก D ผิดเพราะ HSRP ใน 1 Group มี Active ได้แค่ 1 ตัว และตัวเลือก E สลับกัน (VRRP เปิด Preempt เป็นค่าเริ่มต้น ส่วน HSRP ปิด Preempt เป็นค่าเริ่มต้น)',
    explanationEn:
      'VRRP is an open standard (Master/Backup, preempt on by default) and GLBP is Cisco-proprietary providing active-active load balancing with one virtual IP and multiple virtual MACs. HSRP is Cisco-proprietary with preempt off by default.',
    examTipTh:
      'ตารางจำ FHRP: HSRP (Cisco, Active/Standby, Preempt OFF) / VRRP (Open RFC, Master/Backup, Preempt ON) / GLBP (Cisco, Active-Active, AVG/AVF)',
  },
  {
    id: 'D3-024',
    domainId: 3,
    topicTag: 'Routing Metric & ECMP',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'Router R1 runs OSPFv2 and learns two routes to 172.16.8.0/24: one via GigabitEthernet0/0 (next-hop 10.0.1.2) with a total cost of 11, and a second via GigabitEthernet0/1 (next-hop 10.0.2.2) also with a total cost of 11. How does R1 populate its routing table by default?',
    questionTh:
      'เราเตอร์ R1 รัน OSPFv2 และเรียนรู้เส้นทางไปยัง 172.16.8.0/24 สองเส้นทาง ได้แก่ ทาง GigabitEthernet0/0 (Next-Hop 10.0.1.2) มี Cost รวมเท่ากับ 11 และทาง GigabitEthernet0/1 (Next-Hop 10.0.2.2) มี Cost รวมเท่ากับ 11 เช่นกัน โดยค่าเริ่มต้น R1 จะบันทึกลงใน Routing Table อย่างไร?',
    options: [
      'It installs only the route with the lower next-hop IP address (10.0.1.2).',
      'It installs both routes in the routing table and performs Equal-Cost Multi-Path (ECMP) load balancing.',
      'It drops both routes until the administrator manually changes one interface cost.',
      'It installs only the route learned first and keeps the second in the topology table as a passive backup.',
    ],
    correctIndices: [1],
    explanationTh:
      'OSPF รองรับ Equal-Cost Multi-Path (ECMP) Load Balancing โดยค่าเริ่มต้น (Cisco IOS รองรับได้สูงสุด 4 เส้นทางที่ Cost เท่ากันตามค่าเริ่มต้น และปรับได้ด้วย maximum-paths) ดังนั้นเมื่อทั้งสองเส้นทางมี Cost = 11 เท่ากัน R1 จะติดตั้งทั้งสองเส้นทางลงใน Routing Table และกระจายโหลด (CEF per-destination load balancing) อัตโนมัติ ตัวเลือก A, C และ D จึงไม่ถูกต้อง',
    explanationEn:
      'When OSPF discovers multiple paths to the same prefix with identical total cost, it installs up to 4 equal-cost paths by default in the routing table for ECMP load balancing.',
    examTipTh:
      'OSPF รองรับเฉพาะ Equal-Cost Load Balancing (ECMP) สูงสุด 4 เส้นทางเป็นค่าเริ่มต้น (ไม่รองรับ Unequal-Cost เหมือน EIGRP Variance)',
  },
  {
    id: 'D3-025',
    domainId: 3,
    topicTag: 'IPv4 Packet Forwarding',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'As an IPv4 packet travels from Host A across three routers (with no NAT configured) to reach Host B, which two header fields are rewritten at every router hop? (Choose two.)',
    questionTh:
      'เมื่อแพ็กเก็ต IPv4 เดินทางจาก Host A ผ่านเราเตอร์ 3 ตัว (โดยไม่มีการทำ NAT) ไปยัง Host B ฟิลด์ใน Header ใด 2 อย่างที่จะถูกเขียนใหม่ในทุกๆ Hop ที่ผ่านเราเตอร์? (เลือก 2 ข้อ)',
    options: [
      'Layer 2 source and destination MAC addresses',
      'Layer 3 source IPv4 address',
      'Layer 3 destination IPv4 address',
      'IPv4 Time-to-Live (TTL) and Header Checksum',
      'Layer 4 TCP source and destination port numbers',
    ],
    correctIndices: [0, 3],
    selectCount: 2,
    explanationTh:
      'ทุกครั้งที่เราเตอร์ส่งต่อแพ็กเก็ตข้ามลิงก์: 1) Layer 2 Header จะถูกถอดออกและสร้างใหม่ด้วย Source MAC ของพอร์ตขาออกเราเตอร์ และ Destination MAC ของ Next-Hop (หรือปลายทางสุดท้าย); 2) ค่า IPv4 TTL จะถูกลดลง 1 (และคำนวณ IPv4 Header Checksum ใหม่) ส่วน Source IP, Destination IP และ TCP Ports จะยังคงเดิมตลอดเส้นทาง (หากไม่มี NAT/PAT)',
    explanationEn:
      'At every router hop (without NAT), Layer 2 source/destination MAC addresses are rewritten for the next link, and the IPv4 TTL is decremented (updating the header checksum). Source/destination IPs and Layer 4 ports remain unchanged.',
    examTipTh:
      'จำกฎการเดินทางข้ามเราเตอร์ (ไม่มี NAT): IP ต้นทาง-ปลายทาง "คงเดิมตลอดทาง" / MAC ต้นทาง-ปลายทาง "เปลี่ยนทุก Hop" + TTL ลดลงทีละ 1!',
  },
];
