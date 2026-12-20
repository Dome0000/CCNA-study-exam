import type { StudyDomain } from '../../types';

export const DOMAIN_2_NETWORK_ACCESS: StudyDomain = {
  id: 2,
  slug: 'network-access',
  titleEn: 'Network Access',
  titleTh: 'การเข้าถึงเครือข่าย Layer 2 & Wireless',
  weightPercent: 20,
  estimatedMinutes: 80,
  descriptionTh:
    'เจาะลึกการทำงานของ Layer 2 Switching ตั้งแต่การแบ่ง VLAN และ 802.1Q Trunking, โปรโตคอลค้นหาเพื่อนบ้าน CDP/LLDP, การรวมลิงก์ด้วย EtherChannel (LACP/PAgP), Rapid-PVST+ STP ป้องกันลูป ไปจนถึงสถาปัตยกรรม Wireless LAN, CAPWAP และโหมดการทำงานของ Cisco AP',
  heroImage: 'images/campus-architecture.png',
  diagramIds: ['vlan-trunk', 'stp-election'],
  sections: [
    {
      id: 'd2-s1',
      titleTh: 'VLANs, 802.1Q Trunking, Native VLAN และ Inter-VLAN Routing',
      titleEn: 'VLANs, 802.1Q Trunking & Native VLAN',
      summaryTh:
        'VLAN (Virtual LAN) ช่วยแบ่ง Switch จริงตัวเดียวออกเป็นหลาย Broadcast Domain เชิงตรรกะ เพื่อเพิ่มความปลอดภัยและลด Broadcast Traffic ส่วน Trunk Link ใช้มาตรฐาน IEEE 802.1Q แปะ Tag ขนาด 4 ไบต์ลงใน Ethernet Frame เพื่อส่งข้อมูลหลาย VLAN ผ่านสายเส้นเดียวระหว่าง Switch หรือระหว่าง Switch กับ Router',
      keyPointsTh: [
        'Access Port เชื่อมต่อกับอุปกรณ์ปลายทาง (PC, Printer) และรับส่งได้เพียง 1 Data VLAN (ยกเว้นกรณีต่อ IP Phone ที่สามารถเพิ่ม Voice VLAN ด้วยคำสั่ง switchport voice vlan <id>)',
        '802.1Q Trunking แทรก Header ขนาด 4 Bytes (TPID 0x8100 + PCP 3-bit CoS + DEI 1-bit + VLAN ID 12-bit รองรับ VLAN 1–4094) ไว้หลัง Source MAC และจะคำนวณ FCS ใหม่',
        'Native VLAN (ค่าเริ่มต้นคือ VLAN 1) จะถูกส่งข้าม 802.1Q Trunk โดยไม่แปะ Tag (Untagged) ทั้งสองฝั่งของลิงก์ Trunk ต้องตั้ง Native VLAN ให้ตรงกัน มิฉะนั้นจะเกิด CDP mismatch warning, STP loop หรือช่องโหว่ VLAN Hopping',
        'DTP (Dynamic Trunking Protocol) เป็นโปรโตคอลของ Cisco ที่เจรจาเปิด Trunk อัตโนมัติ (dynamic desirable / dynamic auto) แนวทางปฏิบัติที่ดีด้านความปลอดภัยคือกำหนดโหมดคงที่ (switchport mode trunk หรือ access) แล้วปิด DTP ด้วย switchport nonegotiate',
        'การสื่อสารข้าม VLAN (Inter-VLAN Routing) ทำได้ 2 วิธีหลัก: Router-on-a-Stick (ใช้ Subinterface เช่น G0/0.10 พร้อม encapsulation dot1Q 10) หรือ Multilayer L3 Switch โดยสร้าง SVI (interface vlan 10) และเปิด ip routing',
      ],
      codeExample: {
        title: 'ตั้งค่า Access Port (Data + Voice) และ 802.1Q Trunk บน Cisco Switch',
        language: 'cisco-ios',
        snippet: `SW1(config)# vlan 10
SW1(config-vlan)# name USERS
SW1(config-vlan)# vlan 20
SW1(config-vlan)# name VOICE
SW1(config-vlan)# vlan 99
SW1(config-vlan)# name NATIVE_UNUSED

! กำหนด Access Port พร้อม Voice VLAN
SW1(config)# interface GigabitEthernet0/1
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# switchport voice vlan 20

! กำหนด 802.1Q Trunk และปิด DTP
SW1(config)# interface GigabitEthernet0/24
SW1(config-if)# switchport trunk encapsulation dot1q
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk native vlan 99
SW1(config-if)# switchport trunk allowed vlan 10,20,99
SW1(config-if)# switchport nonegotiate`,
      },
      examTraps: [
        {
          titleTh: 'ลืมคำว่า add ตอนเพิ่ม VLAN บน Allowed Trunk List',
          misconceptionTh:
            'ต้องการเพิ่ม VLAN 30 เข้าไปใน Trunk ที่มี VLAN 10,20 อยู่แล้ว จึงพิมพ์ switchport trunk allowed vlan 30',
          realityTh:
            'คำสั่งนั้นจะไปเขียนทับ (Overwrite) ทำให้ VLAN 10 และ 20 ถูกตัดขาดทันที! ต้องใช้คำสั่ง switchport trunk allowed vlan add 30 เสมอ',
        },
        {
          titleTh: 'สถานะ DTP: dynamic auto เจอกับ dynamic auto',
          misconceptionTh:
            'คิดว่าถ้าสองฝั่งเป็น dynamic auto ทั้งคู่ Switch จะสร้าง Trunk ให้อัตโนมัติ',
          realityTh:
            'dynamic auto เป็นฝ่ายรอรับเท่านั้น เมื่อ auto เจอ auto ลิงก์จะกลายเป็น Access Port! ต้องมีอย่างน้อยฝั่งหนึ่งเป็น trunk หรือ dynamic desirable ลิงก์จึงจะกลายเป็น Trunk',
        },
      ],
    },
    {
      id: 'd2-s2',
      titleTh: 'โปรโตคอลค้นหาอุปกรณ์ข้างเคียง: CDP และ LLDP',
      titleEn: 'Layer 2 Discovery Protocols (CDP & LLDP)',
      summaryTh:
        'CDP (Cisco Discovery Protocol) และ LLDP (Link Layer Discovery Protocol) เป็นโปรโตคอล Layer 2 ที่ใช้อ่านข้อมูลของอุปกรณ์ที่เชื่อมต่อตรงกัน (Directly Connected Neighbors) เช่น Hostname, Local/Remote Port, Platform Model และ Management IP ช่วยให้วิศวกรสร้างผังเครือข่ายและไล่สายได้รวดเร็วแม้ Layer 3 จะยังไม่ทำงาน',
      keyPointsTh: [
        'CDP เป็นมาตรฐานเฉพาะของ Cisco เปิดใช้งานเป็นค่าเริ่มต้น (Default Enabled) ส่งประกาศทุก 60 วินาที และมี Holdtime 180 วินาที',
        'LLDP (IEEE 802.1AB) เป็นมาตรฐานเปิดใช้ได้ข้ามยี่ห้อ (Vendor-Neutral) บนอุปกรณ์ Cisco IOS จะถูกปิดไว้เป็นค่าเริ่มต้น ต้องเปิดด้วยคำสั่ง lldp run ส่งประกาศทุก 30 วินาที และมี Holdtime 120 วินาที',
        'หากต้องการปิดเฉพาะพอร์ตที่หันออกไปยังเครือข่ายภายนอกหรือเครื่องผู้ใช้เพื่อป้องกันการรั่วไหลของข้อมูลอุปกรณ์ ให้ใช้ no cdp enable หรือ no lldp transmit / no lldp receive ในโหมด Interface',
      ],
      codeExample: {
        title: 'เปิดใช้งาน LLDP และตรวจสอบอุปกรณ์ข้างเคียง',
        language: 'cisco-ios',
        snippet: `SW1(config)# lldp run
SW1(config)# interface GigabitEthernet0/1
SW1(config-if)# no cdp enable
SW1(config-if)# exit

SW1# show cdp neighbors detail
-------------------------
Device ID: R1.corp.local
Entry address(es):
  IP address: 10.0.12.1
Platform: cisco ISR4331/K9, Capabilities: Router Switch IGMP
Interface: GigabitEthernet0/24, Port ID (outgoing port): GigabitEthernet0/0/0`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบ CDP และ LLDP',
        headers: ['คุณสมบัติ', 'CDP', 'LLDP (IEEE 802.1AB)'],
        rows: [
          ['มาตรฐาน', 'Cisco Proprietary', 'Vendor-Neutral Open Standard'],
          ['สถานะเริ่มต้นบน Cisco IOS', 'เปิดใช้งาน (Enabled)', 'ปิดใช้งาน (Disabled — ใช้ lldp run)'],
          ['Timer / Holdtime เริ่มต้น', '60 วินาที / 180 วินาที', '30 วินาที / 120 วินาที'],
          ['คำสั่งดูรายละเอียด', 'show cdp neighbors detail', 'show lldp neighbors detail'],
          ['ปิดเฉพาะพอร์ต', 'no cdp enable', 'no lldp transmit & no lldp receive'],
        ],
      },
    },
    {
      id: 'd2-s3',
      titleTh: 'การรวมลิงก์ด้วย EtherChannel (LACP และ PAgP)',
      titleEn: 'Link Aggregation with EtherChannel (LACP & PAgP)',
      summaryTh:
        'EtherChannel รวมพอร์ตจริงหลายพอร์ต (สูงสุด 8 พอร์ตที่ทำงานพร้อมกัน) เข้าเป็นลิงก์เชิงตรรกะเดียว (Port-Channel) เพื่อให้ได้ Bandwidth รวมที่สูงขึ้น, ทำ Load Balancing และป้องกันไม่ให้ Spanning Tree บล็อกลิงก์สำรอง นอกจากนี้หากสายเส้นใดเส้นหนึ่งขาด ทราฟฟิกจะสลับไปเส้นที่เหลือในระดับเสี้ยววินาทีโดยไม่ต้องคำนวณ STP ใหม่',
      keyPointsTh: [
        'LACP (IEEE 802.3ad / 802.1AX) เป็นมาตรฐานเปิด ใช้โหมด active (เริ่มเจรจา) และ passive (รอเจรจา) รองรับ 8 Active + 8 Standby links; การจับคู่ที่สำเร็จคือ active–active หรือ active–passive',
        'PAgP เป็นมาตรฐานของ Cisco ใช้โหมด desirable (เริ่มเจรจา) และ auto (รอเจรจา); การจับคู่ที่สำเร็จคือ desirable–desirable หรือ desirable–auto',
        'Static EtherChannel ใช้คำสั่ง channel-group <num> mode on ทั้งสองฝั่ง โดยไม่มีการส่งแพ็กเก็ตเจรจา (หากฝั่งหนึ่ง on อีกฝั่ง active/desirable ลิงก์จะไม่รวมกลุ่มและอาจเกิด STP Loop)',
        'พารามิเตอร์ที่ต้องตรงกันเป๊ะทุกพอร์ตสมาชิกก่อนรวม EtherChannel: Speed, Duplex, โหมด Access/Trunk, Access VLAN หรือ Native VLAN และ Allowed VLAN list (หมายเลข channel-group ของสองฝั่งไม่จำเป็นต้องตรงกัน)',
        'Layer 3 EtherChannel ทำได้โดยพิมพ์ no switchport บนทั้งพอร์ตสมาชิกและ interface Port-channel แล้วกำหนด IP Address บน interface Port-channel เท่านั้น',
      ],
      codeExample: {
        title: 'สร้าง Layer 2 LACP EtherChannel และตรวจสอบสถานะ (SU = Layer 2 Up)',
        language: 'cisco-ios',
        snippet: `SW1(config)# interface range GigabitEthernet0/1 - 2
SW1(config-if-range)# channel-group 1 mode active
SW1(config-if-range)# exit
SW1(config)# interface Port-channel 1
SW1(config-if)# switchport trunk encapsulation dot1q
SW1(config-if)# switchport mode trunk

SW1# show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        S - Layer2      R - Layer3      U - in use
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi0/1(P)    Gi0/2(P)`,
      },
    },
    {
      id: 'd2-s4',
      titleTh: 'Rapid-PVST+ Spanning Tree Protocol (802.1w) และกลไกป้องกัน',
      titleEn: 'Rapid-PVST+ STP: Root Election, Port Roles & Toolkit',
      summaryTh:
        'เครือข่าย Layer 2 ที่มีสายสำรองเป็นวงกลมจะเกิด Broadcast Storm, MAC Table Instability และ Multiple Frame Copies หากไม่มี Spanning Tree Protocol (STP) โดย Rapid-PVST+ (อ้างอิง IEEE 802.1w แยกคำนวณต่อ VLAN) ลดเวลาการฟื้นตัวจาก 30–50 วินาทีใน 802.1D เหลือเพียงไม่กี่วินาที',
      keyPointsTh: [
        'การเลือก Root Bridge: สวิตช์ที่มี Bridge ID (BID) ต่ำที่สุดชนะ โดย BID = Bridge Priority (ค่าเริ่มต้น 32768 + VLAN ID เรียกว่า Extended System ID ปรับได้ทีละ 4096) + Base MAC Address; สามารถกำหนดด้วย spanning-tree vlan <id> root primary หรือ priority <value>',
        'Port Roles ใน Rapid-PVST+: Root Port (1 พอร์ตต่อ Non-Root Switch ที่มี Cost ไปหา Root ต่ำสุด), Designated Port (พอร์ตส่งต่อที่ดีที่สุดบนแต่ละ Segment — พอร์ตทุกช่องบน Root Bridge เป็น DP เสมอ), Alternate Port (เส้นทางสำรองสู่ Root ในสถานะ Discarding) และ Backup Port (ลิงก์ซ้ำบน Segment เดียวกัน)',
        'Port States ใน Rapid-PVST+ เหลือเพียง 3 สถานะ: Discarding (รวม Disabled/Blocking/Listening ของ 802.1D), Learning และ Forwarding',
        'PortFast ใช้บน Access Port ที่ต่อเครื่องผู้ใช้เพื่อให้เข้าสู่ Forwarding ทันทีไม่ต้องรอ 30 วินาที และไม่สร้าง Topology Change Notification (TCN)',
        'BPDU Guard มักใช้คู่กับ PortFast หากพอร์ตได้รับ BPDU (เช่น มีคนแอบนำ Switch มาเสียบ) พอร์ตจะเข้าสู่สถานะ err-disabled ทันที ส่วน Root Guard ใช้บนพอร์ต Distribution เพื่อป้องกันไม่ให้ Switch อื่นที่ Priority ต่ำกว่าแย่งตำแหน่ง Root Bridge (เข้าสู่ root-inconsistent)',
      ],
      codeExample: {
        title: 'กำหนด Root Bridge พร้อมเปิด PortFast และ BPDU Guard',
        language: 'cisco-ios',
        snippet: `SW1(config)# spanning-tree mode rapid-pvst
SW1(config)# spanning-tree vlan 10,20 priority 4096

! เปิด PortFast และ BPDU Guard บนพอร์ตปลายทาง
SW1(config)# interface range GigabitEthernet0/10 - 20
SW1(config-if-range)# switchport mode access
SW1(config-if-range)# spanning-tree portfast
SW1(config-if-range)# spanning-tree bpduguard enable

SW1# show spanning-tree vlan 10`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบ Port States ระหว่าง 802.1D STP กับ 802.1w Rapid-PVST+',
        headers: ['802.1D (Classic STP)', '802.1w (Rapid-PVST+)', 'ส่ง/รับ Data Frame?', 'เรียนรู้ MAC?'],
        rows: [
          ['Disabled / Blocking / Listening', 'Discarding', 'ไม่ส่ง/รับ', 'ไม่เรียนรู้'],
          ['Learning', 'Learning', 'ไม่ส่ง/รับ', 'เรียนรู้ MAC'],
          ['Forwarding', 'Forwarding', 'ส่ง/รับปกติ', 'เรียนรู้ MAC'],
        ],
      },
      examTraps: [
        {
          titleTh: 'Tie-Breaker ตอนเลือก Root Port เมื่อ Root Path Cost เท่ากัน',
          misconceptionTh:
            'คิดว่าถ้า Cost ไปหา Root เท่ากัน สวิตช์จะดู Port ID ของตัวเอง (Local Port) ก่อนเสมอ',
          realityTh:
            'ลำดับ Tie-Breaker ที่ถูกต้องคือ: (1) Lowest Root Path Cost → (2) Lowest Upstream Neighbor Bridge ID → (3) Lowest Upstream Neighbor Port ID (ฝั่งส่ง BPDU) → (4) Lowest Local Port ID',
        },
      ],
    },
    {
      id: 'd2-s5',
      titleTh: 'สถาปัตยกรรม Wireless LAN, CAPWAP และโหมดของ Cisco AP',
      titleEn: 'Wireless LAN Architectures, CAPWAP & AP Modes',
      summaryTh:
        'ระบบ Wi-Fi ระดับองค์กรเปลี่ยนจาก Autonomous AP ที่ตั้งค่าทีละตัวมาเป็นสถาปัตยกรรม Split-MAC โดยมี Wireless LAN Controller (WLC) รวมศูนย์การจัดการและสร้างอุโมงค์ CAPWAP ไปยัง Lightweight AP (LAP) ทุกตัว ช่วยให้จัดการ Roaming, ช่องสัญญาณ (RF) และความปลอดภัยได้พร้อมกันทั้งองค์กร',
      keyPointsTh: [
        'ย่านความถี่ 2.4 GHz มีช่องสัญญาณที่ไม่ซ้อนทับกัน (Non-Overlapping Channels) เพียง 3 ช่องคือ 1, 6 และ 11 ส่วนย่าน 5 GHz และ 6 GHz (Wi-Fi 6E) มีช่องสัญญาณกว้างและไม่ซ้อนทับจำนวนมาก รองรับ Channel Bonding (40/80/160 MHz)',
        'Split-MAC Architecture: AP รับผิดชอบงาน Real-time (ส่ง Beacon, Probe, Encryption/Decryption เฟรม RF) ส่วน WLC รับผิดชอบงาน Management (Roaming, Security Policy, RRM, QoS, Authentication)',
        'CAPWAP (Control and Provisioning of Wireless Access Points) ใช้ 2 อุโมงค์: CAPWAP Control (UDP 5246 — เข้ารหัส DTLS เสมอ) และ CAPWAP Data (UDP 5247 — เข้ารหัส DTLS เป็นทางเลือก)',
        'โหมดการทำงานของ Cisco Lightweight AP: Local (ค่าเริ่มต้นให้บริการ Client + ส่งทราฟฟิกเข้า WLC), FlexConnect (AP ที่สาขาสลับทราฟฟิกออก Local ได้แม้ลิงก์ WAN ไป WLC ขาด), Monitor (ไม่รับ Client ใช้ตรวจจับ Rogue/IDS), Sniffer, Rogue Detector และ Bridge/Mesh',
        'แนวคิด BSS vs ESS: 1 AP (1 วิทยุ/BSSID) สร้าง Basic Service Set (BSS) เมื่อนำหลาย AP มาใช้ SSID เดียวกันเชื่อมผ่าน Distribution System (Switch) เพื่อให้ผู้ใช้ Roam ข้ามจุดได้เรียกว่า Extended Service Set (ESS)',
      ],
      comparisonTable: {
        titleTh: 'สรุปมาตรฐาน IEEE 802.11 Wireless และย่านความถี่',
        headers: ['มาตรฐาน', 'ชื่อเรียกทั่วไป', 'ย่านความถี่', 'จุดเด่นหลัก'],
        rows: [
          ['802.11a / g', 'Wi-Fi 2 / 3', '5 GHz (a) / 2.4 GHz (g)', 'ความเร็วสูงสุด 54 Mbps (OFDM)'],
          ['802.11n', 'Wi-Fi 4', '2.4 GHz และ 5 GHz', 'เริ่มใช้ MIMO และ Channel Bonding 40 MHz'],
          ['802.11ac', 'Wi-Fi 5', '5 GHz เท่านั้น', 'Downlink MU-MIMO, 80/160 MHz, 256-QAM'],
          ['802.11ax', 'Wi-Fi 6 / 6E', '2.4, 5 และ 6 GHz (6E)', 'OFDMA, Up/Down MU-MIMO, 1024-QAM ประสิทธิภาพสูงในพื้นที่หนาแน่น'],
        ],
      },
    },
  ],
  cheatSheet: [
    {
      command: 'show vlan brief',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'แสดงรายการ VLAN ทั้งหมดพร้อมสถานะและพอร์ต Access ที่สังกัดแต่ละ VLAN (ไม่แสดงพอร์ต Trunk)',
      example: 'SW1# show vlan brief',
    },
    {
      command: 'show interfaces trunk',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบพอร์ตที่เป็น Trunk, Encapsulation (802.1Q), Native VLAN และ Allowed VLANs',
      example: 'SW1# show interfaces trunk',
    },
    {
      command: 'show interfaces <int> switchport',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูรายละเอียดการตั้งค่า Admin vs Operational Mode (Access/Trunk), Voice VLAN และ DTP',
      example: 'SW1# show interfaces Gi0/1 switchport',
    },
    {
      command: 'show etherchannel summary',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ตรวจสอบสถานะ Port-Channel (SU = L2 Up, RU = L3 Up) และพอร์ตสมาชิกที่รวมกลุ่มสำเร็จ (P)',
      example: 'SW1# show etherchannel summary',
    },
    {
      command: 'show spanning-tree [vlan <id>]',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูข้อมูล Root Bridge ID, Bridge ID ของเครื่องนี้ และ Role/State/Cost ของแต่ละพอร์ต',
      example: 'SW1# show spanning-tree vlan 10',
    },
    {
      command: 'spanning-tree portfast / spanning-tree bpduguard enable',
      mode: 'Interface Config (config-if)#',
      descriptionTh: 'เปิด PortFast ให้ Access Port เข้าสู่ Forwarding ทันที และปิดพอร์ตเป็น err-disabled หากพบ BPDU',
      example: 'SW1(config-if)# spanning-tree bpduguard enable',
    },
    {
      command: 'show cdp neighbors detail',
      mode: 'Privileged EXEC (#)',
      descriptionTh: 'ดูรายละเอียดอุปกรณ์ Cisco ที่เชื่อมต่อตรง รวมถึง IP Address, รุ่น และเวอร์ชัน IOS',
      example: 'SW1# show cdp neighbors detail',
    },
    {
      command: 'lldp run / show lldp neighbors',
      mode: 'Global Config / Privileged EXEC',
      descriptionTh: 'เปิดใช้งาน LLDP แบบ Global และตรวจสอบอุปกรณ์เพื่อนบ้านแบบข้ามยี่ห้อ (IEEE 802.1AB)',
      example: 'SW1# show lldp neighbors',
    },
    {
      command: 'channel-group <num> mode {active | passive | desirable | auto | on}',
      mode: 'Interface Config (config-if)#',
      descriptionTh: 'นำพอร์ตจริงเข้าสู่กลุ่ม EtherChannel ด้วย LACP (active/passive), PAgP หรือ Static (on)',
      example: 'SW1(config-if-range)# channel-group 1 mode active',
    },
  ],
  miniQuiz: [
    {
      id: 'd2-q1',
      questionEn:
        'An engineer configures Gi0/1 and Gi0/2 on SW1 with "channel-group 1 mode passive". Which channel-group mode must be configured on SW2 to successfully form an LACP EtherChannel?',
      questionTh:
        'วิศวกรตั้งค่าพอร์ต Gi0/1 และ Gi0/2 บน SW1 เป็น "channel-group 1 mode passive" ฝั่ง SW2 จะต้องตั้งค่า mode ใดเพื่อให้สร้าง LACP EtherChannel ได้สำเร็จ?',
      options: ['mode passive', 'mode active', 'mode desirable', 'mode on'],
      correctIndex: 1,
      explanationTh:
        'LACP ใช้โหมด active (เริ่มส่ง LACPDU เจรจา) และ passive (รอรับ) เมื่อ SW1 เป็น passive ฝั่ง SW2 ต้องเป็น active เท่านั้นจึงจะเจรจาสำเร็จ ส่วน desirable เป็นของ PAgP และ on ไม่ส่ง LACPDU จึงไม่รวมกลุ่มกับ passive',
    },
    {
      id: 'd2-q2',
      questionEn:
        'Which switch becomes the Rapid-PVST+ Root Bridge for VLAN 10 given the following Bridge IDs? SW1: Priority 32778, MAC 000c.1111.aaaa; SW2: Priority 28682, MAC 000c.9999.ffff; SW3: Priority 32778, MAC 000c.0001.bbbb; SW4: Priority 36874, MAC 000c.0000.0001.',
      questionTh:
        'สวิตช์ตัวใดจะได้รับเลือกเป็น Root Bridge ของ VLAN 10 ใน Rapid-PVST+ เมื่อมีค่า Bridge ID ดังนี้: SW1 (Priority 32778, MAC 000c.1111.aaaa), SW2 (Priority 28682, MAC 000c.9999.ffff), SW3 (Priority 32778, MAC 000c.0001.bbbb), SW4 (Priority 36874, MAC 000c.0000.0001)?',
      options: ['SW1', 'SW2', 'SW3', 'SW4'],
      correctIndex: 1,
      explanationTh:
        'การเลือก Root Bridge พิจารณาค่า Bridge Priority (รวม Extended System ID) ที่ต่ำที่สุดก่อนเสมอ! SW2 มี Priority 28682 (28672 + 10) ซึ่งต่ำกว่าทุกตัว จึงชนะเป็น Root Bridge ทันทีโดยไม่ต้องเปรียบเทียบ MAC Address',
    },
    {
      id: 'd2-q3',
      questionEn:
        'What happens immediately when a Cisco switch port configured with PortFast and BPDU Guard receives a BPDU from a newly connected rogue switch?',
      questionTh:
        'จะเกิดอะไรขึ้นทันทีเมื่อพอร์ต Cisco Switch ที่เปิดใช้งาน PortFast และ BPDU Guard ได้รับ BPDU จากสวิตช์ที่ถูกนำมาเสียบโดยไม่ได้รับอนุญาต?',
      options: [
        'The port transitions to Rapid-PVST+ Alternate role and stays up',
        'The port enters the err-disabled state and shuts down',
        'The port strips the BPDU and forwards normal user traffic',
        'The switch automatically elects the rogue switch as Root Bridge',
      ],
      correctIndex: 1,
      explanationTh:
        'BPDU Guard ออกแบบมาเพื่อปกป้องพอร์ต Access/PortFast เมื่อได้รับ BPDU แม้แต่เฟรมเดียว พอร์ตจะถูกปิดเข้าสู่สถานะ err-disabled ทันทีเพื่อป้องกัน Layer 2 Loop ต้องแก้ต้นเหตุแล้วสั่ง shutdown / no shutdown (หรือใช้ errdisable recovery)',
    },
    {
      id: 'd2-q4',
      questionEn:
        'Which Cisco Lightweight AP mode allows a remote branch office AP to continue switching local wireless client traffic even if the WAN link to the central WLC fails?',
      questionTh:
        'โหมดการทำงานใดของ Cisco Lightweight AP ที่ช่วยให้ AP ณ สำนักงานสาขายังสามารถส่งต่อทราฟฟิกของลูกข่าย Wi-Fi ภายในสาขาต่อไปได้ แม้ลิงก์ WAN ที่เชื่อมไปยัง WLC ศูนย์กลางจะขาด?',
      options: ['Local mode', 'Monitor mode', 'FlexConnect mode', 'Sniffer mode'],
      correctIndex: 2,
      explanationTh:
        'FlexConnect (เดิมชื่อ H-REAP) รองรับ Local Switching และโหมด Standalone เมื่อการเชื่อมต่อ CAPWAP ไปยัง WLC ที่สำนักงานใหญ่ขาดหายไป ทำให้ผู้ใช้ที่สาขายังใช้งานเครือข่ายท้องถิ่นได้ต่อเนื่อง',
    },
    {
      id: 'd2-q5',
      questionEn:
        'Which UDP ports are used by CAPWAP for control traffic and data traffic between a Lightweight AP and a Wireless LAN Controller?',
      questionTh:
        'โปรโตคอล CAPWAP ใช้พอร์ต UDP หมายเลขใดสำหรับทราฟฟิก Control และทราฟฟิก Data ระหว่าง Lightweight AP กับ WLC?',
      options: [
        'UDP 161 (Control) and UDP 162 (Data)',
        'UDP 1812 (Control) and UDP 1813 (Data)',
        'UDP 5246 (Control) and UDP 5247 (Data)',
        'UDP 67 (Control) and UDP 68 (Data)',
      ],
      correctIndex: 2,
      explanationTh:
        'CAPWAP ใช้ UDP 5246 สำหรับ Control Tunnel (เข้ารหัส DTLS เสมอ) และ UDP 5247 สำหรับ Data Tunnel ส่วน 161/162 คือ SNMP, 1812/1813 คือ RADIUS และ 67/68 คือ DHCP',
    },
  ],
};
