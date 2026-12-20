import type { ExamQuestion } from '../../types';

export const DOMAIN5_QUESTIONS: ExamQuestion[] = [
  {
    id: 'D5-001',
    domainId: 5,
    topicTag: 'Security Concepts',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'An attacker sends a crafted email impersonating the company CFO to trick an accounting employee into entering corporate VPN credentials on a lookalike website. Which term best describes this attack technique?',
    questionTh:
      'ผู้โจมตีส่งอีเมลปลอมตัวเป็นประธานเจ้าหน้าที่ฝ่ายการเงิน (CFO) เพื่อหลอกให้พนักงานบัญชีกรอกชื่อผู้ใช้และรหัสผ่าน VPN ของบริษัทบนเว็บไซต์ปลอมที่หน้าตาคล้ายของจริง คำศัพท์ใดอธิบายเทคนิคการโจมตีนี้ได้ตรงที่สุด?',
    options: [
      'Distributed Denial of Service (DDoS)',
      'Spear phishing (social engineering)',
      'VLAN hopping',
      'Brute-force password cracking',
    ],
    correctIndices: [1],
    explanationTh:
      'Spear Phishing เป็นรูปแบบหนึ่งของ Social Engineering ที่มุ่งเป้าเจาะจงไปยังบุคคลหรือแผนกเฉพาะ (เช่น ฝ่ายบัญชี โดยแอบอ้างผู้บริหารระดับสูง) เพื่อหลอกขโมยข้อมูลรับรอง (Credentials) ตัวเลือก A (DDoS) คือการยิงทราฟฟิกท่วมระบบให้ล่ม, ตัวเลือก C (VLAN hopping) คือการโจมตีระดับ Layer 2 บนสวิตช์ และตัวเลือก D (Brute-force) คือการสุ่มเดารหัสผ่านด้วยโปรแกรมอัตโนมัติ',
    explanationEn:
      'Targeted emails impersonating executives to steal credentials from specific employees represent spear phishing, a form of social engineering.',
    examTipTh:
      'แยกคำศัพท์ Security ให้ชัด: Phishing = หว่านแหทั่วไป / Spear Phishing = เจาะจงเป้าหมาย / Whaling = เล็งผู้บริหารระดับสูง (C-Level) / Vulnerability = ช่องโหว่ / Exploit = โค้ดที่ใช้เจาะช่องโหว่',
  },
  {
    id: 'D5-002',
    domainId: 5,
    topicTag: 'AAA & TACACS+ vs RADIUS',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A network security team needs centralized AAA for device administration (SSH CLI access to Cisco routers and switches) with per-command authorization and full packet payload encryption. Which protocol should be deployed?',
    questionTh:
      'ทีมความปลอดภัยเครือข่ายต้องการระบบ AAA ส่วนกลางสำหรับการบริหารจัดการอุปกรณ์ (เข้า SSH CLI ของเราเตอร์และสวิตช์ Cisco) โดยต้องจำกัดสิทธิ์ได้ละเอียดระดับรายคำสั่ง (Per-command Authorization) และเข้ารหัส Payload ของแพ็กเก็ตทั้งหมด ควรเลือกใช้โปรโตคอลใด?',
    options: [
      'RADIUS over UDP ports 1812 and 1813',
      'TACACS+ over TCP port 49',
      'SNMPv3 over UDP port 161',
      'Syslog over UDP port 514',
    ],
    correctIndices: [1],
    explanationTh:
      'TACACS+ (Cisco protocol) ใช้ TCP port 49, เข้ารหัส "ทั้ง Payload ของแพ็กเก็ต" (ไม่ใช่แค่รหัสผ่าน) และแยกฟังก์ชัน Authentication, Authorization และ Accounting ออกจากกันอย่างอิสระ ทำให้สามารถทำ Per-command Authorization (กำหนดว่าแอดมินคนไหนรันคำสั่ง CLI อะไรได้บ้าง) จึงเหมาะที่สุดสำหรับ Device Administration ส่วน RADIUS ใช้ UDP 1812/1813, เข้ารหัสเฉพาะฟิลด์ Password และรวม Auth+Authz ไว้ด้วยกัน (เหมาะสำหรับ 802.1X Network Access มากกว่า) ตัวเลือก C และ D ไม่ใช่โปรโตคอล AAA',
    explanationEn:
      'TACACS+ runs over TCP 49, encrypts the entire packet body, and separates authentication, authorization, and accounting—enabling granular per-command CLI authorization for device administration.',
    examTipTh:
      'เปรียบเทียบออกสอบชัวร์: TACACS+ = TCP 49, เข้ารหัสทั้งก้อน, แยก A-A-A, เหมาะกับ Device Admin (CLI) / RADIUS = UDP 1812-1813, เข้ารหัสเฉพาะ Password, รวม Auth+Authz, เหมาะกับ 802.1X/Wi-Fi',
  },
  {
    id: 'D5-003',
    domainId: 5,
    topicTag: 'SSH Configuration',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A newly unboxed Cisco router has its default hostname "Router". When an administrator tries to run "crypto key generate rsa modulus 2048" to enable SSHv2, the command is rejected. What two prerequisites must be configured first?',
    questionTh:
      'เราเตอร์ Cisco เครื่องใหม่ยังมี Hostname ค่าเริ่มต้นเป็น "Router" เมื่อผู้ดูแลระบบพยายามสั่ง "crypto key generate rsa modulus 2048" เพื่อเปิดใช้ SSHv2 เราเตอร์กลับปฏิเสธคำสั่ง ต้องตั้งค่าเงื่อนไขเบื้องต้น 2 อย่างใดก่อน?',
    options: [
      'A non-default hostname and an "ip domain-name"',
      'An "enable secret" password and a loopback interface IP',
      'An extended ACL and "service password-encryption"',
      'An NTP server and "transport input telnet"',
    ],
    correctIndices: [0],
    explanationTh:
      'Cisco IOS ใช้ชื่ออุปกรณ์ (Hostname ที่ไม่ใช่ค่าเริ่มต้น "Router"/"Switch") ร่วมกับ Domain Name ("ip domain-name <name>") เพื่อสร้างชื่อคู่กุญแจ RSA (FQDN) หากยังไม่ได้เปลี่ยน Hostname หรือยังไม่ได้ตั้ง ip domain-name คำสั่ง "crypto key generate rsa" จะแจ้ง Error และสร้างคีย์ไม่ได้ ส่วนตัวเลือก B, C และ D ไม่ใช่เงื่อนไขบังคับก่อนรันคำสั่งสร้าง RSA key',
    explanationEn:
      'Generating RSA keys on Cisco IOS requires both a non-default hostname and an "ip domain-name" so IOS can construct the key pair FQDN.',
    examTipTh:
      'เช็กลิสต์เปิด SSHv2 บน Cisco IOS: 1) hostname, 2) ip domain-name, 3) crypto key generate rsa modulus 2048, 4) ip ssh version 2, 5) username ... secret ..., 6) line vty 0 4 -> login local + transport input ssh',
  },
  {
    id: 'D5-004',
    domainId: 5,
    topicTag: 'Extended ACL Evaluation',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'Extended IP access list 110 is applied inbound on R1 GigabitEthernet0/0 ("ip access-group 110 in"). Based on the output below, what happens to an HTTPS packet (TCP port 443) sent from source 192.168.10.25 to destination 10.1.2.50?',
    questionTh:
      'Extended IP Access List 110 ถูกนำไปใช้งานขาเข้า (Inbound) บนพอร์ต GigabitEthernet0/0 ของ R1 ("ip access-group 110 in") จากผลลัพธ์ด้านล่าง จะเกิดอะไรขึ้นกับแพ็กเก็ต HTTPS (TCP port 443) ที่ส่งจากต้นทาง 192.168.10.25 ไปยังปลายทาง 10.1.2.50?',
    cliExhibit: {
      deviceName: 'R1',
      command: 'show access-lists 110',
      output: `Extended IP access list 110
    10 deny tcp 192.168.10.0 0.0.0.15 host 10.1.2.50 eq 443
    20 permit tcp 192.168.10.0 0.0.0.31 host 10.1.2.50 eq 443
    30 deny ip any host 10.1.2.50
    40 permit ip any any`,
    },
    options: [
      'Denied by sequence 10',
      'Permitted by sequence 20',
      'Denied by sequence 30',
      'Denied by the implicit deny any at the end of the ACL',
    ],
    correctIndices: [1],
    explanationTh:
      'ACL ประมวลผลจากบนลงล่างและหยุดทันทีที่ตรงเงื่อนไขแรก (Top-Down First-Match): 1) ตรวจ Sequence 10: 192.168.10.0 0.0.0.15 ครอบคลุมช่วง .0 ถึง .15 ดังนั้น 192.168.10.25 ไม่ตรงเงื่อนไขนี้; 2) ตรวจ Sequence 20: 192.168.10.0 0.0.0.31 ครอบคลุมช่วง .0 ถึง .31 ซึ่ง 192.168.10.25 อยู่ในช่วงนี้ และปลายทาง 10.1.2.50 พอร์ต TCP 443 ตรงเป๊ะ จึงถูก "Permitted by sequence 20" และหยุดตรวจสอบทันที ไม่ลงไปตรวจ Sequence 30 หรือ Implicit Deny',
    explanationEn:
      'ACLs evaluate top-down and stop at the first match. Sequence 10 matches 192.168.10.0–.15 (does not match .25). Sequence 20 matches 192.168.10.0–.31 to host 10.1.2.50 TCP 443, so the packet is permitted.',
    examTipTh:
      'ไล่ ACL ทีละบรรทัดจากบนลงล่างเสมอ: Wildcard 0.0.0.15 = .0–.15 / Wildcard 0.0.0.31 = .0–.31 — เจอบรรทัดที่ตรงเมื่อไหร่ "หยุดทันที"!',
  },
  {
    id: 'D5-005',
    domainId: 5,
    topicTag: 'ACL Placement Best Practices',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'According to Cisco best practices, where should Standard IPv4 ACLs and Extended IPv4 ACLs generally be placed in a routed network?',
    questionTh:
      'ตามแนวทางปฏิบัติที่ดีที่สุด (Best Practices) ของ Cisco ควรวาง Standard IPv4 ACL และ Extended IPv4 ACL ไว้ที่ตำแหน่งใดในเครือข่าย?',
    options: [
      'Standard ACLs closest to the source; Extended ACLs closest to the destination.',
      'Standard ACLs closest to the destination; Extended ACLs closest to the source.',
      'Both Standard and Extended ACLs must always be applied outbound on the core router.',
      'Standard ACLs can only be applied to VTY lines and never to routed interfaces.',
    ],
    correctIndices: [1],
    explanationTh:
      'Standard ACL (หมายเลข 1–99, 1300–1999) กรองได้เฉพาะ "Source IP Address" เท่านั้น หากวางใกล้ต้นทางอาจเผลอบล็อกการเข้าถึงปลายทางอื่นทั้งหมดของโฮสต์นั้น จึงควรวาง "ใกล้ปลายทางมากที่สุด (Closest to the Destination)" ส่วน Extended ACL (หมายเลข 100–199, 2000–2699) ระบุได้ทั้ง Source IP, Destination IP, Protocol และ Port จึงควรวาง "ใกล้ต้นทางมากที่สุด (Closest to the Source)" เพื่อดรอปทราฟฟิกที่ไม่ต้องการตั้งแต่แรกไม่ให้เปลืองแบนด์วิดท์ข้ามเครือข่าย ตัวเลือก A สลับกันผิด, ตัวเลือก C และ D ไม่ถูกต้อง',
    explanationEn:
      'Standard ACLs filter only on source IP and should be placed close to the destination to avoid unintentionally blocking other destinations. Extended ACLs filter specifically and should be placed close to the source to drop unwanted traffic early.',
    examTipTh:
      'ท่องจำ ACL Placement: "Standard = ใกล้ Destination (ดูแค่ Source IP)" / "Extended = ใกล้ Source (ดรอปไวไม่เปลือง Bandwidth)"',
  },
  {
    id: 'D5-006',
    domainId: 5,
    topicTag: 'ACL Wildcard Math',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'An administrator needs a single ACL entry to match all IP addresses in the contiguous range 172.16.32.0 through 172.16.39.255. Which network address and wildcard mask pair accurately matches only this range?',
    questionTh:
      'ผู้ดูแลระบบต้องการเขียนกฎ ACL เพียงบรรทัดเดียวเพื่อจับคู่ IP Address ทั้งหมดในช่วง 172.16.32.0 ถึง 172.16.39.255 คู่ Network Address และ Wildcard Mask ใดตรงกับช่วงนี้พอดี?',
    options: [
      '172.16.32.0 0.0.3.255',
      '172.16.32.0 0.0.7.255',
      '172.16.32.0 0.0.8.255',
      '172.16.32.0 0.0.15.255',
    ],
    correctIndices: [1],
    explanationTh:
      'ช่วง 172.16.32.0 ถึง 172.16.39.255 ครอบคลุม Octet ที่ 3 ทั้งหมด 8 ค่า (32, 33, 34, 35, 36, 37, 38, 39) ซึ่งเทียบเท่า Prefix /21 (Subnet Mask 255.255.248.0) คำนวณ Wildcard Mask โดยนำ 255.255.255.255 ลบด้วย 255.255.248.0 ได้ 0.0.7.255 (และตรวจกลับ: 32 + 7 = 39 พอดี!) ตัวเลือก A ตรงกับ .32–.35 เท่านั้น, ตัวเลือก C (0.0.8.255) ไม่ใช่ Wildcard ต่อเนื่อง (เลข 8 = 00001000 จะจับแค่ 32 กับ 40) และตัวเลือก D ตรงกับ .32–.47 ซึ่งกว้างเกินไป',
    explanationEn:
      'The range 172.16.32.0–172.16.39.255 spans 8 contiguous /24 blocks (/21, mask 255.255.248.0). Subtracting from 255.255.255.255 yields wildcard mask 0.0.7.255.',
    examTipTh:
      'สูตรหา Wildcard ของช่วงต่อเนื่อง: เอาเลขสุดท้ายลบเลขเริ่มต้น (39 - 32 = 7) และเช็กว่าเลขเริ่มต้น (32) หารด้วยขนาดบล็อก (8) ลงตัวหรือไม่ -> ได้ 0.0.7.255 ทันที!',
  },
  {
    id: 'D5-007',
    domainId: 5,
    topicTag: 'Port Security Troubleshooting',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'A user connected an unauthorized mini-switch to FastEthernet0/5 on SW1, and their workstation immediately lost network connectivity. Based on the CLI output below, what happened and how should the administrator restore the port after removing the unauthorized device?',
    questionTh:
      'ผู้ใช้งานนำสวิตช์ขนาดเล็กที่ไม่ได้รับอนุญาตมาเสียบเข้าพอร์ต FastEthernet0/5 บน SW1 ทำให้เครื่องคอมพิวเตอร์หลุดจากเครือข่ายทันที จากผลลัพธ์ CLI ด้านล่าง เกิดอะไรขึ้นและผู้ดูแลระบบควรคืนสถานะพอร์ตอย่างไรหลังจากถอดอุปกรณ์ที่ไม่ได้รับอนุญาตออกแล้ว?',
    cliExhibit: {
      deviceName: 'SW1',
      command: 'show port-security interface FastEthernet0/5',
      output: `Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Aging Time                 : 0 mins
Aging Type                 : Absolute
SecureStatic Address Aging : Disabled
Maximum MAC Addresses      : 2
Total MAC Addresses        : 2
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 2
Last Source Address:Vlan   : 0050.7966.6809:10
Security Violation Count   : 1`,
    },
    options: [
      'A third MAC address triggered a Shutdown violation placing Fa0/5 in err-disabled state; issue "shutdown" followed by "no shutdown" on Fa0/5.',
      'The port exceeded its aging timer; issue "clear port-security all" to bring the port back up automatically.',
      'The violation mode dropped only the third MAC silently while keeping the port up; no recovery action is needed.',
      'Sticky MAC addresses cannot exceed 1 per port; disable sticky learning and reload the switch.',
    ],
    correctIndices: [0],
    explanationTh:
      'จากผลลัพธ์: "Maximum MAC Addresses: 2", "Total MAC Addresses: 2" และเมื่อมี MAC ที่ 3 (0050.7966.6809) เข้ามา ทำให้เกิด "Security Violation Count: 1" เนื่องจาก Violation Mode เป็น "Shutdown" (ค่าเริ่มต้น) พอร์ตจึงเข้าสู่สถานะ "Secure-shutdown" (err-disabled) วิธีแก้หลังจากถอดอุปกรณ์เถื่อนออกคือเข้าไปใน interface FastEthernet0/5 แล้วพิมพ์ "shutdown" ตามด้วย "no shutdown" (หรือตั้ง errdisable recovery cause psecure-violation) ตัวเลือก B, C และ D ผิดทั้งหมด',
    explanationEn:
      'A third MAC address (0050.7966.6809) violated the maximum of 2 MACs under Shutdown mode, placing Fa0/5 in Secure-shutdown (err-disabled). After removing the rogue device, bounce the port with "shutdown" then "no shutdown".',
    examTipTh:
      'เห็น "Port Status : Secure-shutdown" = พอร์ตติด err-disabled! กู้คืนด้วย "shutdown" แล้วตามด้วย "no shutdown" (แค่ no shutdown อย่างเดียวไม่หาย!)',
  },
  {
    id: 'D5-008',
    domainId: 5,
    topicTag: 'Layer 2 Security Features',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each Cisco Catalyst Layer 2 security feature on the left to the primary attack or threat it mitigates on the right.',
    questionTh:
      'จับคู่ฟีเจอร์ความปลอดภัยระดับ Layer 2 บน Cisco Switch ทางซ้ายให้ตรงกับภัยคุกคามหรือการโจมตีหลักที่ฟีเจอร์นั้นป้องกันทางขวา',
    dragDropPairs: [
      { left: 'Port Security', right: 'MAC address flooding (CAM table overflow) and unauthorized device access' },
      { left: 'DHCP Snooping', right: 'Rogue DHCP servers issuing fake gateways and DNS settings' },
      { left: 'Dynamic ARP Inspection (DAI)', right: 'ARP spoofing and Layer 2 man-in-the-middle attacks' },
      { left: 'BPDU Guard', right: 'Unauthorized switches connected to access ports disrupting STP' },
    ],
    explanationTh:
      '4 ฟีเจอร์หลักของ Layer 2 Security ใน CCNA: Port Security จำกัดจำนวนและตรวจสอบ MAC Address ป้องกัน MAC Flooding (CAM table overflow); DHCP Snooping บล็อกข้อความ DHCPOFFER/DHCPACK จากพอร์ต Untrusted ป้องกัน Rogue DHCP Server; Dynamic ARP Inspection (DAI) ตรวจความถูกต้องของแพ็กเก็ต ARP เทียบกับ DHCP Snooping Binding Table ป้องกัน ARP Spoofing/MITM; และ BPDU Guard ปิดพอร์ต Access ทันทีเมื่อได้รับ BPDU ป้องกันสวิตช์เถื่อนป่วน STP',
    explanationEn:
      'Port Security mitigates MAC flooding, DHCP Snooping blocks rogue DHCP servers, DAI stops ARP spoofing/MITM attacks, and BPDU Guard protects STP from unauthorized switches on access ports.',
    examTipTh:
      'จำความเชื่อมโยงสำคัญ: DAI ต้องอาศัยตาราง DHCP Snooping Binding Database! ดังนั้นมักต้องเปิด DHCP Snooping ก่อนเปิด DAI เสมอ',
  },
  {
    id: 'D5-009',
    domainId: 5,
    topicTag: 'DHCP Snooping',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An administrator enables DHCP Snooping globally ("ip dhcp snooping") and for VLAN 10 ("ip dhcp snooping vlan 10") on access switch SW1. The legitimate corporate DHCP server is reachable via uplink trunk GigabitEthernet0/1, while users connect to Fa0/1–24. What additional interface configuration is required so legitimate DHCP leases succeed while rogue DHCP servers on user ports are blocked?',
    questionTh:
      'ผู้ดูแลระบบเปิดใช้งาน DHCP Snooping ระดับ Global ("ip dhcp snooping") และบน VLAN 10 ("ip dhcp snooping vlan 10") บนสวิตช์ SW1 โดยเซิร์ฟเวอร์ DHCP จริงของบริษัทเชื่อมต่อผ่านลิงก์ขาขึ้น GigabitEthernet0/1 ส่วนผู้ใช้งานต่อที่พอร์ต Fa0/1–24 ต้องตั้งค่าเพิ่มเติมที่อินเทอร์เฟซใดเพื่อให้แจก IP จริงได้ปกติและบล็อก Rogue DHCP บนพอร์ตผู้ใช้?',
    options: [
      'Configure "ip dhcp snooping trust" on GigabitEthernet0/1 only.',
      'Configure "ip dhcp snooping trust" on Fa0/1–24 and leave GigabitEthernet0/1 untrusted.',
      'Configure "ip dhcp snooping untrust" on Fa0/1–24 because all ports default to trusted.',
      'Configure "ip dhcp snooping limit rate 0" on GigabitEthernet0/1.',
    ],
    correctIndices: [0],
    explanationTh:
      'เมื่อเปิดใช้งาน DHCP Snooping พอร์ตทั้งหมดบนสวิตช์จะกลายเป็น "Untrusted" โดยอัตโนมัติ (ไม่อนุญาตให้มี DHCPOFFER/DHCPACK วิ่งเข้ามา) ดังนั้นผู้ดูแลต้องสั่ง "ip dhcp snooping trust" เฉพาะบนพอร์ตที่เชื่อมต่อไปยัง DHCP Server ที่ถูกต้อง (GigabitEthernet0/1) เท่านั้น ส่วนพอร์ตผู้ใช้ Fa0/1–24 ปล่อยเป็น Untrusted ไว้ตามค่าเริ่มต้น ตัวเลือก B สลับฝั่งผิด, ตัวเลือก C ผิดเพราะค่าเริ่มต้นคือ Untrusted อยู่แล้ว และตัวเลือก D จะบล็อก DHCP บนพอร์ตขาขึ้นทั้งหมด',
    explanationEn:
      'All switch ports default to untrusted once DHCP Snooping is enabled. Only uplinks toward legitimate DHCP servers (Gi0/1) should be configured with "ip dhcp snooping trust".',
    examTipTh:
      'กฎ DHCP Snooping: เปิดปุ๊บ "ทุกพอร์ตเป็น Untrusted โดยอัตโนมัติ" -> สั่ง "ip dhcp snooping trust" เฉพาะพอร์ตที่ชี้ไปหา DHCP Server จริง (Uplink) เท่านั้น!',
  },
  {
    id: 'D5-010',
    domainId: 5,
    topicTag: 'Dynamic ARP Inspection (DAI)',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Dynamic ARP Inspection (DAI) is enabled on VLAN 10 on switch SW1, where Fa0/3 is an untrusted access port. Based on the DHCP Snooping binding table shown below, what action does SW1 take if a host on Fa0/3 sends an ARP reply claiming IP 10.10.10.1 belongs to MAC 0011.2233.4455?',
    questionTh:
      'เปิดใช้งาน Dynamic ARP Inspection (DAI) สำหรับ VLAN 10 บนสวิตช์ SW1 โดยพอร์ต Fa0/3 เป็นพอร์ต Untrusted จากตาราง DHCP Snooping Binding ด้านล่าง SW1 จะดำเนินการอย่างไรหากเครื่องบนพอร์ต Fa0/3 ส่ง ARP Reply อ้างว่า IP 10.10.10.1 เป็นของ MAC 0011.2233.4455?',
    cliExhibit: {
      deviceName: 'SW1',
      command: 'show ip dhcp snooping binding',
      output: `MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
00:11:22:33:44:55   10.10.10.25      86310       dhcp-snooping   10   FastEthernet0/3
AA:BB:CC:DD:EE:01   10.10.10.26      85940       dhcp-snooping   10   FastEthernet0/4
Total number of bindings: 2`,
    },
    options: [
      'SW1 forwards the ARP reply normally because MAC 00:11:22:33:44:55 is present on Fa0/3.',
      'SW1 drops and logs the ARP packet because the IP-to-MAC binding (10.10.10.1 -> 00:11:22:33:44:55) does not match the DHCP Snooping binding table.',
      'SW1 updates the DHCP Snooping binding table to replace 10.10.10.25 with 10.10.10.1.',
      'SW1 converts Fa0/3 into a trusted DAI port automatically.',
    ],
    correctIndices: [1],
    explanationTh:
      'Dynamic ARP Inspection (DAI) ตรวจสอบแพ็กเก็ต ARP บนพอร์ต Untrusted ทุกใบเทียบกับตาราง DHCP Snooping Binding (และ ARP ACL สำหรับเครื่อง Static IP) ในตารางระบุว่า MAC 00:11:22:33:44:55 บน Fa0/3 ได้รับ IP 10.10.10.25 ไม่ใช่ 10.10.10.1 (ซึ่งน่าจะเป็น Gateway ที่ผู้โจมตีกำลังทำ ARP Poisoning) ดังนั้น SW1 จึงดรอปแพ็กเก็ต ARP ปลอมนี้และบันทึก Log ทันที ตัวเลือก A, C และ D ผิดหลักการทำงานของ DAI',
    explanationEn:
      'DAI intercepts ARP packets on untrusted ports and validates the IP-to-MAC-to-Port mapping against the DHCP Snooping binding database. Because 00:11:22:33:44:55 is bound to 10.10.10.25—not 10.10.10.1—SW1 drops and logs the spoofed ARP packet.',
    examTipTh:
      'DAI ตรวจทั้ง 4 ค่าให้ตรงตาราง Binding: MAC + IP + VLAN + Interface (และสำหรับโฮสต์ที่ใช้ Static IP ไม่มีใน DHCP Binding ต้องสร้าง ARP ACL ช่วย)',
  },
  {
    id: 'D5-011',
    domainId: 5,
    topicTag: 'Site-to-Site & Remote Access VPN',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'An organization has 500 traveling sales representatives who need encrypted access to internal corporate applications from laptops using a VPN client over hotel and airport Wi-Fi. Which VPN type is most appropriate?',
    questionTh:
      'องค์กรมีพนักงานขายภาคสนาม 500 คนที่ต้องเชื่อมต่อแบบเข้ารหัสเข้าสู่แอปพลิเคชันภายในบริษัทจากโน้ตบุ๊กผ่านซอฟต์แวร์ VPN Client บน Wi-Fi ของโรงแรมและสนามบิน ควรเลือกใช้ VPN ประเภทใด?',
    options: [
      'Site-to-Site IPsec VPN',
      'Remote-Access VPN (TLS/SSL or IPsec client)',
      'GRE unencrypted tunnel',
      'MPLS Layer 2 point-to-point pseudowire',
    ],
    correctIndices: [1],
    explanationTh:
      'Remote-Access VPN (เช่น Cisco Secure Client / AnyConnect ที่ใช้ TLS/SSL หรือ IPsec) ออกแบบมาเพื่อรองรับผู้ใช้รายบุคคลที่เคลื่อนที่ไปตามสถานที่ต่างๆ (Dynamic IP) ให้เชื่อมต่อเข้ามาที่ VPN Headend/Firewall ขององค์กรอย่างปลอดภัย ตัวเลือก A (Site-to-Site IPsec VPN) ใช้เชื่อมระหว่างเราเตอร์/ไฟร์วอลล์ของสำนักงานสาขากับสำนักงานใหญ่แบบถาวร, ตัวเลือก C (GRE เปล่า) ไม่มีการเข้ารหัสข้อมูล และตัวเลือก D เป็นบริการ WAN ของผู้ให้บริการสำหรับเชื่อมไซต์ถาวร',
    explanationEn:
      'Remote-Access VPNs (TLS/SSL or IPsec client-based) provide encrypted connectivity for individual mobile users connecting from untrusted networks. Site-to-site VPNs link fixed branch networks.',
    examTipTh:
      'แยก 2 แบบ VPN หลัก: เชื่อมสาขากับ HQ (Router/Firewall <-> Router/Firewall) = Site-to-Site IPsec / พนักงาน Work-from-anywhere (Laptop <-> Firewall) = Remote-Access VPN (SSL/TLS หรือ IPsec)',
  },
  {
    id: 'D5-012',
    domainId: 5,
    topicTag: 'WPA2 vs WPA3 Wireless Security',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two security improvements were introduced by WPA3-Personal compared to WPA2-Personal? (Choose two.)',
    questionTh:
      'การปรับปรุงด้านความปลอดภัยใด 2 ข้อที่ถูกเพิ่มเข้ามาใน WPA3-Personal เมื่อเทียบกับ WPA2-Personal? (เลือก 2 ข้อ)',
    options: [
      'Replaces the 4-way PSK handshake with Simultaneous Authentication of Equals (SAE) to resist offline dictionary attacks.',
      'Provides Forward Secrecy so captured traffic cannot be decrypted even if the passphrase is later compromised.',
      'Replaces AES encryption with TKIP for backward compatibility with legacy 802.11b devices.',
      'Eliminates Protected Management Frames (802.11w) to reduce wireless latency.',
      'Allows open guest networks to transmit all client data completely unencrypted without OWE.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'WPA3-Personal แก้จุดอ่อนสำคัญของ WPA2-PSK ด้วย: 1) ใช้ Simultaneous Authentication of Equals (SAE — Dragonfly handshake) แทน 4-way PSK handshake ทำให้ดักจับแพ็กเก็ตไปทำ Offline Dictionary Attack ไม่ได้; 2) ให้คุณสมบัติ Forward Secrecy (แม้วันหลังรหัสผ่านหลุดก็ถอดรหัสข้อมูลที่ดักไว้ก่อนหน้าไม่ได้); และ 3) บังคับใช้ Protected Management Frames (PMF / 802.11w) เพื่อกัน Deauthentication Attack ตัวเลือก C ผิดเพราะ TKIP ถูกยกเลิกไปแล้ว, ตัวเลือก D ผิดเพราะ WPA3 บังคับเปิด PMF และตัวเลือก E ผิดเพราะเครือข่ายเปิดยุค WPA3 ใช้ OWE (Opportunistic Wireless Encryption) เพื่อเข้ารหัสข้อมูล',
    explanationEn:
      'WPA3-Personal introduces SAE (defeating offline dictionary attacks), Forward Secrecy, and mandatory Protected Management Frames (802.11w). TKIP is deprecated.',
    examTipTh:
      'จำคีย์เวิร์ด WPA3-Personal: SAE (กัน Offline Dictionary) + Forward Secrecy + Mandatory PMF (802.11w) — ส่วน Open Wi-Fi ยุคใหม่ใช้ OWE',
  },
  {
    id: 'D5-013',
    domainId: 5,
    topicTag: 'Wireless Security Protocols',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each wireless security standard on the left to its primary cryptographic characteristic on the right.',
    questionTh:
      'จับคู่มาตรฐานความปลอดภัยเครือข่ายไร้สายทางซ้ายให้ตรงกับลักษณะการเข้ารหัสหลักทางขวา',
    dragDropPairs: [
      { left: 'WEP', right: 'Legacy RC4 cipher with weak 24-bit IVs and static keys' },
      { left: 'WPA', right: 'Transitional TKIP encryption with MIC built for legacy WEP hardware' },
      { left: 'WPA2', right: 'Mandatory AES-CCMP encryption using PSK or 802.1X authentication' },
      { left: 'WPA3', right: 'SAE handshake, Forward Secrecy, and mandatory Protected Management Frames' },
    ],
    explanationTh:
      'วิวัฒนาการความปลอดภัย Wi-Fi: WEP ใช้ RC4 และ 24-bit IV ที่อ่อนแอมากถูกเจาะได้ในไม่กี่นาที; WPA ใช้ TKIP (ยังอิง RC4 แต่เปลี่ยนคีย์ทุกแพ็กเก็ต + เพิ่ม MIC) เป็นรุ่นเปลี่ยนผ่านสำหรับฮาร์ดแวร์เก่า; WPA2 บังคับใช้ AES-CCMP ที่แข็งแกร่งทั้งแบบ Personal (PSK) และ Enterprise (802.1X); และ WPA3 ยกระดับด้วย SAE, Forward Secrecy, PMF บังคับ และ AES-GCMP-256 (ใน WPA3-Enterprise 192-bit)',
    explanationEn:
      'WEP used weak RC4/24-bit IVs, WPA introduced transitional TKIP, WPA2 mandated AES-CCMP, and WPA3 added SAE, Forward Secrecy, and mandatory PMF (802.11w).',
    examTipTh:
      'เรียงจากเก่าไปใหม่: WEP (RC4) -> WPA (TKIP) -> WPA2 (AES-CCMP) -> WPA3 (SAE + PMF + Forward Secrecy)',
  },
  {
    id: 'D5-014',
    domainId: 5,
    topicTag: 'Password Hardening & Privilege',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'An administrator is hardening local CLI authentication on Cisco IOS routers. Which two statements about Cisco IOS password protection commands are accurate? (Choose two.)',
    questionTh:
      'ผู้ดูแลระบบกำลังเสริมความปลอดภัยการยืนยันตัวตน CLI บนเราเตอร์ Cisco IOS ข้อความใด 2 ข้อเกี่ยวกับคำสั่งป้องกันรหัสผ่านบน Cisco IOS ถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      '"enable secret" stores a strong one-way cryptographic hash (Type 5/8/9) and takes precedence over "enable password" if both are configured.',
      '"service password-encryption" applies strong AES-256 encryption that cannot be reversed.',
      '"security passwords min-length 12" enforces a minimum character length for newly created passwords on the router.',
      '"enable password" always overrides "enable secret" during Privileged EXEC authentication.',
      '"username admin password cisco" automatically hashes the password using scrypt (Type 9).',
    ],
    correctIndices: [0, 2],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ "enable secret" เข้ารหัสแบบ One-way Hash (Type 5 MD5 หรือ Type 8/9 PBKDF2/scrypt ใน IOS รุ่นใหม่) และจะถูกใช้งานก่อน "enable password" เสมอหากตั้งไว้ทั้งคู่ ตัวเลือก C ถูกต้องเพราะ "security passwords min-length 12" บังคับความยาวขั้นต่ำสำหรับรหัสผ่านที่จะสร้างใหม่ ตัวเลือก B ผิดเพราะ "service password-encryption" ใช้เพียง Type 7 (Vigenère obfuscation) ที่ถอดรหัสย้อนกลับได้ง่ายมาก, ตัวเลือก D สลับลำดับความสำคัญผิด และตัวเลือก E ผิดเพราะต้องใช้คีย์เวิร์ด "secret" ("username admin secret ...") ไม่ใช่ "password"',
    explanationEn:
      '"enable secret" uses a strong one-way hash and overrides "enable password", while "security passwords min-length" enforces minimum length on new passwords. "service password-encryption" only applies easily reversible Type 7 obfuscation.',
    examTipTh:
      'จำระดับความแรงของ Password Type บน Cisco IOS: Type 0 = Cleartext / Type 7 (service password-encryption) = แค่พรางตา ถอดรหัสได้ใน 1 วินาที! / Type 5, 8, 9 (secret) = Hash จริง ปลอดภัยกว่ามาก',
  },
  {
    id: 'D5-015',
    domainId: 5,
    topicTag: '802.1X Network Access Control',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'In an IEEE 802.1X port-based network access control deployment with a Windows laptop, a Cisco Catalyst access switch, and a Cisco ISE RADIUS server, which component acts as the Authenticator?',
    questionTh:
      'ในการติดตั้งระบบควบคุมการเข้าถึงเครือข่าย IEEE 802.1X ซึ่งประกอบด้วยโน้ตบุ๊ก Windows, สวิตช์ Cisco Catalyst Access Switch และเซิร์ฟเวอร์ RADIUS Cisco ISE อุปกรณ์ใดทำหน้าที่เป็น "Authenticator"?',
    options: [
      'The Windows laptop',
      'The Cisco Catalyst access switch',
      'The Cisco ISE RADIUS server',
      'The corporate DHCP server',
    ],
    correctIndices: [1],
    explanationTh:
      'สถาปัตยกรรม IEEE 802.1X ประกอบด้วย 3 บทบาทหลัก: 1) Supplicant = เครื่องผู้ใช้/ปลายทาง (Windows laptop) ที่ส่งข้อมูลยืนยันตัวตนผ่าน EAPOL; 2) Authenticator = อุปกรณ์เครือข่ายที่คอยเปิด/ปิดประตูพอร์ต (Cisco Catalyst Switch หรือ WLC) ทำหน้าที่เป็นคนกลางแปลง EAPOL ไปคุย RADIUS กับเซิร์ฟเวอร์; 3) Authentication Server = เซิร์ฟเวอร์ตรวจสอบสิทธิ์ (RADIUS / Cisco ISE) ดังนั้นสวิตช์คือ Authenticator',
    explanationEn:
      'In IEEE 802.1X, the endpoint (Windows laptop) is the Supplicant, the access switch (or WLC) is the Authenticator enforcing port access, and the RADIUS server (Cisco ISE) is the Authentication Server.',
    examTipTh:
      'จำ 3 บทบาท 802.1X ไม่เคยลืม: Supplicant = ลูกค้า (PC/มือถือ) / Authenticator = ยามเฝ้าประตู (Switch/WLC) / Authentication Server = ฐานข้อมูลตรวจบัตร (RADIUS/ISE)',
  },
];
