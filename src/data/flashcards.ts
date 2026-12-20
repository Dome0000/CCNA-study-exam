import type { FlashcardItem } from '../types';

/**
 * 48 curated CCNA 200-301 v1.1 active-recall flashcards across all 8 official categories.
 */
export const FLASHCARDS: FlashcardItem[] = [
  // =========================================================================
  // 1. PORTS (fc-01 .. fc-06)
  // =========================================================================
  {
    id: 'fc-01',
    category: 'ports',
    domainId: 1,
    frontEn: 'SSH vs Telnet — Transport Protocol & Port Numbers',
    frontHintTh: 'โปรโตคอลเข้าควบคุมอุปกรณ์ระยะไกลแบบเข้ารหัสและไม่เข้ารหัส',
    backTh:
      'SSH ใช้ TCP 22 (เข้ารหัสข้อมูลและรหัสผ่านทั้งหมด) ส่วน Telnet ใช้ TCP 23 (ส่งข้อมูลแบบ Plaintext ไม่ปลอดภัย — ควรปิดบนระบบจริง)',
    cliExample: 'R1(config-line)# transport input ssh',
  },
  {
    id: 'fc-02',
    category: 'ports',
    domainId: 4,
    frontEn: 'DHCP Server & Client — Transport Protocol & Ports',
    frontHintTh: 'พอร์ตที่ใช้ในกระบวนการ DORA',
    backTh:
      'DHCP ใช้ UDP 67 (ฝั่ง Server รับ Discover/Request) และ UDP 68 (ฝั่ง Client รับ Offer/Acknowledge)',
    cliExample: 'R1(config-if)# ip helper-address 10.10.10.100',
  },
  {
    id: 'fc-03',
    category: 'ports',
    domainId: 4,
    frontEn: 'DNS — Transport Protocol & Port Number',
    frontHintTh: 'ใช้ทั้ง UDP และ TCP ต่างกันอย่างไร?',
    backTh:
      'DNS ใช้พอร์ต 53 ทั้งสองโปรโตคอล: UDP 53 สำหรับการสอบถามชื่อโดเมนปกติ (Standard Queries) และ TCP 53 สำหรับ Zone Transfer หรือคำตอบที่มีขนาดใหญ่',
  },
  {
    id: 'fc-04',
    category: 'ports',
    domainId: 4,
    frontEn: 'SNMP Polling vs SNMP Trap/Inform — Ports',
    frontHintTh: 'พอร์ตของ NMS Query กับอุปกรณ์ส่งแจ้งเตือน',
    backTh:
      'SNMP ใช้ UDP 161 สำหรับคำขอ Get/Set จาก NMS ไปยัง Agent และใช้ UDP 162 สำหรับ Trap/Inform ที่อุปกรณ์ส่งแจ้งเตือนกลับไปยัง NMS',
    cliExample: 'R1(config)# snmp-server host 10.10.10.70 version 3 priv NOC_ADMIN',
  },
  {
    id: 'fc-05',
    category: 'ports',
    domainId: 4,
    frontEn: 'NTP, Syslog & TFTP — Transport Protocols & Ports',
    frontHintTh: 'บริการพื้นฐาน 3 ตัวที่ใช้ UDP ทั้งหมด',
    backTh:
      'NTP (เทียบเวลา) = UDP 123, Syslog (ส่งบันทึกเหตุการณ์) = UDP 514 และ TFTP (โอนย้ายไฟล์แบบเบา) = UDP 69',
  },
  {
    id: 'fc-06',
    category: 'ports',
    domainId: 1,
    frontEn: 'FTP, HTTP, HTTPS, SMTP & BGP — TCP Ports',
    frontHintTh: 'กลุ่มพอร์ต TCP ยอดนิยมในข้อสอบ ACL',
    backTh:
      'FTP = TCP 20 (Data) / 21 (Control), SMTP = TCP 25, HTTP = TCP 80, BGP = TCP 179, HTTPS = TCP 443',
    cliExample: 'R1(config-ext-nacl)# permit tcp any host 10.1.1.10 eq 443',
  },

  // =========================================================================
  // 2. ADMIN DISTANCE (fc-07 .. fc-12)
  // =========================================================================
  {
    id: 'fc-07',
    category: 'admin-distance',
    domainId: 3,
    frontEn: 'Administrative Distance: Connected & Static Routes',
    frontHintTh: 'ค่า AD ที่น่าเชื่อถือสูงสุด 2 อันดับแรก',
    backTh:
      'Connected Interface = 0 และ Static Route = 1 (ยิ่งค่า AD ต่ำยิ่งน่าเชื่อถือ หากตั้ง AD ท้ายคำสั่ง ip route สูงกว่าโปรโตคอลหลักจะเรียกว่า Floating Static Route)',
    cliExample: 'R1(config)# ip route 10.20.0.0 255.255.0.0 10.0.12.2 130',
  },
  {
    id: 'fc-08',
    category: 'admin-distance',
    domainId: 3,
    frontEn: 'Administrative Distance: Internal EIGRP vs OSPF',
    frontHintTh: 'IGP สองตัวหลักของ Cisco',
    backTh:
      'Internal EIGRP = 90 และ OSPF (OSPFv2/OSPFv3) = 110 (ส่วน External EIGRP มีค่า AD = 170)',
  },
  {
    id: 'fc-09',
    category: 'admin-distance',
    domainId: 3,
    frontEn: 'Administrative Distance: eBGP vs iBGP',
    frontHintTh: 'ทำไม eBGP กับ iBGP ถึงมีค่า AD ต่างกันมาก?',
    backTh:
      'External BGP (eBGP) = 20 (น่าเชื่อถือกว่า IGP ทุกตัว) ส่วน Internal BGP (iBGP) = 200 (สูงกว่า IGP เพื่อป้องกัน Routing Loop ภายใน AS)',
  },
  {
    id: 'fc-10',
    category: 'admin-distance',
    domainId: 3,
    frontEn: 'Administrative Distance: IS-IS, RIP & Unknown/Unreachable',
    frontHintTh: 'ค่า AD ของ IS-IS, RIP และเส้นทางที่ไม่เชื่อถือ',
    backTh:
      'IS-IS = 115, RIP = 120 และ Unknown / Unreachable = 255 (เส้นทางที่มี AD 255 จะไม่ถูกติดตั้งลงใน Routing Table เด็ดขาด)',
  },
  {
    id: 'fc-11',
    category: 'admin-distance',
    domainId: 3,
    frontEn: 'Longest Prefix Match vs Administrative Distance — Which Wins?',
    frontHintTh: 'กฎเหล็กเวลา Forward Packet ของ Router',
    backTh:
      'Longest Prefix Match ชนะเสมอ! เช่น เส้นทาง RIP (/26, AD 120) จะชนะ Static (/24, AD 1) เพราะ /26 เจาะจงกว่า; AD ใช้ตัดสินเฉพาะเมื่อหลายโปรโตคอลแจ้ง Prefix และ Mask เดียวกันเป๊ะเท่านั้น',
  },
  {
    id: 'fc-12',
    category: 'admin-distance',
    domainId: 3,
    frontEn: 'Full Cisco AD Order (Lowest to Highest)',
    frontHintTh: 'ท่องเรียงลำดับความน่าเชื่อถือครบ 8 ค่าหลัก',
    backTh:
      'Connected (0) → Static (1) → eBGP (20) → Internal EIGRP (90) → OSPF (110) → IS-IS (115) → RIP (120) → iBGP (200)',
  },

  // =========================================================================
  // 3. SYSLOG (fc-13 .. fc-18)
  // =========================================================================
  {
    id: 'fc-13',
    category: 'syslog',
    domainId: 4,
    frontEn: 'Syslog Mnemonic for Severity Levels 0 to 7',
    frontHintTh: 'สูตรช่วยจำระดับความรุนแรง Syslog ทั้ง 8 ระดับ',
    backTh:
      '"Every Awesome Cisco Engineer Will Need Icecream Daily": 0-Emergencies, 1-Alerts, 2-Critical, 3-Errors, 4-Warnings, 5-Notifications, 6-Informational, 7-Debugging',
  },
  {
    id: 'fc-14',
    category: 'syslog',
    domainId: 4,
    frontEn: 'Syslog Levels 0, 1, and 2 (Most Severe)',
    frontHintTh: 'ความแตกต่างของ 3 ระดับที่วิกฤตที่สุด',
    backTh:
      'Level 0 = Emergencies (ระบบใช้งานไม่ได้), Level 1 = Alerts (ต้องแก้ไขทันที), Level 2 = Critical (สภาวะวิกฤต เช่น ฮาร์ดแวร์ขัดข้อง)',
  },
  {
    id: 'fc-15',
    category: 'syslog',
    domainId: 4,
    frontEn: 'Syslog Levels 3, 4, and 5',
    frontHintTh: 'ระดับที่พบบ่อยในงาน NOC ประจำวัน',
    backTh:
      'Level 3 = Errors (เกิดข้อผิดพลาด), Level 4 = Warnings (คำเตือน), Level 5 = Notifications (เหตุการณ์ปกติแต่สำคัญ เช่น %LINK-5-CHANGED พอร์ต up/down)',
  },
  {
    id: 'fc-16',
    category: 'syslog',
    domainId: 4,
    frontEn: 'Syslog Levels 6 and 7',
    frontHintTh: 'ระดับที่ให้ข้อมูลละเอียดสูงสุด',
    backTh:
      'Level 6 = Informational (ข้อความแจ้งสถานะทั่วไป เช่น %LINEPROTO-5/6), Level 7 = Debugging (ข้อมูลดีบักละเอียดสูงสุด — ระวังกิน CPU หากเปิด debug บนเครื่อง Production)',
  },
  {
    id: 'fc-17',
    category: 'syslog',
    domainId: 4,
    frontEn: 'Behavior of "logging trap warnings" on Cisco IOS',
    frontHintTh: 'คำสั่งนี้ส่ง Log ระดับใดบ้างไป Syslog Server?',
    backTh:
      'ส่งข้อความตั้งแต่ Level 0 ถึง Level 4 (Emergencies, Alerts, Critical, Errors และ Warnings) — จำง่ายๆ ว่าส่งเลข 0 จนถึงระดับที่ระบุทั้งหมด',
    cliExample: 'R1(config)# logging host 10.10.10.60\nR1(config)# logging trap warnings',
  },
  {
    id: 'fc-18',
    category: 'syslog',
    domainId: 4,
    frontEn: 'Reading a Cisco Syslog Message: %LINK-3-UPDOWN',
    frontHintTh: 'โครงสร้าง %FACILITY-SEVERITY-MNEMONIC',
    backTh:
      'LINK = Facility (ระบบย่อยที่เกิดเหตุ), 3 = Severity Level (Error), UPDOWN = Mnemonic (รหัสอธิบายเหตุการณ์); ควรเปิด service timestamps log datetime msec เพื่อติดเวลาที่แม่นยำ',
    cliExample: 'R1(config)# service timestamps log datetime msec',
  },

  // =========================================================================
  // 4. IPV6 (fc-19 .. fc-24)
  // =========================================================================
  {
    id: 'fc-19',
    category: 'ipv6',
    domainId: 1,
    frontEn: 'IPv6 Global Unicast Address Prefix',
    frontHintTh: 'IPv6 สาธารณะที่ Route ออกอินเทอร์เน็ตได้',
    backTh:
      '2000::/3 (ขึ้นต้นด้วยเลขฐาน 16 ตัวแรกเป็น 2 หรือ 3 เช่น 2001:db8::/32 สำหรับเอกสาร) มีโครงสร้าง 48-bit Global Routing Prefix + 16-bit Subnet ID + 64-bit Interface ID',
  },
  {
    id: 'fc-20',
    category: 'ipv6',
    domainId: 1,
    frontEn: 'IPv6 Unique Local Address (ULA) Prefix',
    frontHintTh: 'เทียบเท่า Private IPv4 (RFC 1918)',
    backTh:
      'FC00::/7 โดยในทางปฏิบัติจะใช้ช่วง FD00::/8 (บิต L=1 กำหนดสุ่มภายในองค์กร) ไม่ถูก Route บนอินเทอร์เน็ตสาธารณะ',
  },
  {
    id: 'fc-21',
    category: 'ipv6',
    domainId: 1,
    frontEn: 'IPv6 Link-Local Address Prefix & Scope',
    frontHintTh: 'IPv6 ที่สร้างอัตโนมัติบนทุก Interface',
    backTh:
      'FE80::/10 (ช่วง FE80 ถึง FEBF) ใช้สื่อสารภายในลิงก์เดียวกันเท่านั้น ไม่ถูก Router ส่งข้าม Subnet; จำเป็นสำหรับ NDP, SLAAC และใช้เป็น Next-Hop ของ Routing Protocol',
    cliExample: 'R1(config-if)# ipv6 address fe80::1 link-local',
  },
  {
    id: 'fc-22',
    category: 'ipv6',
    domainId: 1,
    frontEn: 'IPv6 Multicast Prefix & Well-Known Groups',
    frontHintTh: 'IPv6 ไม่มี Broadcast แต่ใช้ Multicast แทน',
    backTh:
      'FF00::/8 เป็น Multicast ทั้งหมด: FF02::1 = All Nodes บนลิงก์, FF02::2 = All Routers, FF02::5 = All OSPF Routers, FF02::6 = All OSPF DRs, FF02::1:FF00:0/104 = Solicited-Node Multicast',
  },
  {
    id: 'fc-23',
    category: 'ipv6',
    domainId: 1,
    frontEn: 'IPv6 Loopback, Unspecified & Anycast',
    frontHintTh: 'แอดเดรสพิเศษและหลักการ Anycast ใน IPv6',
    backTh:
      '::1/128 = Loopback (เทียบเท่า 127.0.0.1), ::/128 = Unspecified (ใช้ตอนยังไม่มี IP หรือ Default Route ::/0), Anycast = กำหนด IP Unicast เดียวกันให้หลายโหนด ระบบ Routing จะส่งแพ็กเก็ตไปโหนดที่ใกล้ที่สุด',
  },
  {
    id: 'fc-24',
    category: 'ipv6',
    domainId: 1,
    frontEn: 'Modified EUI-64 Conversion Steps (48-bit MAC → 64-bit Interface ID)',
    frontHintTh: '2 ขั้นตอนสร้าง Interface ID จาก MAC Address',
    backTh:
      '1) ผ่าครึ่ง 48-bit MAC แล้วแทรก FFFE ตรงกลางให้ครบ 64 บิต 2) กลับบิตที่ 7 (U/L bit จากซ้าย) ของไบต์แรก เช่น 00 (0000 0000) → 02 (0000 0010)',
    cliExample: 'R1(config-if)# ipv6 address 2001:db8:1::/64 eui-64',
  },

  // =========================================================================
  // 5. CLI & PROTOCOL DEFAULTS (fc-25 .. fc-30)
  // =========================================================================
  {
    id: 'fc-25',
    category: 'cli',
    domainId: 3,
    frontEn: 'OSPFv2 Default Timers, Multicast & Reference Bandwidth',
    frontHintTh: 'ค่ามาตรฐานของ OSPFv2 บนเครือข่าย Ethernet Broadcast',
    backTh:
      'Hello = 10s, Dead = 40s (4×Hello), Multicast = 224.0.0.5 (AllSPF) และ 224.0.0.6 (AllDR), Default Priority = 1 (0 = ไม่เป็น DR/BDR), Reference Bandwidth เดิม = 100 Mbps',
    cliExample: 'R1# show ip ospf interface GigabitEthernet0/0',
  },
  {
    id: 'fc-26',
    category: 'cli',
    domainId: 2,
    frontEn: 'Rapid-PVST+ Default Priority, Increment & Port Costs',
    frontHintTh: 'ค่ามาตรฐานของ Spanning Tree บน Cisco Switch',
    backTh:
      'Default Priority = 32768 (+ VLAN ID จาก Extended System ID) ปรับได้ทีละ 4096; Short Path Cost: 10Mbps=100, 100Mbps=19, 1Gbps=4, 10Gbps=2',
    cliExample: 'SW1(config)# spanning-tree vlan 10 root primary',
  },
  {
    id: 'fc-27',
    category: 'cli',
    domainId: 2,
    frontEn: 'EtherChannel Verification Flags: (SU), (RU), (P), (SD)',
    frontHintTh: 'ความหมายสัญลักษณ์ใน show etherchannel summary',
    backTh:
      'S = Layer 2, R = Layer 3, U = In Use (ทำงานปกติ), D = Down, P = Bundled in Port-Channel; ดังนั้น Po1(SU) คือ L2 EtherChannel ที่ทำงานปกติ และ Gi0/1(P) คือพอร์ตสมาชิกที่รวมกลุ่มสำเร็จ',
    cliExample: 'SW1# show etherchannel summary',
  },
  {
    id: 'fc-28',
    category: 'cli',
    domainId: 3,
    frontEn: 'OSPF Neighbor States in Exact Order (7 States)',
    frontHintTh: 'ลำดับ 7 ขั้นตอนการสร้าง Neighbor Adjacency',
    backTh:
      'Down → Init → 2-Way (เลือก DR/BDR ขั้นนี้; DROTHER–DROTHER หยุดที่นี่) → ExStart (เลือก Master/Slave) → Exchange (แลก DBD) → Loading (LSR/LSU/LSAck) → Full (LSDB ตรงกันสมบูรณ์)',
    cliExample: 'R1# show ip ospf neighbor',
  },
  {
    id: 'fc-29',
    category: 'cli',
    domainId: 2,
    frontEn: 'CDP vs LLDP Default Timers & Status on Cisco IOS',
    frontHintTh: 'ค่า Timer และสถานะเริ่มต้นของโปรโตคอลค้นหาเพื่อนบ้าน',
    backTh:
      'CDP (Cisco): เปิดเป็นค่าเริ่มต้น, Hello 60s / Holdtime 180s — LLDP (IEEE 802.1AB): ปิดเป็นค่าเริ่มต้น (เปิดด้วย lldp run), Hello 30s / Holdtime 120s',
    cliExample: 'SW1# show cdp neighbors detail\nSW1# show lldp neighbors detail',
  },
  {
    id: 'fc-30',
    category: 'cli',
    domainId: 3,
    frontEn: 'HSRP Default Priority, Timers, Preemption & Virtual MAC',
    frontHintTh: 'ค่าเริ่มต้นของ Cisco HSRP',
    backTh:
      'Priority = 100 (สูงสุดเป็น Active), Hello 3s / Hold 10s, Preemption = ปิดเป็นค่าเริ่มต้น (เปิดด้วย standby <g> preempt), Virtual MAC v1 = 0000.0c07.acXX / v2 = 0000.0c9f.fXXX',
    cliExample: 'R1# show standby brief',
  },

  // =========================================================================
  // 6. WIRELESS (fc-31 .. fc-36)
  // =========================================================================
  {
    id: 'fc-31',
    category: 'wireless',
    domainId: 2,
    frontEn: '2.4 GHz Non-Overlapping Wi-Fi Channels',
    frontHintTh: 'ช่องสัญญาณที่ไม่รบกวนกันบนย่าน 2.4 GHz (20 MHz)',
    backTh:
      'ช่อง 1, 6 และ 11 เท่านั้น (ในมาตรฐานอเมริกา/ไทย) หากวาง AP ใกล้กันโดยใช้ช่องอื่น เช่น 3 หรือ 8 จะเกิด Adjacent-Channel Interference ที่แย่กว่าการใช้ช่องเดียวกัน',
  },
  {
    id: 'fc-32',
    category: 'wireless',
    domainId: 2,
    frontEn: 'CAPWAP Tunnel Ports & DTLS Encryption',
    frontHintTh: 'การสื่อสารระหว่าง Lightweight AP กับ WLC',
    backTh:
      'CAPWAP Control = UDP 5246 (เข้ารหัส DTLS เสมอเป็นค่าเริ่มต้น) และ CAPWAP Data = UDP 5247 (ไม่เข้ารหัสเป็นค่าเริ่มต้น สามารถเปิด DTLS เพิ่มได้)',
  },
  {
    id: 'fc-33',
    category: 'wireless',
    domainId: 2,
    frontEn: 'Split-MAC Architecture: AP vs WLC Responsibilities',
    frontHintTh: 'แบ่งงานอย่างไรระหว่าง Lightweight AP กับ Controller?',
    backTh:
      'AP ทำ Real-time MAC: ส่ง Beacon, ตอบ Probe, เข้ารหัส/ถอดรหัสเฟรม RF — WLC ทำ Management: Authentication, Roaming, Security Policy, QoS และ Radio Resource Management (RRM)',
  },
  {
    id: 'fc-34',
    category: 'wireless',
    domainId: 2,
    frontEn: 'Cisco AP Modes: Local vs FlexConnect vs Monitor',
    frontHintTh: 'เลือกโหมด AP ให้ตรงกับลักษณะการใช้งาน',
    backTh:
      'Local = โหมดปกติส่งทราฟฟิกเข้า WLC, FlexConnect = สาขาห่างไกลที่ยังสลับทราฟฟิก Local ได้แม้ WAN ไป WLC ขาด, Monitor = ไม่รับ Client ใช้สแกนหา Rogue AP และ IDS',
  },
  {
    id: 'fc-35',
    category: 'wireless',
    domainId: 2,
    frontEn: 'IEEE 802.11 Standards: 802.11n vs 802.11ac vs 802.11ax',
    frontHintTh: 'แยกย่านความถี่และชื่อ Wi-Fi 4 / 5 / 6',
    backTh:
      '802.11n (Wi-Fi 4) = 2.4 & 5 GHz (MIMO), 802.11ac (Wi-Fi 5) = 5 GHz เท่านั้น (MU-MIMO), 802.11ax (Wi-Fi 6/6E) = 2.4, 5 และ 6 GHz (OFDMA + Up/Down MU-MIMO)',
  },
  {
    id: 'fc-36',
    category: 'wireless',
    domainId: 2,
    frontEn: 'BSS, BSSID, ESS & IBSS in Wireless LANs',
    frontHintTh: 'คำศัพท์โครงสร้างเซลล์ Wi-Fi',
    backTh:
      'BSS = พื้นที่ให้บริการของ 1 AP (ระบุด้วย BSSID ซึ่งคือ MAC วิทยุของ AP), ESS = หลาย BSS ใช้ SSID เดียวกันเชื่อมผ่าน Switch เพื่อทำ Roaming, IBSS = Ad-hoc เชื่อมต่อตรงระหว่างเครื่องโดยไม่มี AP',
  },

  // =========================================================================
  // 7. AUTOMATION (fc-37 .. fc-42)
  // =========================================================================
  {
    id: 'fc-37',
    category: 'automation',
    domainId: 6,
    frontEn: 'REST API CRUD Mapping to HTTP Verbs',
    frontHintTh: 'จับคู่ Create, Read, Update, Delete กับ HTTP Methods',
    backTh:
      'Create = POST, Read = GET, Update = PUT (แทนที่ทั้งหมด) หรือ PATCH (แก้เฉพาะบางฟิลด์), Delete = DELETE',
  },
  {
    id: 'fc-38',
    category: 'automation',
    domainId: 6,
    frontEn: 'SDN Northbound API (NBI) vs Southbound API (SBI)',
    frontHintTh: 'ทิศทาง API บนและล่างของ SDN Controller',
    backTh:
      'Northbound API (NBI) เชื่อม Controller ขึ้นไปยังแอปพลิเคชัน/สคริปต์ (REST API) — Southbound API (SBI) เชื่อม Controller ลงไปยัง Router/Switch (NETCONF, RESTCONF, OpenFlow, SSH)',
  },
  {
    id: 'fc-39',
    category: 'automation',
    domainId: 6,
    frontEn: 'SDN Underlay vs Overlay (Cisco SD-Access)',
    frontHintTh: 'ความแตกต่างของโครงข่ายกายภาพและโครงข่ายเสมือน',
    backTh:
      'Underlay = อุปกรณ์จริงและ L3 Routing (OSPF/IS-IS) ที่ให้ IP Reachability — Overlay = อุโมงค์เสมือนที่สร้างทับลงไป (VXLAN Data Plane + LISP Control Plane) แยก Policy ออกจากสายจริง',
  },
  {
    id: 'fc-40',
    category: 'automation',
    domainId: 6,
    frontEn: 'Ansible vs Puppet vs Chef Architecture',
    frontHintTh: 'Agentless/Agent-based, Push/Pull และภาษาที่ใช้',
    backTh:
      'Ansible = Agentless (SSH/API), Push, YAML Playbooks | Puppet = Agent-based (TCP 8140), Pull, Ruby DSL Manifests | Chef = Agent-based (TCP 10002), Pull, Ruby Cookbooks/Recipes',
  },
  {
    id: 'fc-41',
    category: 'automation',
    domainId: 6,
    frontEn: 'Terraform Core Concepts (CCNA 200-301 v1.1)',
    frontHintTh: 'เครื่องมือ Infrastructure as Code แบบ Declarative',
    backTh:
      'Terraform ใช้ภาษา HCL (.tf) ระบุสถานะปลายทางแบบ Declarative ติดตามทรัพยากรจริงผ่าน State File (terraform.tfstate) และเชื่อมต่อ Cloud/Network ผ่าน Providers (init → plan → apply)',
  },
  {
    id: 'fc-42',
    category: 'automation',
    domainId: 6,
    frontEn: 'Predictive AI vs Generative AI in Network Operations (v1.1)',
    frontHintTh: 'บทบาทและข้อควรระวังของ AI ในงาน NOC',
    backTh:
      'Predictive AI/ML สร้าง Baseline จาก Telemetry เพื่อตรวจจับ Anomaly และคาดการณ์ปัญหาก่อนเกิดจริง ส่วน Generative AI ช่วยร่าง Config/Script และสรุป Log (ต้องมี Human-in-the-loop ตรวจสอบป้องกัน Hallucination และห้ามส่งข้อมูลลับขึ้น Public AI)',
  },

  // =========================================================================
  // 8. SECURITY (fc-43 .. fc-48)
  // =========================================================================
  {
    id: 'fc-43',
    category: 'security',
    domainId: 5,
    frontEn: 'TACACS+ vs RADIUS — Key Differences',
    frontHintTh: 'พอร์ต, การเข้ารหัส และการแยก AAA',
    backTh:
      'TACACS+ (Cisco, TCP 49): เข้ารหัสทั้งแพ็กเก็ต, แยก Auth/Authz/Acct อิสระ (เหมาะกับ Device CLI Admin) | RADIUS (Open, UDP 1812/1813): เข้ารหัสเฉพาะ Password, รวม Auth+Authz (เหมาะกับ 802.1X/Wi-Fi/VPN)',
  },
  {
    id: 'fc-44',
    category: 'security',
    domainId: 5,
    frontEn: 'Standard vs Extended IPv4 ACL — Numbers & Placement',
    frontHintTh: 'เลขชุด ACL, สิ่งที่กรองได้ และกฎการวางตำแหน่ง',
    backTh:
      'Standard ACL (1–99, 1300–1999) กรองเฉพาะ Source IP → วางใกล้ Destination | Extended ACL (100–199, 2000–2699) กรอง Src/Dst IP, Protocol, Port → วางใกล้ Source; ท้ายทุก ACL มี Implicit deny any',
    cliExample: 'R1(config-if)# ip access-group ALLOW_WEB in',
  },
  {
    id: 'fc-45',
    category: 'security',
    domainId: 5,
    frontEn: 'Port Security Violation Modes: Protect vs Restrict vs Shutdown',
    frontHintTh: 'ความแตกต่างด้าน Syslog, Counter และการปิดพอร์ต',
    backTh:
      'Protect = ทิ้งเฟรมเงียบๆ (ไม่แจ้ง/ไม่นับ) | Restrict = ทิ้งเฟรม + ส่ง Syslog + นับ Violation (พอร์ตยัง Up) | Shutdown (ค่าเริ่มต้น) = ปิดพอร์ตเข้า err-disabled ทันที + แจ้งเตือน',
    cliExample: 'SW1(config-if)# switchport port-security violation restrict',
  },
  {
    id: 'fc-46',
    category: 'security',
    domainId: 5,
    frontEn: 'DHCP Snooping — Trusted vs Untrusted Ports',
    frontHintTh: 'ป้องกัน Rogue DHCP Server ที่ Layer 2',
    backTh:
      'ทุกพอร์ตเป็น Untrusted เป็นค่าเริ่มต้น (บล็อก DHCP Offer/ACK จากเครื่องลูกข่าย) ต้องตั้ง ip dhcp snooping trust เฉพาะพอร์ตที่ต่อ DHCP Server จริงหรือ Uplink ไปหา Server เพื่อสร้าง Binding Database',
    cliExample: 'SW1(config-if)# ip dhcp snooping trust',
  },
  {
    id: 'fc-47',
    category: 'security',
    domainId: 5,
    frontEn: 'Dynamic ARP Inspection (DAI) Dependency & Purpose',
    frontHintTh: 'DAI ป้องกันการโจมตีใดและพึ่งพาฟีเจอร์ใด?',
    backTh:
      'DAI ป้องกัน ARP Spoofing / ARP Poisoning (Man-in-the-Middle) โดยตรวจแพ็กเก็ต ARP บนพอร์ต Untrusted เทียบกับ DHCP Snooping Binding Database (หากเป็นเครื่อง Static IP ต้องสร้าง ARP ACL เพิ่ม)',
    cliExample: 'SW1(config)# ip arp inspection vlan 10',
  },
  {
    id: 'fc-48',
    category: 'security',
    domainId: 5,
    frontEn: 'WPA2 vs WPA3 Security Enhancements',
    frontHintTh: 'วิวัฒนาการการเข้ารหัสและความปลอดภัย Wi-Fi',
    backTh:
      'WPA2 ใช้ AES-CCMP (Personal PSK / Enterprise 802.1X) ส่วน WPA3 เปลี่ยน PSK เป็น SAE (Dragonfly) กัน Offline Dictionary Attack + ให้ Forward Secrecy, บังคับ PMF (802.11w) และใช้ GCMP-256 ในโหมด Enterprise 192-bit',
  },
];
