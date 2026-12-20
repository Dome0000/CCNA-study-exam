import type { ExamQuestion } from '../../types';

export const DOMAIN4_QUESTIONS: ExamQuestion[] = [
  {
    id: 'D4-001',
    domainId: 4,
    topicTag: 'NAT Terminology',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each Cisco NAT address term on the left to its accurate description on the right.',
    questionTh:
      'จับคู่คำศัพท์ NAT Address ของ Cisco ทางซ้ายให้ตรงกับคำอธิบายที่ถูกต้องทางขวา',
    dragDropPairs: [
      { left: 'Inside Local', right: 'Private IP address assigned to an internal host on the LAN' },
      { left: 'Inside Global', right: 'Public IP address representing an internal host to external networks' },
      { left: 'Outside Local', right: 'IP address of an external host as it appears to internal hosts' },
      { left: 'Outside Global', right: 'Actual public IP address assigned to an external host on the internet' },
    ],
    explanationTh:
      'หลักการจำคำศัพท์ NAT: คำแรก (Inside/Outside) บอก "ตำแหน่งจริงของเครื่อง" (เครื่องในบริษัทหรือเครื่องนอกอินเทอร์เน็ต) ส่วนคำหลัง (Local/Global) บอก "มุมมองที่มองเห็น" (Local = มองจากใน LAN, Global = มองจากอินเทอร์เน็ต) ดังนั้น Inside Local = Private IP เครื่องใน LAN, Inside Global = Public IP ที่แปลแล้วของเครื่องใน LAN, Outside Local = IP เครื่องภายนอกตามที่คนในเห็น และ Outside Global = Public IP จริงของเซิร์ฟเวอร์ภายนอก',
    explanationEn:
      'Inside/Outside indicates the device location; Local/Global indicates the perspective. Inside Local is the internal private IP, Inside Global is its translated public IP, Outside Local is how an external host appears inside, and Outside Global is the external host’s true public IP.',
    examTipTh:
      'ทริกจำ NAT 4 คำ: "Inside = เครื่องเรา / Outside = เครื่องเขา" และ "Local = ฝั่ง Private / Global = ฝั่ง Public"',
  },
  {
    id: 'D4-002',
    domainId: 4,
    topicTag: 'PAT / NAT Overload Troubleshooting',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'Internal users in 192.168.10.0/24 cannot access the internet through edge router EDGE-R1, and "show ip nat translations" returns empty output. Based on the running configuration shown, which command resolves the issue?',
    questionTh:
      'ผู้ใช้ภายในเครือข่าย 192.168.10.0/24 ไม่สามารถออกอินเทอร์เน็ตผ่านเราเตอร์ขอบ EDGE-R1 ได้ และคำสั่ง "show ip nat translations" ไม่แสดงรายการใดๆ จากคอนฟิกที่แสดง คำสั่งใดจะช่วยแก้ปัญหานี้?',
    cliExhibit: {
      deviceName: 'EDGE-R1',
      command: 'show running-config | include nat|interface|ip address|access-list',
      output: `interface GigabitEthernet0/0
 ip address 203.0.113.2 255.255.255.252
 ip nat outside
interface GigabitEthernet0/1
 ip address 192.168.10.1 255.255.255.0
ip nat inside source list 1 interface GigabitEthernet0/0 overload
access-list 1 permit 192.168.10.0 0.0.0.255`,
    },
    options: [
      'Configure "ip nat inside" under interface GigabitEthernet0/1',
      'Change access-list 1 to "access-list 1 permit 192.168.10.0 255.255.255.0"',
      'Replace "overload" with "static" in the NAT statement',
      'Configure "ip nat outside" under interface GigabitEthernet0/1',
    ],
    correctIndices: [0],
    explanationTh:
      'การทำ NAT/PAT บน Cisco IOS จะทำงานได้ต้องมีองค์ประกอบครบทั้ง 3 ส่วน: 1) กฎ NAT (มีครบแล้วพร้อม overload), 2) ACL จับทราฟฟิก (ACL 1 ถูกต้อง ใช้ Wildcard 0.0.0.255), 3) กำหนด "ip nat inside" และ "ip nat outside" บนอินเทอร์เฟซที่ถูกต้อง ในคอนฟิกนี้ GigabitEthernet0/1 (ฝั่ง LAN) ขาดคำสั่ง "ip nat inside" จึงไม่มีการแปล IP เกิดขึ้นเลย ตัวเลือก B ผิดเพราะ Standard ACL ต้องใช้ Wildcard Mask ไม่ใช่ Subnet Mask, ตัวเลือก C ผิดเพราะ static ใช้สำหรับ 1-to-1 ไม่ใช่ PAT สำหรับทั้งซับเน็ต และตัวเลือก D กำหนดฝั่งกลับด้าน',
    explanationEn:
      'PAT configuration requires both "ip nat outside" on the WAN interface and "ip nat inside" on the LAN interface. GigabitEthernet0/1 is missing "ip nat inside".',
    examTipTh:
      'เจอโจทย์ NAT ไม่ทำงาน + show ip nat translations ว่างเปล่า -> เช็ก 3 จุดทันที: 1) ip nat inside/outside ครบและไม่สลับฝั่ง, 2) ACL wildcard ตรงซับเน็ตจริง, 3) ใส่คีย์เวิร์ด overload สำหรับ PAT แล้วหรือยัง',
  },
  {
    id: 'D4-003',
    domainId: 4,
    topicTag: 'Static NAT',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An internal web server with private IP 192.168.10.50 must always be reachable from the internet using the dedicated public IP 203.0.113.10. Assuming NAT inside and outside interfaces are already configured, which global configuration command creates this one-to-one mapping?',
    questionTh:
      'เว็บเซิร์ฟเวอร์ภายในที่มี Private IP 192.168.10.50 ต้องสามารถเข้าถึงได้จากอินเทอร์เน็ตผ่าน Public IP 203.0.113.10 แบบคงที่ตลอดเวลา หากกำหนดอินเทอร์เฟซ NAT inside และ outside เรียบร้อยแล้ว คำสั่งระดับ Global ใดใช้สร้างการจับคู่แบบ 1-to-1 นี้?',
    options: [
      'ip nat inside source static 203.0.113.10 192.168.10.50',
      'ip nat inside source static 192.168.10.50 203.0.113.10',
      'ip nat outside source static 192.168.10.50 203.0.113.10',
      'ip nat inside source list 192.168.10.50 pool 203.0.113.10 overload',
    ],
    correctIndices: [1],
    explanationTh:
      'ไวยากรณ์ของ Static NAT คือ "ip nat inside source static <inside-local-ip> <inside-global-ip>" โดยต้องใส่ Private IP (Inside Local: 192.168.10.50) ก่อน แล้วตามด้วย Public IP (Inside Global: 203.0.113.10) ตัวเลือก A สลับลำดับ Local/Global ผิด, ตัวเลือก C ใช้ outside source ซึ่งผิดทิศทาง และตัวเลือก D เป็นไวยากรณ์ที่ไม่ถูกต้องของ PAT',
    explanationEn:
      'Static NAT uses "ip nat inside source static <inside-local> <inside-global>", mapping internal 192.168.10.50 to public 203.0.113.10.',
    examTipTh:
      'จำลำดับ IP ใน Static NAT: "ip nat inside source static <Private ก่อน> <Public ทีหลัง>" (Inside Local -> Inside Global)',
  },
  {
    id: 'D4-004',
    domainId: 4,
    topicTag: 'NTP Stratum',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'Router R1 synchronizes its system clock using the command "ntp server 198.51.100.5", where 198.51.100.5 is an authoritative Stratum 2 NTP server. Once synchronized, what NTP Stratum level will R1 advertise to downstream switches that sync to R1?',
    questionTh:
      'เราเตอร์ R1 ซิงโครไนซ์เวลาระบบด้วยคำสั่ง "ntp server 198.51.100.5" ซึ่ง 198.51.100.5 เป็นเซิร์ฟเวอร์ NTP ระดับ Stratum 2 เมื่อซิงก์สำเร็จแล้ว R1 จะประกาศตัวเองเป็น NTP ระดับ Stratum ใดให้แก่สวิตช์ปลายทางที่มาขอเวลาจาก R1?',
    options: [
      'Stratum 1',
      'Stratum 2',
      'Stratum 3',
      'Stratum 16',
    ],
    correctIndices: [2],
    explanationTh:
      'ในลำดับชั้นของ NTP (Network Time Protocol) อุปกรณ์ที่ซิงก์เวลาจากเซิร์ฟเวอร์ระดับ Stratum N จะมีระดับเป็น Stratum N + 1 เสมอ (Stratum 0 = นาฬิกาอะตอม/GPS, Stratum 1 = เซิร์ฟเวอร์ที่ต่อตรงกับ Stratum 0) ดังนั้นเมื่อ R1 ซิงก์จาก Stratum 2 ตัว R1 จะกลายเป็น Stratum 3 ส่วน Stratum 15 คือระดับต่ำสุดที่ยังเชื่อถือได้ และ Stratum 16 แปลว่า Unsynchronized (ยังไม่ซิงก์)',
    explanationEn:
      'Each NTP hop increments the stratum by 1. Synchronizing to a Stratum 2 server makes R1 a Stratum 3 NTP server. Stratum 16 indicates an unsynchronized clock.',
    examTipTh:
      'กฎ NTP Stratum: ยิ่งเลขน้อยยิ่งแม่นยำ (รับมาจาก N -> ตัวเราเป็น N+1), ใช้งานได้สูงสุด Stratum 15, และ Stratum 16 = ยังไม่ซิงก์! (พอร์ต NTP = UDP 123)',
  },
  {
    id: 'D4-005',
    domainId: 4,
    topicTag: 'DHCP Relay Agent',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'Workstations in VLAN 20 (10.1.20.0/24) must obtain IPv4 addresses from a centralized DHCP server located in VLAN 50 at 10.1.50.10. Router R1 routes between both VLANs via GigabitEthernet0/0.20 (10.1.20.1) and GigabitEthernet0/0.50 (10.1.50.1). Where and what command must be configured on R1?',
    questionTh:
      'เครื่องคอมพิวเตอร์ใน VLAN 20 (10.1.20.0/24) ต้องขอรับ IPv4 Address จากเซิร์ฟเวอร์ DHCP ส่วนกลางที่อยู่ใน VLAN 50 (10.1.50.10) โดยมีเราเตอร์ R1 ทำหน้าที่เราต์ผ่าน GigabitEthernet0/0.20 (10.1.20.1) และ GigabitEthernet0/0.50 (10.1.50.1) ต้องตั้งค่าคำสั่งใดและที่อินเทอร์เฟซไหนบน R1?',
    options: [
      'Configure "ip helper-address 10.1.50.10" under interface GigabitEthernet0/0.20',
      'Configure "ip helper-address 10.1.50.10" under interface GigabitEthernet0/0.50',
      'Configure "ip helper-address 10.1.20.1" under interface GigabitEthernet0/0.50',
      'Configure "ip dhcp relay 10.1.50.10" in global configuration mode',
    ],
    correctIndices: [0],
    explanationTh:
      'แพ็กเก็ต DHCPDISCOVER จากไคลเอนต์เป็น Layer 2/Layer 3 Broadcast (255.255.255.255) ซึ่งเราเตอร์จะไม่ส่งต่อข้ามซับเน็ตโดยค่าเริ่มต้น จึงต้องตั้งค่า "ip helper-address <IP ของ DHCP Server>" บนอินเทอร์เฟซของ "ฝั่งไคลเอนต์ที่ส่ง Broadcast เข้ามา" (GigabitEthernet0/0.20) เพื่อให้เราเตอร์แปลงเป็น Unicast ส่งต่อไปยัง 10.1.50.10 (พร้อมใส่ GIADDR = 10.1.20.1 ให้เซิร์ฟเวอร์รู้ว่าต้องแจก Pool ไหน) ตัวเลือก B และ C วางผิดฝั่ง และตัวเลือก D ไม่มีไวยากรณ์คำสั่งนี้ใน Cisco IOS',
    explanationEn:
      'Configure "ip helper-address 10.1.50.10" on the router interface receiving client DHCP broadcasts (GigabitEthernet0/0.20) so R1 relays them as unicast to the DHCP server in VLAN 50.',
    examTipTh:
      'กับดัก DHCP Relay: วาง "ip helper-address <IP เซิร์ฟเวอร์>" ที่อินเทอร์เฟซ "ฝั่ง Client" เสมอ ไม่ใช่ฝั่ง Server!',
  },
  {
    id: 'D4-006',
    domainId: 4,
    topicTag: 'DHCP DORA Process',
    type: 'multiple',
    difficulty: 'foundation',
    questionEn:
      'During the initial IPv4 DHCP address lease negotiation (DORA), which two messages are originated by the DHCP client? (Choose two.)',
    questionTh:
      'ระหว่างกระบวนการขอเช่า IPv4 Address เริ่มต้นของ DHCP (DORA) ข้อความใด 2 ชนิดที่ถูกสร้างและส่งออกจากฝั่ง DHCP Client? (เลือก 2 ข้อ)',
    options: [
      'DHCPDISCOVER',
      'DHCPOFFER',
      'DHCPREQUEST',
      'DHCPACK',
      'DHCPNAK',
    ],
    correctIndices: [0, 2],
    selectCount: 2,
    explanationTh:
      'กระบวนการ DORA สลับกันส่งระหว่าง Client และ Server: 1) DHCPDISCOVER (Client ส่งหา Server), 2) DHCPOFFER (Server เสนอ IP), 3) DHCPREQUEST (Client ส่งยืนยันขอรับ IP ที่เสนอ และแจ้ง Server อื่นว่าไม่ได้เลือก), 4) DHCPACK (Server ยืนยันการให้เช่า) ส่วน DHCPNAK ก็ส่งจาก Server เมื่อปฏิเสธคำขอ ดังนั้น Client เป็นผู้ส่ง DHCPDISCOVER และ DHCPREQUEST',
    explanationEn:
      'In DHCP DORA, the client sends DHCPDISCOVER and DHCPREQUEST, whereas the DHCP server responds with DHCPOFFER and DHCPACK (or DHCPNAK).',
    examTipTh:
      'จำ D-O-R-A สลับฝั่ง: Client ส่ง D & R (Discover, Request) / Server ตอบ O & A (Offer, Acknowledge) — Client ใช้ UDP 68, Server ใช้ UDP 67',
  },
  {
    id: 'D4-007',
    domainId: 4,
    topicTag: 'Syslog Severity Levels',
    type: 'drag-drop',
    difficulty: 'foundation',
    questionEn:
      'Match each Syslog numeric severity level on the left to its official Cisco IOS severity keyword on the right.',
    questionTh:
      'จับคู่หมายเลขระดับความรุนแรงของ Syslog ทางซ้ายให้ตรงกับชื่อระดับความรุนแรงอย่างเป็นทางการบน Cisco IOS ทางขวา',
    dragDropPairs: [
      { left: 'Level 0', right: 'Emergencies' },
      { left: 'Level 2', right: 'Critical' },
      { left: 'Level 3', right: 'Errors' },
      { left: 'Level 4', right: 'Warnings' },
      { left: 'Level 6', right: 'Informational' },
    ],
    explanationTh:
      'ระดับ Syslog 0–7 เรียงจากรุนแรงที่สุดไปน้อยที่สุด: 0 = Emergencies, 1 = Alerts, 2 = Critical, 3 = Errors, 4 = Warnings, 5 = Notifications, 6 = Informational, 7 = Debugging และเมื่อตั้งค่า "logging trap <level>" อุปกรณ์จะส่ง Log ตั้งแต่ระดับนั้นขึ้นไปจนถึง 0 (เช่น logging trap warnings จะส่งระดับ 0, 1, 2, 3 และ 4)',
    explanationEn:
      'Syslog levels 0–7 are: 0 Emergencies, 1 Alerts, 2 Critical, 3 Errors, 4 Warnings, 5 Notifications, 6 Informational, 7 Debugging.',
    examTipTh:
      'สูตรท่อง Syslog 0–7: "Every Awesome Cisco Engineer Will Need Icecream Daily" (0=Emergencies, 1=Alerts, 2=Critical, 3=Errors, 4=Warnings, 5=Notifications, 6=Informational, 7=Debugging)',
  },
  {
    id: 'D4-008',
    domainId: 4,
    topicTag: 'SNMP Versions & Operations',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A security audit requires that all network monitoring communications between Cisco devices and the Network Management System (NMS) provide both cryptographic message authentication and payload encryption. Which SNMP configuration meets this requirement?',
    questionTh:
      'การตรวจสอบด้านความปลอดภัยกำหนดให้การสื่อสารมอนิเตอร์เครือข่ายทั้งหมดระหว่างอุปกรณ์ Cisco และระบบ NMS ต้องมีทั้งการยืนยันความถูกต้องของข้อความและการเข้ารหัสข้อมูล (Encryption) การตั้งค่า SNMP ใดตรงตามข้อกำหนดนี้?',
    options: [
      'SNMPv1 with a complex read-only community string',
      'SNMPv2c with Inform messages enabled',
      'SNMPv3 configured with the authPriv security level',
      'SNMPv3 configured with the authNoPriv security level',
    ],
    correctIndices: [2],
    explanationTh:
      'SNMPv3 รองรับ Security Level 3 แบบ ได้แก่ noAuthNoPriv (ไม่ Auth ไม่เข้ารหัส), authNoPriv (มีการ Auth ด้วย MD5/SHA แต่ไม่เข้ารหัสข้อมูล) และ authPriv (มีทั้ง Authentication และ Privacy/Encryption ด้วย AES/DES) ดังนั้น "SNMPv3 authPriv" จึงตรงข้อกำหนดทั้งสองอย่าง ส่วน SNMPv1 และ SNMPv2c ส่ง Community String และข้อมูลเป็น Cleartext ทั้งหมดไม่มีการเข้ารหัส',
    explanationEn:
      'Only SNMPv3 with the "authPriv" security level provides both authentication (HMAC-MD5/SHA) and encryption (DES/3DES/AES). SNMPv1/v2c transmit community strings in plaintext, and authNoPriv lacks encryption.',
    examTipTh:
      'SNMPv3 3 ระดับ: noAuthNoPriv (ไม่มีอะไรเลย) / authNoPriv (ยืนยันตัวตนอย่างเดียว) / authPriv (ทั้งยืนยันตัวตน + เข้ารหัส AES — ปลอดภัยสุด!)',
  },
  {
    id: 'D4-009',
    domainId: 4,
    topicTag: 'QoS & DSCP / PHB',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Examine the QoS policy-map output applied outbound on WAN interface GigabitEthernet0/0. How does the router treat VoIP packets marked with DSCP EF during link congestion?',
    questionTh:
      'พิจารณาผลลัพธ์ QoS Policy-Map ที่ใช้งานขาออกบนพอร์ต WAN GigabitEthernet0/0 เราเตอร์จะจัดการแพ็กเก็ต VoIP ที่ติดมาร์ก DSCP EF อย่างไรในช่วงที่ลิงก์เกิดความคับคั่ง (Congestion)?',
    cliExhibit: {
      deviceName: 'WAN-R1',
      command: 'show policy-map interface GigabitEthernet0/0',
      output: ` GigabitEthernet0/0

  Service-policy output: WAN-QOS-POLICY

    Class-map: VOICE-TRAFFIC (match-any)
      84520 packets, 18594400 bytes
      Match: ip dscp ef (46)
      Priority: 20% (2000 kbps), burst bytes 50000
      (total drops) 0

    Class-map: CRITICAL-DATA (match-any)
      192040 packets, 241970400 bytes
      Match: ip dscp af21 (18)
      Queueing
      bandwidth 30% (3000 kbps)
      (total drops) 142`,
    },
    options: [
      'Voice packets are placed in a strict Low Latency Queue (LLQ) and serviced ahead of other queues up to 2000 kbps, while excess voice traffic is policed during congestion.',
      'Voice packets are shaped and buffered indefinitely in the default queue until congestion clears.',
      'Voice packets receive lower priority than CRITICAL-DATA because CRITICAL-DATA has 30% bandwidth.',
      'Voice packets are dropped first via WRED whenever total interface utilization exceeds 20%.',
    ],
    correctIndices: [0],
    explanationTh:
      'คำสั่ง "Priority: 20% (2000 kbps)" คือการเปิดใช้ Low Latency Queueing (LLQ) สำหรับทราฟฟิกที่ติดมาร์ก DSCP EF (Expedited Forwarding = 46) ทำให้แพ็กเก็ตเสียงถูกส่งออกก่อนคิวอื่นๆ เสมอเพื่อลด Delay และ Jitter ให้น้อยที่สุด โดยจำกัดเพดานแบนด์วิดท์ (Policing) ที่ 2000 kbps ในช่วงคับคั่งเพื่อไม่ให้ทราฟฟิกเสียงกลืนแบนด์วิดท์จนคิวอื่นอดตาย (Starvation) ตัวเลือก B ผิดเพราะ Shaping เพิ่ม Delay ไม่เหมาะกับ Voice, ตัวเลือก C ผิดเพราะ Priority Queue (LLQ) ได้รับสิทธิ์ส่งก่อน Bandwidth Queue (CBWFQ) เสมอ และตัวเลือก D ผิดเพราะ WRED ใช้กับ TCP Data ไม่ใช่ Voice',
    explanationEn:
      'The "priority" command configures Low Latency Queueing (LLQ) for DSCP EF (46) voice packets, giving strict priority forwarding up to 2000 kbps (policed during congestion) to minimize delay and jitter.',
    examTipTh:
      'QoS ที่ออกสอบบ่อย: Voice = DSCP EF (46) + LLQ ("priority") / Policing = ดรอปส่วนเกิน (ไม่มี buffer) / Shaping = เก็บเข้าคิวชะลอส่ง (ลดการ drop แต่เพิ่ม delay)',
  },
  {
    id: 'D4-010',
    domainId: 4,
    topicTag: 'SSH, TFTP & FTP',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two statements accurately compare TFTP, FTP, Telnet, and SSH in Cisco network operations? (Choose two.)',
    questionTh:
      'ข้อความใด 2 ข้อเปรียบเทียบ TFTP, FTP, Telnet และ SSH ในการปฏิบัติงานเครือข่าย Cisco ได้อย่างถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'TFTP uses UDP port 69, requires no user authentication, and is commonly used for simple IOS backups on trusted local networks.',
      'FTP uses TCP ports 20 and 21 to provide reliable file transfer with username/password authentication.',
      'Telnet encrypts all CLI management sessions using AES-256 over TCP port 23.',
      'SSH uses UDP port 22 for fast, connectionless remote device administration.',
      'TFTP encrypts firmware images automatically using TLS before transmitting them.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ TFTP ใช้ UDP 69 ไม่มีระบบยืนยันตัวตน เบาและเรียบง่าย เหมาะสำหรับเครือข่ายภายในที่เชื่อถือได้ ตัวเลือก B ถูกต้องเพราะ FTP ใช้ TCP 21 (Control) และ TCP 20 (Data) ให้การส่งไฟล์ที่เชื่อถือได้พร้อม Username/Password ตัวเลือก C ผิดเพราะ Telnet (TCP 23) ส่งทุกอย่างรวมถึงรหัสผ่านเป็น Cleartext, ตัวเลือก D ผิดเพราะ SSH ใช้ TCP 22 ไม่ใช่ UDP และตัวเลือก E ผิดเพราะ TFTP ไม่มีการเข้ารหัส (ถ้าต้องการโอนไฟล์แบบเข้ารหัสต้องใช้ SCP หรือ SFTP ผ่าน SSH)',
    explanationEn:
      'TFTP operates over UDP 69 without authentication or encryption, while FTP uses TCP ports 20/21 with authentication and reliable delivery. Telnet is plaintext (TCP 23), and SSH runs over TCP 22.',
    examTipTh:
      'จำให้แม่น: TFTP = UDP 69 (No Auth, No Encrypt) / FTP = TCP 20-21 (Auth, No Encrypt) / Telnet = TCP 23 (Cleartext) / SSH = TCP 22 (Encrypted)',
  },
];
