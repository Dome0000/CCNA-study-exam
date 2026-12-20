import type { StudyDomain } from '../../types';

export const DOMAIN_5_SECURITY: StudyDomain = {
  id: 5,
  slug: 'security-fundamentals',
  titleEn: 'Security Fundamentals',
  titleTh: 'พื้นฐานความมั่นคงปลอดภัยเครือข่าย',
  weightPercent: 15,
  estimatedMinutes: 70,
  descriptionTh:
    'เสริมเกราะป้องกันเครือข่ายตามแนวทาง Cisco Security ครอบคลุม CIA Triad, ภัยคุกคามและการป้องกัน, การควบคุมสิทธิ์แบบ AAA (RADIUS vs TACACS+), การเขียนและวางตำแหน่ง Standard & Extended ACLs, การป้องกัน Layer 2 (Port Security, DHCP Snooping, DAI), ความปลอดภัยไร้สาย WPA2/WPA3 และ IPsec VPN',
  heroImage: 'images/security-defense-layers.png',
  diagramIds: ['acl-direction'],
  sections: [
    {
      id: 'd5-s1',
      titleTh: 'หลักการ Security, ภัยคุกคาม, Device Hardening และ AAA (TACACS+ vs RADIUS)',
      titleEn: 'Security Concepts, Threats, Hardening & AAA',
      summaryTh:
        'ความมั่นคงปลอดภัยเริ่มต้นจากหลัก CIA Triad (Confidentiality, Integrity, Availability) การรู้เท่าทันภัยคุกคามตั้งแต่ Social Engineering ไปจนถึงการโจมตีเครือข่าย การปิดจุดอ่อนของอุปกรณ์ (Hardening) และการรวมศูนย์การควบคุมสิทธิ์ผ่านเซิร์ฟเวอร์ AAA',
      keyPointsTh: [
        'แนวคิดหลักด้านความมั่นคงปลอดภัย: Threat (ภัยคุกคามที่อาจเกิด), Vulnerability (ช่องโหว่ของระบบ), Exploit (วิธีการเจาะช่องโหว่) และ Mitigation (มาตรการลดความเสี่ยงแบบ Defense-in-Depth)',
        'การ Hardening อุปกรณ์ Cisco IOS: ใช้ enable secret (แฮชแบบ SHA-256/scrypt แทน enable password), ใช้ service password-encryption (เข้ารหัส Type 7 อ่อนๆ เฉพาะซ่อนจากสายตา), ใช้ SSHv2 แทน Telnet, ตั้ง exec-timeout บน console/vty, ตั้ง login block-for ป้องกัน Brute-force และปิดพอร์ตที่ไม่ได้ใช้ด้วย shutdown',
        'AAA ย่อมาจาก Authentication (ยืนยันตัวตน — คุณคือใคร?), Authorization (กำหนดสิทธิ์ — คุณทำอะไรได้บ้าง?) และ Accounting (บันทึกประวัติ — คุณทำอะไรไปเมื่อไหร่?)',
        'TACACS+ vs RADIUS: TACACS+ (Cisco, TCP 49) เข้ารหัสแพ็กเก็ตทั้งหมดและแยก A-A-A อิสระ เหมาะกับ Device Administration (ควบคุมคำสั่ง CLI รายคำสั่ง) ส่วน RADIUS (Open Standard, UDP 1812/1813) เข้ารหัสเฉพาะ Password และรวม Authentication+Authorization ไว้ด้วยกัน เหมาะกับ Network Access (802.1X, Wi-Fi, VPN)',
      ],
      comparisonTable: {
        titleTh: 'เปรียบเทียบ TACACS+ และ RADIUS ที่ออกสอบ CCNA บ่อยมาก',
        headers: ['คุณสมบัติ', 'TACACS+', 'RADIUS'],
        rows: [
          ['มาตรฐาน', 'Cisco Proprietary (ส่วนใหญ่)', 'IETF Open Standard'],
          ['Transport & Port', 'TCP 49', 'UDP 1812 (Auth) / 1813 (Acct) (เดิม 1645/1646)'],
          ['การเข้ารหัส (Encryption)', 'เข้ารหัสทั้ง Body ของแพ็กเก็ต', 'เข้ารหัสเฉพาะฟิลด์ Password เท่านั้น'],
          ['สถาปัตยกรรม AAA', 'แยก Authentication, Authorization, Accounting อิสระ', 'รวม Authentication + Authorization ไว้ในขั้นตอนเดียว'],
          ['การใช้งานที่เหมาะสม', 'Device Admin (ควบคุมคำสั่ง CLI ทีละคำสั่ง)', 'Network Access Control (802.1X, Wi-Fi Enterprise, VPN)'],
        ],
      },
    },
    {
      id: 'd5-s2',
      titleTh: 'Standard & Extended IPv4 Access Control Lists (ACLs) และกฎการวางตำแหน่ง',
      titleEn: 'Standard & Extended IPv4 ACLs & Placement Rules',
      summaryTh:
        'ACL คือรายการกฎเกณฑ์แบบเรียงลำดับบนลงล่าง (Top-Down) สำหรับกรองแพ็กเก็ตที่วิ่งผ่าน Interface ของ Router หรือใช้คัดเลือกทราฟฟิกให้ NAT/QoS ความแม่นยำในการคำนวณ Wildcard Mask, ทิศทาง in/out และตำแหน่งที่วาง ACL คือหัวใจสำคัญของหัวข้อนี้',
      keyPointsTh: [
        'การทำงานของ ACL: ตรวจทีละบรรทัดจากบนลงล่าง เจอบรรทัดแรกที่ตรงเงื่อนไข (First Match) จะทำงานทันทีและหยุดตรวจบรรทัดถัดไป; ท้ายทุก ACL มีกฎซ่อนอยู่คือ Implicit "deny any" ดังนั้นถ้าเขียนแต่ deny โดยไม่มี permit อย่างน้อย 1 บรรทัด ทราฟฟิกทั้งหมดจะถูกบล็อก!',
        'Standard ACL (หมายเลข 1–99, 1300–1999) กรองได้เฉพาะ Source IP Address เท่านั้น → กฎการวางตำแหน่ง: วางให้ "ใกล้ปลายทาง (Closest to Destination)" มากที่สุด เพื่อไม่ให้เผลอบล็อกต้นทางไม่ให้ไป Subnet อื่น',
        'Extended ACL (หมายเลข 100–199, 2000–2699) กรองได้ทั้ง Source IP, Destination IP, Protocol (TCP/UDP/ICMP/IP) และหมายเลข Port → กฎการวางตำแหน่ง: วางให้ "ใกล้ต้นทาง (Closest to Source)" มากที่สุด เพื่อทิ้งทราฟฟิกที่ไม่ต้องการตั้งแต่ต้นทางไม่ให้เปลือง Bandwidth',
        'Wildcard Mask (Inverted Mask = 255.255.255.255 - Subnet Mask): บิต 0 = ต้องตรงเป๊ะ (Match), บิต 1 = ไม่สนใจ (Ignore); คีย์เวิร์ดลัด host x.x.x.x เท่ากับ x.x.x.x 0.0.0.0 และ any เท่ากับ 0.0.0.0 255.255.255.255',
        '1 Interface สามารถผูก IPv4 ACL ได้สูงสุด 1 ตัวต่อทิศทาง (1 inbound และ 1 outbound) ด้วยคำสั่ง ip access-group <name|num> {in | out} และควรใช้ Named ACL เพราะแก้ไขแทรก/ลบบรรทัดด้วย Sequence Number ได้ง่าย',
      ],
      codeExample: {
        title: 'สร้าง Named Extended ACL และผูกบน Interface ใกล้ต้นทาง (Inbound)',
        language: 'cisco-ios',
        snippet: `! บล็อก Subnet 192.168.10.0/24 ไม่ให้เข้า HTTP/HTTPS ไปยัง Server 10.20.30.10 แต่อนุญาตทราฟฟิกอื่นทั้งหมด
R1(config)# ip access-list extended BLOCK_WEB_TO_SRV
R1(config-ext-nacl)# 10 deny tcp 192.168.10.0 0.0.0.255 host 10.20.30.10 eq 80
R1(config-ext-nacl)# 20 deny tcp 192.168.10.0 0.0.0.255 host 10.20.30.10 eq 443
R1(config-ext-nacl)# 30 permit ip any any
R1(config-ext-nacl)# exit

R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip access-group BLOCK_WEB_TO_SRV in

R1# show access-lists`,
      },
      examTraps: [
        {
          titleTh: 'ลืมกฎ Implicit Deny Any และวาง Standard ACL ใกล้ต้นทาง',
          misconceptionTh:
            'เขียน Extended ACL บรรทัดเดียวว่า "deny tcp any host 10.1.1.5 eq 23" แล้วผูกเข้า Interface โดยไม่เพิ่ม permit ip any any',
          realityTh:
            'ทราฟฟิกทุกชนิด (รวมถึง HTTPS, DNS, Ping) จะถูก Implicit deny any ท้าย ACL บล็อกทั้งหมด! ต้องใส่ permit ip any any ต่อท้ายเสมอเมื่อเจตนาเพียงแค่บล็อกบางโปรโตคอล',
        },
        {
          titleTh: 'วาง ACL ขาออก (out) กับทราฟฟิกที่ Router สร้างเอง',
          misconceptionTh:
            'คิดว่า Outbound ACL บน Router จะกรองแพ็กเก็ตที่ตัว Router เองสร้างขึ้น (เช่น Ping จากตัว Router ออกไป)',
          realityTh:
            'Outbound ACL บน Cisco IOS กรองเฉพาะ Transit Traffic ที่วิ่งผ่าน Router เท่านั้น ไม่กรอง Locally Generated Traffic ที่ตัว Router สร้างเอง',
        },
      ],
    },
    {
      id: 'd5-s3',
      titleTh: 'Layer 2 Security: Port Security, DHCP Snooping และ Dynamic ARP Inspection',
      titleEn: 'Layer 2 Security: Port Security, DHCP Snooping & DAI',
      summaryTh:
        'การโจมตีภายใน LAN เช่น MAC Flooding, Rogue DHCP Server และ ARP Spoofing (Man-in-the-Middle) เกิดขึ้นที่ Layer 2 ซึ่ง Firewall ทั่วไปมองไม่เห็น Switch จึงมีชุดกลไกป้องกัน 3 ประสานที่ต้องตั้งค่าให้ทำงานร่วมกันอย่างถูกต้อง',
      keyPointsTh: [
        'Port Security ใช้จำกัดจำนวนหรือระบุ MAC Address บน Access Port (ต้องตั้ง switchport mode access ก่อนเสมอ!) รองรับการเรียนรู้แบบ Static, Dynamic และ Sticky (บันทึก MAC ลง Running-Config อัตโนมัติ)',
        'Violation Modes ของ Port Security: Protect (ทิ้งเฟรมแปลกปลอม เงียบไม่แจ้งเตือน), Restrict (ทิ้งเฟรม + ส่ง Syslog/SNMP + นับ Violation counter) และ Shutdown (ค่าเริ่มต้น — ปิดพอร์ตเข้า err-disabled ทันที + แจ้งเตือน)',
        'DHCP Snooping ป้องกัน Rogue DHCP Server โดยแบ่งพอร์ตเป็น Trusted (พอร์ตที่ต่อกับ DHCP Server จริงหรือ Uplink ไปหา Server) และ Untrusted (ค่าเริ่มต้นทุกพอร์ต — บล็อก DHCP Offer/ACK จากพอร์ตเหล่านี้) พร้อมสร้างตาราง DHCP Snooping Binding Database (MAC + IP + VLAN + Port)',
        'Dynamic ARP Inspection (DAI) ป้องกัน ARP Spoofing / ARP Poisoning (Man-in-the-Middle) โดยตรวจจับ ARP Packet บนพอร์ต Untrusted แล้วนำไปเทียบกับ DHCP Snooping Binding Database หาก IP–MAC ไม่ตรงกันจะทิ้งแพ็กเก็ตทันที (จึงต้องเปิด DHCP Snooping ก่อน DAI เสมอ!)',
      ],
      codeExample: {
        title: 'ตั้งค่า Port Security, DHCP Snooping และ Dynamic ARP Inspection บน Switch',
        language: 'cisco-ios',
        snippet: `! 1) Port Security บนพอร์ตลูกข่าย
SW1(config)# interface GigabitEthernet0/5
SW1(config-if)# switchport mode access
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# switchport port-security violation restrict
SW1(config-if)# exit

! 2) DHCP Snooping + DAI สำหรับ VLAN 10 (ระบุพอร์ต Uplink เป็น Trusted)
SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10
SW1(config)# no ip dhcp snooping information option
SW1(config)# ip arp inspection vlan 10
SW1(config)# interface GigabitEthernet0/24
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# ip arp inspection trust`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบ Violation Modes ของ Switch Port Security',
        headers: ['Violation Mode', 'ทิ้งทราฟฟิกแปลกปลอม', 'ส่ง Syslog & เพิ่มตัวนับ', 'ปิดพอร์ต (err-disabled)'],
        rows: [
          ['Protect', 'ใช่', 'ไม่', 'ไม่'],
          ['Restrict', 'ใช่', 'ใช่', 'ไม่'],
          ['Shutdown (ค่าเริ่มต้น)', 'ใช่', 'ใช่', 'ใช่ (ต้อง shut/no shut หรือ errdisable recovery)'],
        ],
      },
    },
    {
      id: 'd5-s4',
      titleTh: 'ความปลอดภัยไร้สาย (WPA2 / WPA3) และ VPN (Site-to-Site / Remote-Access)',
      titleEn: 'Wireless Security (WPA2/WPA3) & VPN Fundamentals',
      summaryTh:
        'คลื่นวิทยุ Wi-Fi กระจายออกนอกตัวอาคารได้จึงต้องมีการเข้ารหัสและยืนยันตัวตนที่แข็งแกร่งตั้งแต่ WPA2 ถึง WPA3 ขณะที่การเชื่อมต่อข้ามอินเทอร์เน็ตระหว่างสาขาหรือพนักงาน Work-from-Home ต้องอาศัย VPN เข้ารหัสข้อมูลเพื่อรักษาความลับและความถูกต้องตลอดเส้นทาง',
      keyPointsTh: [
        'WPA2 ใช้มาตรฐานการเข้ารหัส AES-CCMP (แทน WEP และ WPA/TKIP ที่ถูกเจาะได้แล้ว) แบ่งเป็น Personal (Pre-Shared Key / PSK) และ Enterprise (ใช้ 802.1X/EAP ตรวจสอบสิทธิ์รายบุคคลผ่าน RADIUS Server)',
        'WPA3 แก้จุดอ่อนของ WPA2 Personal ด้วยโปรโตคอล SAE (Simultaneous Authentication of Equals / Dragonfly Handshake) ป้องกันการโจมตีแบบ Offline Dictionary Attack พร้อมให้ Forward Secrecy, บังคับใช้ Protected Management Frames (PMF / 802.11w) และใช้ GCMP-256 ในโหมด WPA3-Enterprise 192-bit',
        'Site-to-Site IPsec VPN เชื่อมเครือข่ายสำนักงานใหญ่กับสาขาแบบถาวรผ่านอินเทอร์เน็ตโดยอุปกรณ์ Gateway (Router/Firewall) ทำหน้าที่สร้างอุโมงค์เข้ารหัส แทนลูกข่ายที่ไม่ต้องติดตั้งซอฟต์แวร์เพิ่มเติม',
        'Remote-Access VPN ให้ผู้ใช้งานรายบุคคล (เช่น พนักงานนอกสถานที่) เชื่อมเข้าเครือข่ายองค์กรผ่าน Client Agent (เช่น Cisco Secure Client / AnyConnect) โดยใช้ TLS/SSL (TCP 443) หรือ IPsec/IKEv2',
      ],
    },
  ],
  cheatSheet: [
    {
      command: 'show access-lists / show ip interface <int>',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูรายการ ACL พร้อมจำนวน Hit Matches และตรวจสอบว่า ACL ใดผูกอยู่ขา in/out ของ Interface',
      example: 'R1# show access-lists',
    },
    {
      command: 'ip access-list extended <name>',
      mode: 'Global Config (config)#',
      descriptionTh: 'สร้างหรือแก้ไข Named Extended ACL โดยสามารถระบุเลขบรรทัด (Sequence Number) เพื่อแทรกหรือลบได้',
      example: 'R1(config)# ip access-list extended BRANCH_IN',
    },
    {
      command: 'ip access-group <name|num> {in | out}',
      mode: 'Interface Config (config-if)#',
      descriptionTh: 'นำ IPv4 ACL ไปใช้งานกับ Interface ในทิศทางขาเข้า (in) หรือขาออก (out)',
      example: 'R1(config-if)# ip access-group BRANCH_IN in',
    },
    {
      command: 'access-class <name|num> in',
      mode: 'Line Config (config-line)#',
      descriptionTh: 'นำ ACL ไปจำกัดสิทธิ์ IP ที่อนุญาตให้เชื่อมต่อ SSH/Telnet เข้ามาจัดการอุปกรณ์ผ่าน Line VTY',
      example: 'R1(config-line)# access-class ADMIN_SSH in',
    },
    {
      command: 'show port-security interface <int>',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบสถานะ Port Security, จำนวน MAC สูงสุด, Violation Mode และตัวนับ Violation ของพอร์ต',
      example: 'SW1# show port-security interface Gi0/5',
    },
    {
      command: 'show ip dhcp snooping binding',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูตาราง Binding (MAC–IP–Lease–VLAN–Interface) ที่ DHCP Snooping สร้างไว้และ DAI นำไปอ้างอิง',
      example: 'SW1# show ip dhcp snooping binding',
    },
    {
      command: 'show ip arp inspection interfaces',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบสถานะ Trusted/Untrusted และ Rate Limit ของ Dynamic ARP Inspection บนแต่ละพอร์ต',
      example: 'SW1# show ip arp inspection interfaces',
    },
    {
      command: 'aaa new-model',
      mode: 'Global Config (config)#',
      descriptionTh: 'เปิดใช้งานเฟรมเวิร์ก AAA บน Cisco IOS ก่อนตั้งค่าเชื่อมต่อเซิร์ฟเวอร์ TACACS+ หรือ RADIUS',
      example: 'R1(config)# aaa new-model',
    },
    {
      command: 'login block-for <sec> attempts <n> within <sec>',
      mode: 'Global Config (config)#',
      descriptionTh: 'บล็อกการล็อกอินชั่วคราวเมื่อมีการเดารหัสผ่านผิดเกินจำนวนครั้งที่กำหนดเพื่อป้องกัน Brute-force',
      example: 'R1(config)# login block-for 120 attempts 3 within 60',
    },
  ],
  miniQuiz: [
    {
      id: 'd5-q1',
      questionEn:
        'Which AAA protocol uses TCP port 49, encrypts the entire packet payload, and separates Authentication, Authorization, and Accounting into independent processes?',
      questionTh:
        'โปรโตคอล AAA ใดที่ใช้ TCP Port 49, เข้ารหัสข้อมูลทั้งแพ็กเก็ต และแยกการทำงานของ Authentication, Authorization และ Accounting ออกจากกันอย่างอิสระ?',
      options: ['RADIUS', 'TACACS+', 'LDAP', 'Kerberos'],
      correctIndex: 1,
      explanationTh:
        'TACACS+ ใช้ TCP 49 เข้ารหัสทั้ง Body ของแพ็กเก็ต และแยก A-A-A ออกจากกัน ทำให้ควบคุมสิทธิ์การพิมพ์คำสั่ง CLI รายคำสั่งได้ละเอียด ต่างจาก RADIUS ที่ใช้ UDP 1812/1813 เข้ารหัสเฉพาะ Password และรวม Auth+Authz ไว้ด้วยกัน',
    },
    {
      id: 'd5-q2',
      questionEn:
        'According to Cisco best practices, where should a Standard IPv4 ACL be placed to minimize unintended traffic blocking?',
      questionTh:
        'ตามแนวทางปฏิบัติที่ดีของ Cisco ควรวาง Standard IPv4 ACL ไว้ที่ตำแหน่งใดเพื่อลดโอกาสที่จะเผลอบล็อกทราฟฟิกอื่นโดยไม่ตั้งใจ?',
      options: [
        'As close to the source as possible',
        'As close to the destination as possible',
        'Only on the core layer loopback interface',
        'On every switch access port in the VLAN',
      ],
      correctIndex: 1,
      explanationTh:
        'Standard ACL กรองได้เฉพาะ Source IP Address เท่านั้น หากวางใกล้ต้นทางจะบล็อกต้นทางไม่ให้ส่งไปปลายทางอื่นๆ ทั้งหมดด้วย จึงต้องวางใกล้ปลายทาง (Closest to Destination) ส่วน Extended ACL วางใกล้ต้นทาง (Closest to Source)',
    },
    {
      id: 'd5-q3',
      questionEn:
        'Which Layer 2 security feature relies directly on the DHCP Snooping Binding Database to prevent ARP spoofing and Man-in-the-Middle attacks?',
      questionTh:
        'ฟีเจอร์ความปลอดภัย Layer 2 ใดที่ต้องพึ่งพาฐานข้อมูล DHCP Snooping Binding Database โดยตรงในการป้องกันการโจมตีแบบ ARP Spoofing และ Man-in-the-Middle?',
      options: ['BPDU Guard', 'Port Security', 'Dynamic ARP Inspection (DAI)', 'Storm Control'],
      correctIndex: 2,
      explanationTh:
        'Dynamic ARP Inspection (DAI) ตรวจสอบความถูกต้องของการจับคู่ IP–MAC ในแพ็กเก็ต ARP จากพอร์ต Untrusted เทียบกับตาราง DHCP Snooping Binding Database (หรือ ARP ACL สำหรับเครื่อง Static IP) หากไม่ตรงกันจะทิ้งแพ็กเก็ตทันที',
    },
    {
      id: 'd5-q4',
      questionEn:
        'Which wildcard mask matches all hosts in the subnet 192.168.32.0/21?',
      questionTh:
        'Wildcard Mask ใดที่ตรงกับเครื่องทั้งหมดใน Subnet 192.168.32.0/21?',
      options: ['0.0.3.255', '0.0.7.255', '0.0.15.255', '255.255.248.0'],
      correctIndex: 1,
      explanationTh:
        'Subnet Mask ของ /21 คือ 255.255.248.0 เมื่อนำ 255.255.255.255 มาลบออกจะได้ Wildcard Mask = 0.0.7.255 (ครอบคลุม 192.168.32.0 ถึง 192.168.39.255)',
    },
    {
      id: 'd5-q5',
      questionEn:
        'Which key enhancement in WPA3-Personal replaces the traditional 4-way PSK handshake to protect against offline dictionary attacks and provide forward secrecy?',
      questionTh:
        'กลไกสำคัญใดใน WPA3-Personal ที่เข้ามาแทนที่การยืนยันตัวตนด้วย PSK แบบเดิม เพื่อป้องกันการโจมตีแบบ Offline Dictionary Attack และเพิ่มคุณสมบัติ Forward Secrecy?',
      options: [
        'TKIP with MIC',
        'Simultaneous Authentication of Equals (SAE)',
        'WEP 128-bit IV',
        'LEAP Authentication',
      ],
      correctIndex: 1,
      explanationTh:
        'WPA3-Personal ใช้โปรโตคอล SAE (Simultaneous Authentication of Equals / Dragonfly Handshake) ทำให้ผู้โจมตีไม่สามารถดักจับ Handshake ไปแกะรหัสผ่านแบบออฟไลน์ได้ และหากรหัสผ่านรั่วไหลในอนาคตก็ไม่สามารถถอดรหัสข้อมูลที่ดักจับไว้ก่อนหน้าได้ (Forward Secrecy)',
    },
  ],
};
