import type { StudyDomain } from '../../types';

export const DOMAIN_4_IP_SERVICES: StudyDomain = {
  id: 4,
  slug: 'ip-services',
  titleEn: 'IP Services',
  titleTh: 'บริการเครือข่าย IP Services',
  weightPercent: 10,
  estimatedMinutes: 55,
  descriptionTh:
    'เรียนรู้บริการสำคัญที่ทำให้เครือข่ายองค์กรทำงานได้ครบวงจร ได้แก่ การแปลแอดเดรส NAT/PAT, ระบบแจก IP ด้วย DHCP Server และ DHCP Relay, การแปลงชื่อ DNS, การเทียบเวลา NTP, การมอนิเตอร์ด้วย Syslog (Levels 0–7) และ SNMPv2c/v3, พื้นฐาน QoS Per-Hop Behavior รวมถึง SSH, TFTP และ FTP',
  heroImage: 'images/wireless-lan-topology.png',
  diagramIds: ['nat-packet-flow'],
  sections: [
    {
      id: 'd4-s1',
      titleTh: 'NAT และ PAT: การแปลแอดเดรส IPv4 (Inside/Outside Local & Global)',
      titleEn: 'NAT & PAT Address Translation',
      summaryTh:
        'NAT (Network Address Translation) และ PAT (Port Address Translation หรือ NAT Overload) ช่วยให้เครือข่ายองค์กรที่ใช้ Private IPv4 (RFC 1918) สามารถสื่อสารออกสู่อินเทอร์เน็ตด้วย Public IPv4 ที่มีจำกัดได้อย่างมีประสิทธิภาพ ข้อสอบ CCNA ออกสอบการแยกแยะคำศัพท์ Inside/Outside Local/Global และคำสั่งตั้งค่าบ่อยมาก',
      keyPointsTh: [
        '4 คำศัพท์ NAT ที่ต้องจำแม่น: Inside Local (Private IP ของเครื่องภายใน), Inside Global (Public IP หลังแปลงแล้วของเครื่องภายในที่โลกภายนอกเห็น), Outside Global (Public IP จริงของ Server ภายนอก) และ Outside Local (IP ของเครื่องภายนอกในมุมมองเครือข่ายภายใน — มักเท่ากับ Outside Global)',
        'Static NAT จับคู่ 1 Private IP ต่อ 1 Public IP แบบถาวร เหมาะกับ Web/Mail Server ภายในที่ต้องเปิดให้คนภายนอกเข้าถึงจากอินเทอร์เน็ต',
        'Dynamic NAT ดึง Public IP จาก Pool มาแจกแบบ 1:1 ชั่วคราว (หาก Pool เต็ม เครื่องอื่นจะออกเน็ตไม่ได้) ส่วน PAT (NAT Overload) แชร์ 1 Public IP (หรือ Pool เล็กๆ) ให้เครื่องภายในหลายพันเครื่องพร้อมกันโดยแยก Session ด้วยหมายเลข Source Port (ต้องมีคีย์เวิร์ด overload)',
        'ขั้นตอนตั้งค่า PAT ที่ห้ามลืมบน Cisco IOS: (1) กำหนด ip nat inside บนขา LAN และ ip nat outside บนขา WAN (2) สร้าง ACL ระบุเครือข่ายภายในที่อนุญาตให้แปล IP (3) ผูกด้วยคำสั่ง ip nat inside source list <acl> interface <wan-int> overload',
      ],
      codeExample: {
        title: 'ตั้งค่า Static NAT และ PAT (NAT Overload) บน Cisco Edge Router',
        language: 'cisco-ios',
        snippet: `! กำหนดทิศทาง Interface ของ NAT
R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip nat inside
R1(config)# interface GigabitEthernet0/1
R1(config-if)# ip nat outside
R1(config-if)# exit

! 1) Static NAT 1:1 สำหรับ Web Server ภายใน
R1(config)# ip nat inside source static 192.168.10.50 203.0.113.10

! 2) PAT (NAT Overload) แชร์ Public IP ของพอร์ต WAN
R1(config)# access-list 1 permit 192.168.10.0 0.0.0.255
R1(config)# ip nat inside source list 1 interface GigabitEthernet0/1 overload

R1# show ip nat translations
Pro Inside global         Inside local          Outside local         Outside global
tcp 203.0.113.2:1024      192.168.10.25:51432   198.51.100.80:443     198.51.100.80:443
--- 203.0.113.10          192.168.10.50         ---                   ---`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบประเภทของ NAT ในหลักสูตร CCNA',
        headers: ['ประเภท', 'อัตราส่วนการแปล', 'การใช้ Port Number', 'การใช้งานหลัก'],
        rows: [
          ['Static NAT', '1:1 แบบถาวร', 'ไม่เปลี่ยน Port', 'เปิดให้บริการ Server ภายใน (DMZ / Web / Mail)'],
          ['Dynamic NAT', '1:1 แบบชั่วคราวจาก Pool', 'ไม่เปลี่ยน Port', 'องค์กรที่มีช่วง Public IP หลายตัว'],
          ['PAT (NAT Overload)', 'Many:1 (หลายพันต่อ 1 IP)', 'แปลง Source Port เพื่อแยก Session', 'การใช้งานอินเทอร์เน็ตขององค์กรและบ้านทั่วไป'],
        ],
      },
      examTraps: [
        {
          titleTh: 'ลืมคีย์เวิร์ด overload หรือสลับ ip nat inside / outside',
          misconceptionTh:
            'เขียนคำสั่ง ip nat inside source list 1 pool PUB_POOL โดยไม่มีคำว่า overload แล้วเข้าใจว่ามันคือ PAT ที่รองรับหลายร้อยเครื่องด้วย Public IP เดียว',
          realityTh:
            'ถ้าไม่มีคีย์เวิร์ด overload จะเป็น Dynamic NAT แบบ 1:1 ทันที! ทำให้เครื่องแรกยึด Public IP ไปใช้ได้แค่เครื่องเดียว และหากสลับ ip nat inside/outside ผิดด้าน ตาราง show ip nat translations จะว่างเปล่า',
        },
      ],
    },
    {
      id: 'd4-s2',
      titleTh: 'DHCP Server, DHCP Relay (ip helper-address) และ DNS',
      titleEn: 'DHCP Server, DHCP Relay & DNS Operations',
      summaryTh:
        'DHCP (Dynamic Host Configuration Protocol) แจกค่า IP Address, Subnet Mask, Default Gateway และ DNS Server ให้เครื่องลูกข่ายโดยอัตโนมัติผ่านกระบวนการ DORA ขณะที่ DNS (Domain Name System) แปลงชื่อโดเมนที่มนุษย์อ่านง่ายให้เป็น IPv4/IPv6 Address',
      keyPointsTh: [
        'กระบวนการ DHCP DORA (ใช้ UDP 67 ฝั่ง Server และ UDP 68 ฝั่ง Client): Discover (Broadcast จาก Client) → Offer (Server เสนอ IP) → Request (Client ยืนยันขอใช้ IP) → Acknowledge (Server อนุมัติพร้อม Lease Time)',
        'เนื่องจาก DHCP Discover เป็น Broadcast (255.255.255.255) และ Router ไม่ส่งต่อ Broadcast ข้าม Subnet จึงต้องตั้งค่า DHCP Relay ด้วยคำสั่ง ip helper-address <dhcp-server-ip> บน Interface ฝั่งที่หันหา Client (Gateway ของ VLAN นั้น)',
        'เมื่อตั้งค่า Cisco Router เป็น DHCP Server ต้องกันช่วง IP ที่แจกแบบ Static (เช่น Gateway, Server, Printer) ออกก่อนด้วย ip dhcp excluded-address <low-ip> [high-ip] ในโหมด Global Config',
        'DNS ใช้ UDP 53 สำหรับการสอบถามชื่อทั่วไป (Query) และ TCP 53 สำหรับ Zone Transfer หรือข้อมูลขนาดใหญ่; Record พื้นฐานที่ควรรู้จักคือ A (IPv4), AAAA (IPv6), CNAME (Alias), MX (Mail Server) และ PTR (Reverse Lookup)',
      ],
      codeExample: {
        title: 'ตั้งค่า Cisco IOS เป็น DHCP Server และตั้งค่า DHCP Relay บน Router/SVI',
        language: 'cisco-ios',
        snippet: `! === บน Router ที่ทำหน้าที่ DHCP Server ===
R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.20
R1(config)# ip dhcp pool VLAN10_USERS
R1(dhcp-config)# network 192.168.10.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.10.1
R1(dhcp-config)# dns-server 8.8.8.8 1.1.1.1
R1(dhcp-config)# lease 7

! === บน Router/L3 Switch ที่ทำหน้าที่ DHCP Relay ===
R2(config)# interface GigabitEthernet0/0
R2(config-if)# ip address 192.168.20.1 255.255.255.0
R2(config-if)# ip helper-address 10.10.10.100`,
      },
      examTraps: [
        {
          titleTh: 'ใส่คำสั่ง ip helper-address ผิด Interface',
          misconceptionTh:
            'นำไปใส่บน Interface ที่หันออกไปหา DHCP Server เพราะคิดว่าจะส่งแพ็กเก็ตออกทางพอร์ตนั้น',
          realityTh:
            'ต้องใส่ ip helper-address บน Interface ที่รับ DHCP Discover Broadcast จากฝั่ง Client (Default Gateway ของ Subnet ลูกข่าย) เสมอ!',
        },
      ],
    },
    {
      id: 'd4-s3',
      titleTh: 'NTP, Syslog Severity Levels (0–7) และ SNMPv2c / SNMPv3',
      titleEn: 'NTP Time Sync, Syslog Levels & SNMP Monitoring',
      summaryTh:
        'การดูแลเครือข่ายระดับองค์กรจำเป็นต้องมีเวลาที่ตรงกันทุกอุปกรณ์ (NTP) เพื่อให้วิเคราะห์เหตุการณ์ย้อนหลังได้อย่างแม่นยำ ควบคู่กับการส่งบันทึกเหตุการณ์รวมศูนย์ (Syslog) และการเฝ้าระวังประสิทธิภาพอุปกรณ์ (SNMP)',
      keyPointsTh: [
        'NTP (Network Time Protocol, UDP 123) ใช้ลำดับชั้นความแม่นยำเรียกว่า Stratum (0 = Atomic/GPS Clock, 1 = Server ที่ต่อตรง Stratum 0, สูงสุดที่ใช้งานได้คือ Stratum 15 ส่วน Stratum 16 หมายถึง Unsynchronized); ตรวจสอบด้วย show ntp status และ show ntp associations',
        'Syslog (UDP 514) แบ่งระดับความรุนแรงเป็น 8 ระดับ (0–7 ค่ายิ่งต่ำยิ่งร้ายแรง) สูตรช่วยจำ "Every Awesome Cisco Engineer Will Need Icecream Daily": 0-Emergency, 1-Alert, 2-Critical, 3-Error, 4-Warning, 5-Notification, 6-Informational, 7-Debugging; เมื่อตั้ง logging trap warnings ระบบจะส่งระดับ 0 ถึง 4 ไปยัง Syslog Server',
        'SNMP (Simple Network Management Protocol) ใช้ UDP 161 สำหรับ NMS Polling (Get/Set) และ UDP 162 สำหรับอุปกรณ์ส่งแจ้งเตือนไปยัง NMS (Trap ไม่มี ACK, Inform มี ACK); SNMPv2c ใช้ Community String แบบ Plaintext ส่วน SNMPv3 รองรับการยืนยันตัวตนและการเข้ารหัส (noAuthNoPriv, authNoPriv, authPriv ด้วย SHA + AES)',
      ],
      codeExample: {
        title: 'ตั้งค่า NTP Client, Syslog Logging และ SNMPv3 (authPriv)',
        language: 'cisco-ios',
        snippet: `! ตั้งค่า NTP Client และเปิด Timestamp บน Log
R1(config)# ntp server 10.10.10.50 prefer
R1(config)# service timestamps log datetime msec

! ส่ง Syslog ระดับ 0-4 (Warnings ขึ้นไป) ไปยัง Syslog Server
R1(config)# logging host 10.10.10.60
R1(config)# logging trap warnings

! ตั้งค่า SNMPv3 แบบเข้ารหัสสมบูรณ์ (authPriv)
R1(config)# snmp-server group NOC_GROUP v3 priv
R1(config)# snmp-server user NOC_ADMIN NOC_GROUP v3 auth sha Str0ngAuth! priv aes 128 Str0ngPriv!`,
      },
      comparisonTable: {
        titleTh: 'ตาราง Syslog Severity Levels 0–7 ที่ออกสอบ CCNA แทบทุกรอบ',
        headers: ['Level', 'ชื่อระดับ (Keyword)', 'ความหมายโดยย่อ', 'คำช่วยจำ'],
        rows: [
          ['0', 'Emergencies', 'ระบบไม่สามารถใช้งานได้เลย (System unusable)', 'Every'],
          ['1', 'Alerts', 'ต้องดำเนินการแก้ไขทันที (Immediate action needed)', 'Awesome'],
          ['2', 'Critical', 'สภาวะวิกฤต เช่น ฮาร์ดแวร์ล้มเหลว', 'Cisco'],
          ['3', 'Errors', 'เกิดข้อผิดพลาดในการทำงาน', 'Engineer'],
          ['4', 'Warnings', 'คำเตือนเหตุการณ์ผิดปกติที่อาจกระทบระบบ', 'Will'],
          ['5', 'Notifications', 'เหตุการณ์ปกติแต่สำคัญ เช่น พอร์ต up/down', 'Need'],
          ['6', 'Informational', 'ข้อความแจ้งข้อมูลทั่วไป', 'Icecream'],
          ['7', 'Debugging', 'ข้อมูลรายละเอียดสูงสำหรับดีบัก', 'Daily'],
        ],
      },
    },
    {
      id: 'd4-s4',
      titleTh: 'พื้นฐาน QoS Per-Hop Behavior และโปรโตคอลจัดการอุปกรณ์ (SSH, TFTP, FTP)',
      titleEn: 'QoS Per-Hop Behavior & Management Protocols (SSH, TFTP, FTP)',
      summaryTh:
        'เมื่อทราฟฟิก Voice, Video และ Data วิ่งผ่านลิงก์เดียวกัน QoS (Quality of Service) จะจัดลำดับความสำคัญเพื่อควบคุม Delay, Jitter และ Packet Loss ขณะเดียวกันวิศวกรต้องเลือกโปรโตคอลเข้าถึงและถ่ายโอนไฟล์ที่ปลอดภัยและเหมาะกับงาน',
      keyPointsTh: [
        'กลไก Per-Hop Behavior (PHB) ของ QoS: Classification (จำแนกทราฟฟิกด้วย ACL/NBAR), Marking (ติดป้าย L2 CoS 3-bit ใน 802.1Q หรือ L3 DSCP 6-bit เช่น EF = 46 สำหรับ Voice, AF41 สำหรับ Video), Queuing (จัดคิว เช่น LLQ Priority Queue ให้ Voice ออกก่อน), Congestion Avoidance (WRED ทิ้งแพ็กเก็ตล่วงหน้าก่อนคิวเต็ม)',
        'Policing vs Shaping: Policing ตัดทิ้ง (Drop) หรือลดระดับ (Re-mark) ทราฟฟิกที่เกินอัตราที่กำหนดทันที (ใช้ได้ทั้งขาเข้าและขาออก) ส่วน Shaping จะหน่วงเก็บแพ็กเก็ตส่วนเกินไว้ใน Buffer แล้วค่อยๆ ปล่อยออกอย่างสม่ำเสมอ (ใช้ขาออกเท่านั้น เหมาะกับ WAN ลด TCP Retransmission)',
        'SSH (TCP 22) เข้ารหัสข้อมูลและรหัสผ่านทั้งหมด ใช้แทน Telnet (TCP 23) ที่ส่งข้อมูลเป็นตัวอักษรปกติ (Plaintext); การเปิด SSH บน Cisco IOS ต้องมี Hostname, ip domain-name, สร้าง RSA Key อย่างน้อย 1024/2048 บิต (crypto key generate rsa) และกำหนด transport input ssh บน line vty',
        'TFTP (UDP 69) เบา ไม่มี Authentication และไม่เข้ารหัส เหมาะสำหรับโอนย้าย IOS Image/Config ในเครือข่ายปิดที่เชื่อถือได้ ส่วน FTP (TCP 21 Control + TCP 20 Data) น่าเชื่อถือกว่าด้วย TCP มี Username/Password แต่ยังเป็น Plaintext (ควรใช้ SFTP/SCP แทนในระบบจริง)',
      ],
      codeExample: {
        title: 'เปิดใช้งาน SSHv2 และปิด Telnet บน Cisco IOS',
        language: 'cisco-ios',
        snippet: `R1(config)# hostname R1-EDGE
R1-EDGE(config)# ip domain-name corp.local
R1-EDGE(config)# username admin privilege 15 secret C1sc0#Str0ng!
R1-EDGE(config)# crypto key generate rsa modulus 2048
R1-EDGE(config)# ip ssh version 2
R1-EDGE(config)# line vty 0 4
R1-EDGE(config-line)# login local
R1-EDGE(config-line)# transport input ssh`,
      },
    },
  ],
  cheatSheet: [
    {
      command: 'show ip nat translations / show ip nat statistics',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบตารางการแปล IP/Port ของ NAT/PAT และสถิติ Hit/Miss รวมถึงพอร์ต Inside/Outside',
      example: 'R1# show ip nat translations',
    },
    {
      command: 'ip helper-address <dhcp-server-ip>',
      mode: 'Interface Config (config-if)#',
      descriptionTh: 'เปิด DHCP Relay บน Gateway Interface ฝั่ง Client เพื่อส่งต่อ Broadcast เป็น Unicast ไปยัง DHCP Server',
      example: 'R1(config-if)# ip helper-address 10.10.10.100',
    },
    {
      command: 'show ip dhcp binding',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูรายการ IP Address ที่ Router แจกให้ลูกข่ายไปแล้วพร้อม MAC Address และเวลาหมดอายุ Lease',
      example: 'R1# show ip dhcp binding',
    },
    {
      command: 'show ntp status / show ntp associations',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบว่านาฬิกาซิงก์แล้วหรือไม่ (synchronized), ค่า Stratum และสถานะ NTP Server ที่เชื่อมต่อ',
      example: 'R1# show ntp associations',
    },
    {
      command: 'logging host <ip> / logging trap <level>',
      mode: 'Global Config (config)#',
      descriptionTh: 'ระบุ IP ของ Syslog Server และระดับความรุนแรงสูงสุดที่จะส่ง (ส่งตั้งแต่ 0 จนถึง level ที่ระบุ)',
      example: 'R1(config)# logging trap warnings',
    },
    {
      command: 'show logging',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูการตั้งค่า Syslog Server, ระดับ Trap และข้อความ Log ที่เก็บไว้ใน Buffer ของอุปกรณ์',
      example: 'R1# show logging',
    },
    {
      command: 'crypto key generate rsa modulus 2048',
      mode: 'Global Config (config)#',
      descriptionTh: 'สร้างคู่กุญแจ RSA ขนาด 2048 บิตเพื่อเปิดใช้งานเซิร์ฟเวอร์ SSHv2 บน Cisco IOS',
      example: 'R1(config)# crypto key generate rsa modulus 2048',
    },
    {
      command: 'show ip ssh',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบเวอร์ชัน SSH ที่เปิดใช้งาน, ค่า Timeout และจำนวนครั้งที่ล็อกอินผิดพลาดได้',
      example: 'R1# show ip ssh',
    },
  ],
  miniQuiz: [
    {
      id: 'd4-q1',
      questionEn:
        'A host at 192.168.10.25 sends HTTPS traffic to an external web server at 198.51.100.80. The edge router performs PAT using its outside interface IP 203.0.113.2. What is the Inside Global address?',
      questionTh:
        'เครื่องลูกข่าย 192.168.10.25 ส่งทราฟฟิก HTTPS ไปยังเว็บเซิร์ฟเวอร์ภายนอก 198.51.100.80 โดย Edge Router ทำ PAT ด้วย IP ขาออก 203.0.113.2 ค่า Inside Global Address คือข้อใด?',
      options: ['192.168.10.25', '203.0.113.2', '198.51.100.80', '255.255.255.0'],
      correctIndex: 1,
      explanationTh:
        'Inside Local = 192.168.10.25 (Private IP ของเครื่องภายใน), Inside Global = 203.0.113.2 (Public IP ของเครื่องภายในหลังผ่าน NAT/PAT), Outside Global/Local = 198.51.100.80 (IP ของเซิร์ฟเวอร์ภายนอก)',
    },
    {
      id: 'd4-q2',
      questionEn:
        'An administrator configures "logging trap errors" on a Cisco router. Which Syslog severity levels will be sent to the remote Syslog server?',
      questionTh:
        'ผู้ดูแลระบบตั้งค่า "logging trap errors" บน Cisco Router ระบบจะส่งข้อความ Syslog ระดับใดบ้างไปยัง Syslog Server ปลายทาง?',
      options: [
        'Level 3 only',
        'Levels 0, 1, 2, and 3',
        'Levels 3, 4, 5, 6, and 7',
        'Levels 0 through 7',
      ],
      correctIndex: 1,
      explanationTh:
        'ระดับ Errors คือ Level 3 และคำสั่ง logging trap <level> จะส่งทุกข้อความที่รุนแรงเท่ากับหรือมากกว่าระดับที่ระบุ (เลข 0 ถึง level นั้น) จึงส่ง Level 0 (Emergencies), 1 (Alerts), 2 (Critical) และ 3 (Errors)',
    },
    {
      id: 'd4-q3',
      questionEn:
        'Which QoS mechanism buffers excess traffic that exceeds a configured rate and releases it smoothly over time on an outbound interface to reduce TCP retransmissions?',
      questionTh:
        'กลไก QoS ใดที่กักเก็บทราฟฟิกส่วนเกินที่ทะลุอัตราที่กำหนดไว้ใน Buffer แล้วค่อยๆ ปล่อยออกอย่างสม่ำเสมอทางขาออก (Outbound) เพื่อลดการส่งซ้ำของ TCP?',
      options: ['Traffic Policing', 'Traffic Shaping', 'Marking with DSCP EF', 'WRED'],
      correctIndex: 1,
      explanationTh:
        'Traffic Shaping หน่วงเก็บแพ็กเก็ตส่วนเกินไว้ใน Buffer และปล่อยออกตามอัตราที่กำหนดบนขาออกเท่านั้น (Outbound) จึงลด Packet Drop และ TCP Retransmission ต่างจาก Policing ที่ตัดทิ้งหรือ Re-mark ทันที',
    },
    {
      id: 'd4-q4',
      questionEn:
        'Which SNMPv3 security level provides both message integrity/authentication and payload encryption?',
      questionTh:
        'ระดับความปลอดภัยใดของ SNMPv3 ที่ให้ทั้งการยืนยันตัวตน/ความถูกต้องของข้อมูล (Authentication) และการเข้ารหัสข้อมูล (Encryption)?',
      options: ['noAuthNoPriv', 'authNoPriv', 'authPriv', 'communityRW'],
      correctIndex: 2,
      explanationTh:
        'SNMPv3 authPriv ใช้ทั้งโปรโตคอล Authentication (เช่น SHA) และ Privacy/Encryption (เช่น AES) เพื่อป้องกันการดักอ่านและการปลอมแปลงข้อมูลการจัดการเครือข่าย',
    },
    {
      id: 'd4-q5',
      questionEn:
        'Users on VLAN 30 cannot obtain IPv4 addresses from a centralized DHCP server located in VLAN 100. Which command must be configured on the VLAN 30 default gateway interface?',
      questionTh:
        'ผู้ใช้ใน VLAN 30 ไม่สามารถรับ IPv4 จาก DHCP Server ศูนย์กลางที่อยู่ใน VLAN 100 ได้ ต้องเพิ่มคำสั่งใดบน Interface ที่เป็น Default Gateway ของ VLAN 30?',
      options: [
        'ip dhcp relay-agent <server-ip>',
        'ip helper-address <server-ip>',
        'ip nat inside source dhcp <server-ip>',
        'ip forward-protocol dhcp <server-ip>',
      ],
      correctIndex: 1,
      explanationTh:
        'คำสั่ง ip helper-address <dhcp-server-ip> บน Interface ฝั่ง Client จะแปลง DHCP Discover Broadcast ให้เป็น Unicast ส่งต่อไปยัง DHCP Server ต่าง Subnet ได้',
    },
  ],
};
