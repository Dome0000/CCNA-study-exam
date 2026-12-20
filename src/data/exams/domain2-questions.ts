import type { ExamQuestion } from '../../types';

export const DOMAIN2_QUESTIONS: ExamQuestion[] = [
  {
    id: 'D2-001',
    domainId: 2,
    topicTag: 'VLANs & Access Ports',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'A network administrator wants to statically assign FastEthernet0/12 on a Cisco switch to VLAN 20 for a new accounting workstation and ensure the port never negotiates a trunk. Which pair of interface configuration commands achieves this?',
    questionTh:
      'ผู้ดูแลระบบต้องการกำหนดพอร์ต FastEthernet0/12 บนสวิตช์ Cisco ให้อยู่ใน VLAN 20 แบบถาวรสำหรับคอมพิวเตอร์แผนกบัญชี และป้องกันไม่ให้พอร์ตเจรจาเปลี่ยนเป็น Trunk ชุดคำสั่งระดับอินเทอร์เฟซคู่ใดถูกต้อง?',
    options: [
      'switchport mode access and switchport access vlan 20',
      'switchport mode dynamic auto and switchport access vlan 20',
      'switchport mode trunk and switchport trunk native vlan 20',
      'switchport mode access and switchport voice vlan 20',
    ],
    correctIndices: [0],
    explanationTh:
      'คำสั่ง "switchport mode access" บังคับให้พอร์ตทำงานเป็น Access Port ถาวร (ปิดการเจรจา Trunk) และ "switchport access vlan 20" กำหนดให้พอร์ตอยู่ใน Data VLAN 20 ตัวเลือก B ผิดเพราะ dynamic auto ยังสามารถเจรจาเป็น Trunk ได้หากอีกฝั่งส่ง DTP, ตัวเลือก C ตั้งพอร์ตเป็น Trunk ซึ่งไม่เหมาะกับเครื่องคอมพิวเตอร์ปลายทาง และตัวเลือก D กำหนดเป็น Voice VLAN สำหรับ IP Phone ไม่ใช่ Data VLAN สำหรับเวิร์กสเตชัน',
    explanationEn:
      '"switchport mode access" statically forces access mode (disabling trunk negotiation), and "switchport access vlan 20" assigns the port to data VLAN 20.',
    examTipTh:
      'สำหรับ Access Port ให้จำคู่คำสั่งมาตรฐาน: switchport mode access + switchport access vlan <id> (และหากยังไม่มี VLAN ในฐานข้อมูล IOS จะสร้างให้อัตโนมัติ)',
  },
  {
    id: 'D2-002',
    domainId: 2,
    topicTag: '802.1Q Trunking',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'Workstations in VLAN 30 connected to SW1 cannot reach servers in VLAN 30 connected to SW2 across the trunk link GigabitEthernet0/1. Based on the CLI output from SW1, what is causing the connectivity failure?',
    questionTh:
      'เครื่องคอมพิวเตอร์ใน VLAN 30 บนสวิตช์ SW1 ไม่สามารถสื่อสารกับเซิร์ฟเวอร์ใน VLAN 30 บน SW2 ผ่านลิงก์ Trunk GigabitEthernet0/1 ได้ จากผลลัพธ์ CLI ของ SW1 สาเหตุใดทำให้การเชื่อมต่อล้มเหลว?',
    cliExhibit: {
      deviceName: 'SW1',
      command: 'show interfaces trunk',
      output: `Port        Mode         Encapsulation  Status        Native vlan
Gi0/1       on           802.1q         trunking      99

Port        Vlans allowed on trunk
Gi0/1       1,10,20,99

Port        Vlans allowed and active in management domain
Gi0/1       1,10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi0/1       1,10,20,99`,
    },
    options: [
      'The Native VLAN on Gi0/1 must be set to VLAN 1 instead of VLAN 99.',
      'VLAN 30 is not permitted in the trunk allowed VLAN list on Gi0/1.',
      'Encapsulation on Gi0/1 should be changed from 802.1q to ISL.',
      'Spanning Tree Protocol has placed Gi0/1 in a blocking state for all VLANs.',
    ],
    correctIndices: [1],
    explanationTh:
      'ดูบรรทัด "Vlans allowed on trunk" จะเห็นเพียง 1,10,20,99 ไม่มี VLAN 30 อยู่ในรายการ จึงทำให้เฟรมของ VLAN 30 ไม่ถูกส่งข้ามลิงก์ Trunk Gi0/1 แก้ไขได้ด้วยคำสั่ง "switchport trunk allowed vlan add 30" ตัวเลือก A ผิดเพราะการใช้ Native VLAN อื่นที่ไม่ใช่ VLAN 1 (เช่น 99) เป็น Best Practice ด้านความปลอดภัย, ตัวเลือก C ผิดเพราะ 802.1Q เป็นมาตรฐานสากลและสวิตช์รุ่นใหม่ไม่รองรับ ISL แล้ว และตัวเลือก D ผิดเพราะบรรทัดสุดท้ายยืนยันว่า Gi0/1 อยู่ในสถานะ forwarding สำหรับ VLAN 1,10,20,99',
    explanationEn:
      'VLAN 30 is missing from the "Vlans allowed on trunk" list on Gi0/1 (only 1, 10, 20, 99 are allowed). Adding it with "switchport trunk allowed vlan add 30" fixes the issue.',
    examTipTh:
      'กับดัก CLI ข้อสอบ: เมื่อเพิ่ม VLAN เข้า Trunk ต้องใช้คีย์เวิร์ด "add" (switchport trunk allowed vlan add 30) ถ้าลืมคำว่า add จะเป็นการเขียนทับ VLAN เดิมทั้งหมดจนล่ม!',
  },
  {
    id: 'D2-003',
    domainId: 2,
    topicTag: 'Native VLAN Mismatch',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'Two Cisco switches are connected via an 802.1Q trunk. SW1 is configured with Native VLAN 10 while SW2 is configured with Native VLAN 20. What occurs when a host in VLAN 10 on SW1 sends a broadcast frame across the trunk?',
    questionTh:
      'สวิตช์ Cisco สองตัวเชื่อมต่อกันด้วย 802.1Q Trunk โดย SW1 ตั้ง Native VLAN เป็น 10 ส่วน SW2 ตั้ง Native VLAN เป็น 20 จะเกิดอะไรขึ้นเมื่อโฮสต์ใน VLAN 10 บน SW1 ส่ง Broadcast Frame ข้าม Trunk?',
    options: [
      'SW1 tags the frame with VLAN 10, and SW2 drops it immediately upon receipt.',
      'SW1 sends the frame untagged, and SW2 places it into VLAN 20, causing traffic leakage between VLANs.',
      'DTP automatically synchronizes both switches to use VLAN 1 as the native VLAN.',
      'The trunk interface shuts down immediately and enters err-disabled mode.',
    ],
    correctIndices: [1],
    explanationTh:
      'ในมาตรฐาน 802.1Q เฟรมที่อยู่ใน Native VLAN จะถูกส่งข้าม Trunk แบบ "ไม่ติด Tag (Untagged)" ดังนั้น SW1 ส่งเฟรม VLAN 10 ออกไปโดยไม่ติด Tag และเมื่อ SW2 รับเฟรมที่ไม่มี Tag เข้ามา จะตีความว่าเป็น Native VLAN ของตัวเองคือ VLAN 20 ส่งผลให้เกิด VLAN Hopping / Traffic Leakage ข้ามระหว่าง VLAN 10 และ 20 (พร้อมทั้ง CDP แจ้งเตือน Native VLAN mismatch) ตัวเลือก A ผิดเพราะ Native VLAN ไม่ติด Tag, ตัวเลือก C ผิดเพราะ DTP ไม่ซิงก์ค่า Native VLAN และตัวเลือก D ผิดเพราะพอร์ตไม่ได้เข้า err-disabled โดยอัตโนมัติ',
    explanationEn:
      '802.1Q sends native VLAN frames untagged. SW1 transmits VLAN 10 frames untagged, and SW2 assigns incoming untagged frames to its own native VLAN (VLAN 20), merging the two VLANs.',
    examTipTh:
      'Native VLAN = ส่งแบบ Untagged! หากตั้ง Native VLAN ไม่ตรงกันสองฝั่ง เฟรมจะรั่วข้าม VLAN กันทันที และจะเห็น Log "%CDP-4-NATIVE_VLAN_MISMATCH"',
  },
  {
    id: 'D2-004',
    domainId: 2,
    topicTag: 'DTP Trunk Negotiation',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'Which two DTP switchport mode combinations between two directly connected Cisco switches will successfully form an 802.1Q trunk link? (Choose two.)',
    questionTh:
      'การจับคู่โหมด DTP Switchport ระหว่างสวิตช์ Cisco สองตัวที่ต่อตรงกันคู่ใด 2 คู่ที่จะสร้างลิงก์ 802.1Q Trunk ได้สำเร็จ? (เลือก 2 ข้อ)',
    options: [
      'dynamic auto — dynamic auto',
      'dynamic desirable — dynamic auto',
      'trunk — dynamic auto',
      'trunk — access',
      'dynamic desirable — access',
    ],
    correctIndices: [1, 2],
    selectCount: 2,
    explanationTh:
      'DTP จะเจรจาเป็น Trunk ได้เมื่อมีอย่างน้อยฝั่งหนึ่งเป็นฝ่ายรุก (dynamic desirable หรือ trunk ที่ไม่ได้ปิด DTP) และอีกฝั่งยอมรับการเป็น Trunk ดังนั้น dynamic desirable + dynamic auto และ trunk + dynamic auto จึงสร้าง Trunk สำเร็จ ส่วน dynamic auto + dynamic auto จะได้ Access ทั้งคู่เพราะต่างฝ่ายต่างรอ, trunk + access จะเชื่อมต่อผิดพลาด (Mismatch) และ dynamic desirable + access จะกลายเป็น Access',
    explanationEn:
      'A trunk forms when one side actively initiates or forces trunking (dynamic desirable or trunk) and the peer permits trunking (dynamic auto, dynamic desirable, or trunk). Auto + auto results in access mode.',
    examTipTh:
      'จำกฎ DTP ง่ายๆ: "Auto + Auto = Access" (ขี้อายทั้งคู่) แต่ถ้ามี Desirable หรือ Trunk อย่างน้อย 1 ฝั่ง (และอีกฝั่งไม่ใช่ Access) = Trunk แน่นอน!',
  },
  {
    id: 'D2-005',
    domainId: 2,
    topicTag: 'Voice VLAN',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'A Cisco IP phone is connected to switch port Fa0/5, and a user PC is connected to the PC port on the back of the IP phone. The PC belongs to VLAN 10 and the IP phone belongs to VLAN 100. How does the switch handle frames on Fa0/5 when configured with "switchport access vlan 10" and "switchport voice vlan 100"?',
    questionTh:
      'โทรศัพท์ Cisco IP Phone ต่อเข้าพอร์ต Fa0/5 ของสวิตช์ และคอมพิวเตอร์ผู้ใช้ต่อเข้าพอร์ตหลัง IP Phone โดย PC อยู่ VLAN 10 และ IP Phone อยู่ VLAN 100 เมื่อตั้งค่า "switchport access vlan 10" และ "switchport voice vlan 100" สวิตช์จะจัดการเฟรมบนพอร์ต Fa0/5 อย่างไร?',
    options: [
      'Both PC data frames and IP phone voice frames are transmitted untagged.',
      'IP phone voice frames are tagged with 802.1Q VLAN 100, while PC data frames remain untagged in VLAN 10.',
      'PC data frames are tagged with VLAN 10, while IP phone voice frames remain untagged.',
      'The switch automatically converts Fa0/5 into a full trunk carrying all VLANs 1–4094.',
    ],
    correctIndices: [1],
    explanationTh:
      'เมื่อกำหนด Voice VLAN บน Access Port สวิตช์จะใช้ CDP/LLDP แจ้งหมายเลข Voice VLAN (100) ให้ IP Phone ทำให้เฟรมเสียงจาก IP Phone ถูกติดแท็ก 802.1Q (VLAN 100 พร้อมค่า CoS สำหรับ QoS) ส่วนเฟรมข้อมูลจาก PC จะส่งแบบ Untagged เข้าสู่ Access VLAN 10 ตัวเลือก A และ C สลับเรื่องการติดแท็กผิด และตัวเลือก D ผิดเพราะพอร์ตยังคงเป็น Access Port (Multi-VLAN Access Port) ไม่ได้เปิดให้ทุก VLAN 1–4094 ผ่าน',
    explanationEn:
      'With a voice VLAN configured on an access port, voice frames from the IP phone carry an 802.1Q VLAN 100 tag while PC data frames remain untagged in access VLAN 10.',
    examTipTh:
      'พอร์ตต่อ IP Phone + PC: Voice VLAN = Tagged (802.1Q + CoS) / Access (Data) VLAN = Untagged',
  },
  {
    id: 'D2-006',
    domainId: 2,
    topicTag: 'CDP & LLDP',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'An engineer needs to SSH into the remote switch connected to SW1 port GigabitEthernet0/2. Based on the CDP output shown, which IP address and remote interface belong to the neighboring switch?',
    questionTh:
      'วิศวกรต้องการ SSH เข้าไปยังสวิตช์ปลายทางที่ต่อกับพอร์ต GigabitEthernet0/2 ของ SW1 จากผลลัพธ์ CDP ที่แสดง IP Address และอินเทอร์เฟซฝั่งปลายทางของสวิตช์เพื่อนบ้านคือข้อใด?',
    cliExhibit: {
      deviceName: 'SW1',
      command: 'show cdp neighbors detail',
      output: `-------------------------
Device ID: DIST-SW2.corp.local
Entry address(es):
  IP address: 10.99.0.12
Platform: cisco WS-C3650-24PS,  Capabilities: Router Switch IGMP
Interface: GigabitEthernet0/2,  Port ID (outgoing port): GigabitEthernet1/0/24
Holdtime : 148 sec

Version :
Cisco IOS XE Software, Version 16.12.04`,
    },
    options: [
      'IP: 10.99.0.12, Remote Interface: GigabitEthernet0/2',
      'IP: 10.99.0.12, Remote Interface: GigabitEthernet1/0/24',
      'IP: 10.99.0.1, Remote Interface: GigabitEthernet1/0/24',
      'IP: 16.12.0.4, Remote Interface: GigabitEthernet0/2',
    ],
    correctIndices: [1],
    explanationTh:
      'จากผลลัพธ์ show cdp neighbors detail: Entry address คือ IP ของอุปกรณ์เพื่อนบ้าน = 10.99.0.12, บรรทัด "Interface: GigabitEthernet0/2" คือพอร์ตฝั่ง Local ของ SW1 เอง ส่วน "Port ID (outgoing port): GigabitEthernet1/0/24" คือพอร์ตฝั่ง Remote ของ DIST-SW2 ตัวเลือก A สับสนระหว่างพอร์ต Local กับ Remote, ตัวเลือก C ใช้ IP ที่ไม่ปรากฏในเอาต์พุต และตัวเลือก D นำเลขเวอร์ชัน IOS XE 16.12.04 มาปนเป็น IP Address',
    explanationEn:
      'Entry address shows the neighbor management IP (10.99.0.12), "Interface" is the local port (Gi0/2), and "Port ID" is the remote neighbor port (Gi1/0/24).',
    examTipTh:
      'อ่าน CDP/LLDP อย่าสับสนพอร์ต: "Interface" = พอร์ตเครื่องเรา (Local) / "Port ID" = พอร์ตเพื่อนบ้าน (Remote)',
  },
  {
    id: 'D2-007',
    domainId: 2,
    topicTag: 'LLDP vs CDP',
    type: 'multiple',
    difficulty: 'foundation',
    questionEn:
      'An enterprise runs a multi-vendor campus network combining Cisco switches with third-party switches and IP phones. Which two statements accurately compare LLDP and CDP? (Choose two.)',
    questionTh:
      'องค์กรใช้งานเครือข่ายแคมปัสแบบหลายผู้ผลิต (Multi-vendor) ที่รวมสวิตช์ Cisco เข้ากับสวิตช์และ IP Phone ยี่ห้ออื่น ข้อความใด 2 ข้อเปรียบเทียบ LLDP และ CDP ได้ถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'LLDP (IEEE 802.1AB) is vendor-neutral and can discover non-Cisco directly connected neighbors.',
      'CDP is a Layer 3 protocol that can discover devices multiple router hops away.',
      'CDP is Cisco-proprietary and is typically enabled by default on Cisco IOS devices, whereas LLDP must be enabled globally with "lldp run".',
      'Enabling LLDP automatically disables CDP on all interfaces.',
      'Both CDP and LLDP require valid IPv4 addresses on interfaces before sending discovery frames.',
    ],
    correctIndices: [0, 2],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ LLDP (IEEE 802.1AB) เป็นมาตรฐานเปิดข้ามผู้ผลิต ตัวเลือก C ถูกต้องเพราะ CDP เป็นโปรโตคอลเฉพาะของ Cisco ที่เปิดใช้งานเป็นค่าเริ่มต้น ขณะที่ LLDP ต้องเปิดด้วยคำสั่ง "lldp run" ใน Global Config ตัวเลือก B ผิดเพราะทั้ง CDP และ LLDP ทำงานที่ Layer 2 เห็นเฉพาะอุปกรณ์ที่ต่อตรง (Directly Connected) ไม่ข้ามเราเตอร์, ตัวเลือก D ผิดเพราะเปิดใช้ CDP และ LLDP พร้อมกันได้ และตัวเลือก E ผิดเพราะเป็นโปรโตคอล Layer 2 ไม่จำเป็นต้องมี IP บนอินเทอร์เฟซ',
    explanationEn:
      'LLDP (IEEE 802.1AB) is vendor-neutral and disabled by default on Cisco IOS ("lldp run" enables it), while CDP is Cisco-proprietary and enabled by default. Both are Layer 2 protocols that can run simultaneously without IP addresses.',
    examTipTh:
      'จำคู่คำสั่งปิด/เปิด: CDP ปิดทั้งเครื่อง = "no cdp run" (เปิดเป็นค่าเริ่มต้น) / LLDP เปิดทั้งเครื่อง = "lldp run" (ปิดเป็นค่าเริ่มต้น)',
  },
  {
    id: 'D2-008',
    domainId: 2,
    topicTag: 'EtherChannel LACP',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'An engineer configured an LACP EtherChannel between SW1 and SW2, but the aggregated link is down. Examine the output from SW1. What is the most likely configuration error?',
    questionTh:
      'วิศวกรตั้งค่า LACP EtherChannel ระหว่าง SW1 และ SW2 แต่ลิงก์รวมยังไม่ทำงาน จากผลลัพธ์บน SW1 ข้อผิดพลาดในการตั้งค่าที่น่าจะเกิดขึ้นมากที่สุดคืออะไร?',
    cliExhibit: {
      deviceName: 'SW1',
      command: 'show etherchannel summary',
      output: `Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

Number of channel-groups in use: 1
Number of aggregators:           1

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SD)         LACP      Gi0/1(I)   Gi0/2(I)`,
    },
    options: [
      'Both SW1 and SW2 are configured with "channel-group 1 mode passive".',
      'SW1 is configured with "channel-group 1 mode active" and SW2 is configured with "channel-group 1 mode passive".',
      'SW1 is configured with Port-channel 1 while SW2 is configured with Port-channel 2.',
      'The switch is operating at Layer 2 instead of Layer 3.',
    ],
    correctIndices: [0],
    explanationTh:
      'สัญลักษณ์ Po1(SD) หมายถึง Layer 2 Down และพอร์ตสมาชิก Gi0/1(I), Gi0/2(I) อยู่ในสถานะ stand-alone (I) คือไม่รวมกลุ่ม LACP สาเหตุยอดฮิตคือทั้งสองฝั่งถูกตั้งเป็น "passive" ทั้งคู่จึงไม่มีฝ่ายใดเริ่มส่ง LACPDU เพื่อเจรจา (หรืออีกฝั่งไม่ได้เปิด LACP) ตัวเลือก B ผิดเพราะ active + passive จะเจรจาสำเร็จเป็น Po1(SU) และพอร์ตเป็น (P), ตัวเลือก C ผิดเพราะหมายเลข channel-group มีผลเฉพาะภายในแต่ละสวิตช์ (Locally Significant) ไม่จำเป็นต้องตรงกันสองฝั่ง และตัวเลือก D ผิดเพราะ Layer 2 EtherChannel ใช้งานได้ปกติ',
    explanationEn:
      'Po1(SD) with member ports in stand-alone (I) state indicates LACP negotiation failed—most commonly because both sides are set to "passive" mode. Channel-group numbers are locally significant and do not need to match.',
    examTipTh:
      'ดู Flag ใน show etherchannel summary: (SU) + (P) = ปกติ! ถ้าเห็น (SD) + (I) = LACP ไม่คุยกัน (เช็ก passive+passive หรืออีกฝั่งใช้ PAgP/ไม่ได้เปิด) และจำไว้ว่าเลข channel-group สองฝั่งไม่จำเป็นต้องเท่ากัน!',
  },
  {
    id: 'D2-009',
    domainId: 2,
    topicTag: 'EtherChannel Modes',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each EtherChannel mode pairing between two connected switches on the left to the resulting negotiation outcome on the right.',
    questionTh:
      'จับคู่การตั้งค่าโหมด EtherChannel ระหว่างสวิตช์ 2 ตัวทางซ้ายให้ตรงกับผลลัพธ์ทางขวา',
    dragDropPairs: [
      { left: 'active + passive', right: 'Forms LACP EtherChannel' },
      { left: 'desirable + auto', right: 'Forms PAgP EtherChannel' },
      { left: 'on + on', right: 'Forms Static EtherChannel (no protocol)' },
      { left: 'passive + passive', right: 'Fails to form EtherChannel' },
    ],
    explanationTh:
      'LACP (มาตรฐาน IEEE 802.3ad) ใช้โหมด active/passive โดยต้องมี active อย่างน้อย 1 ฝั่ง (passive+passive จะไม่เกิด EtherChannel); PAgP (Cisco proprietary) ใช้โหมด desirable/auto โดยต้องมี desirable อย่างน้อย 1 ฝั่ง; ส่วน on + on เป็นการบังคับสร้าง Static EtherChannel โดยไม่ส่งแพ็กเก็ตเจรจา (ห้ามผสม on กับ active/desirable)',
    explanationEn:
      'LACP uses active/passive (active+passive succeeds; passive+passive fails), PAgP uses desirable/auto (desirable+auto succeeds), and on+on creates a static bundle without negotiation.',
    examTipTh:
      'จำแยกโปรโตคอล: LACP = Active/Passive (มาตรฐาน IEEE) / PAgP = Desirable/Auto (Cisco) / Static = On+On (ห้ามจับคู่ On กับโหมดเจรจาอื่นเด็ดขาด)',
  },
  {
    id: 'D2-010',
    domainId: 2,
    topicTag: 'STP Root Bridge Election',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'Four switches are interconnected in a redundant Layer 2 topology running Rapid PVST+ for VLAN 10. Based on their configured Bridge Priorities and base MAC addresses, which switch will be elected as the Root Bridge for VLAN 10?\n• SW1: Priority 32768, MAC 0011.2233.4455\n• SW2: Priority 24576, MAC aabb.ccdd.eeff\n• SW3: Priority 24576, MAC 00aa.bbcc.ddee\n• SW4: Priority 28672, MAC 0000.1111.2222',
    questionTh:
      'สวิตช์ 4 ตัวเชื่อมต่อกันแบบซ้ำซ้อนและรัน Rapid PVST+ สำหรับ VLAN 10 จากค่า Bridge Priority และ MAC Address ที่กำหนด สวิตช์ตัวใดจะได้รับเลือกเป็น Root Bridge ของ VLAN 10?\n• SW1: Priority 32768, MAC 0011.2233.4455\n• SW2: Priority 24576, MAC aabb.ccdd.eeff\n• SW3: Priority 24576, MAC 00aa.bbcc.ddee\n• SW4: Priority 28672, MAC 0000.1111.2222',
    options: ['SW1', 'SW2', 'SW3', 'SW4'],
    correctIndices: [2],
    explanationTh:
      'การเลือก Root Bridge ใช้ค่า Bridge ID ที่ "ต่ำที่สุด" โดยเปรียบเทียบ 1) Bridge Priority (+ Extended System ID ของ VLAN 10) ก่อน: SW2 และ SW3 มี Priority ต่ำสุดเท่ากันที่ 24576 (+10 = 24586) จึงตัด SW1 (32778) และ SW4 (28682) ออกทันทีแม้ SW4 จะมี MAC ต่ำสุดก็ตาม 2) เมื่อ Priority เท่ากันจึงเทียบ MAC Address ที่ต่ำที่สุด: 00aa.bbcc.ddee ของ SW3 ต่ำกว่า aabb.ccdd.eeff ของ SW2 ดังนั้น SW3 จึงเป็น Root Bridge',
    explanationEn:
      'Root bridge election selects the lowest Bridge ID (Priority + VLAN ID first, then lowest MAC). SW2 and SW3 tie at priority 24576 (24586 with VLAN 10), and SW3 wins the tiebreaker with the lower MAC address 00aa.bbcc.ddee.',
    examTipTh:
      'อย่าตกหลุมพรางดู MAC ก่อน! STP Root Bridge เทียบ "Priority ต่ำสุด" ก่อนเสมอ (SW4 MAC ต่ำสุดแต่ Priority 28672 แพ้ 24576)',
  },
  {
    id: 'D2-011',
    domainId: 2,
    topicTag: 'Rapid PVST+ Verification',
    type: 'simlet',
    difficulty: 'hard',
    questionEn:
      'Both GigabitEthernet0/1 and GigabitEthernet0/2 on SW2 connect directly to the Root Bridge (SW1). Based on the CLI output from SW2, why was GigabitEthernet0/1 selected as the Root Port while GigabitEthernet0/2 was placed in Alternate Blocking state?',
    questionTh:
      'พอร์ต GigabitEthernet0/1 และ GigabitEthernet0/2 บน SW2 ต่อตรงไปยัง Root Bridge (SW1) ทั้งคู่ จากผลลัพธ์ CLI ของ SW2 เหตุใด GigabitEthernet0/1 จึงถูกเลือกเป็น Root Port ขณะที่ GigabitEthernet0/2 อยู่ในสถานะ Alternate Blocking?',
    cliExhibit: {
      deviceName: 'SW2',
      command: 'show spanning-tree vlan 10',
      output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.1111.1111
             Cost        4
             Port        1 (GigabitEthernet0/1)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0022.2222.2222
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi0/1               Root FWD 4         128.1    P2p
Gi0/2               Altn BLK 4         128.2    P2p`,
    },
    options: [
      'SW2 always chooses its lowest local interface MAC address when path costs tie.',
      'Gi0/1 received a BPDU with a lower upstream Sender Port ID from SW1 than Gi0/2.',
      'Gi0/2 has a higher local STP cost because it is a shared half-duplex link.',
      'SW2 is the Root Bridge and blocks Gi0/2 to prevent downstream loops.',
    ],
    correctIndices: [1],
    explanationTh:
      'ลำดับการเลือก Root Port ของ STP เมื่อมีหลายเส้นทางไปยัง Root Bridge คือ: 1) Lowest Root Path Cost (เท่ากันที่ 4); 2) Lowest Upstream Sender Bridge ID (เท่ากันเพราะต่อตรงไป SW1 ตัวเดียวกัน); 3) Lowest Upstream Sender Port ID (พอร์ตของฝั่ง SW1 ที่ส่ง BPDU มาต่ำกว่าจะชนะ); 4) Lowest Local Port ID (ใช้กรณีต่อผ่าน Hub เท่านั้น) ตัวเลือก A ผิดเพราะไม่เทียบ MAC อินเทอร์เฟซ, ตัวเลือก C ผิดเพราะทั้งคู่มี Cost 4 และเป็น P2p และตัวเลือก D ผิดเพราะ Bridge ID ของ SW2 (32778) ไม่ตรงกับ Root ID (24586)',
    explanationEn:
      'When Root Path Cost and upstream Sender Bridge ID tie on parallel links to the same upstream switch, STP selects the port receiving the lowest upstream Sender Port ID from the neighbor.',
    examTipTh:
      'กับดักระดับ Hard: Tie-breaker ที่ 3 ของ Root Port คือ "Lowest Sender Port ID ของสวิตช์ต้นทาง (Upstream)" ไม่ใช่ Port ID ฝั่งเราเอง!',
  },
  {
    id: 'D2-012',
    domainId: 2,
    topicTag: 'RSTP Port Roles',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each Rapid PVST+ (802.1w) port role on the left to its exact function on the right.',
    questionTh:
      'จับคู่บทบาทพอร์ต (Port Role) ของ Rapid PVST+ (802.1w) ทางซ้ายให้ตรงกับหน้าที่ทางขวา',
    dragDropPairs: [
      { left: 'Root Port', right: 'Best forwarding path on a non-root switch toward the Root Bridge' },
      { left: 'Designated Port', right: 'Forwarding port on a segment with the best path to the Root Bridge' },
      { left: 'Alternate Port', right: 'Discarding backup path toward the Root Bridge via another switch' },
      { left: 'Backup Port', right: 'Discarding redundant path on a shared segment connected to the same switch' },
    ],
    explanationTh:
      'Rapid PVST+ (802.1w) มี 4 Port Roles หลัก: Root Port คือพอร์ตที่ดีที่สุดของ Non-Root Switch ที่ชี้กลับไปหา Root Bridge (มี 1 พอร์ตต่อสวิตช์), Designated Port คือพอร์ตที่ส่งต่อเฟรมลงสู่เซกเมนต์ (Root Bridge มีทุกพอร์ตเป็น Designated), Alternate Port คือพอร์ตสำรองสำหรับ Root Port ที่พร้อมสลับทันทีหาก Root Port ล่ม และ Backup Port คือพอร์ตสำรองสำหรับ Designated Port บนเซกเมนต์ที่ใช้ร่วมกัน (เช่น ต่อผ่าน Hub)',
    explanationEn:
      'In RSTP: Root Port is the best path to the root, Designated Port forwards on a segment, Alternate Port backs up a Root Port, and Backup Port backs up a Designated Port on a shared medium.',
    examTipTh:
      'จำความต่าง Alternate vs Backup: Alternate = สำรองให้ Root Port / Backup = สำรองให้ Designated Port (เจอเฉพาะตอนต่อ Hub หรือสายวนเข้าสวิตช์ตัวเอง)',
  },
  {
    id: 'D2-013',
    domainId: 2,
    topicTag: 'PortFast & BPDU Guard',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'A network administrator configures "spanning-tree portfast" and "spanning-tree bpduguard enable" on all access ports connected to user workstations. Which two behaviors result from this configuration? (Choose two.)',
    questionTh:
      'ผู้ดูแลระบบตั้งค่า "spanning-tree portfast" และ "spanning-tree bpduguard enable" บน Access Port ทุกพอร์ตที่ต่อกับคอมพิวเตอร์ผู้ใช้ พฤติกรรมใด 2 ข้อที่จะเกิดขึ้นจากการตั้งค่านี้? (เลือก 2 ข้อ)',
    options: [
      'The access port transitions immediately to the Forwarding state upon link-up, bypassing Listening and Learning states.',
      'If a user plugs an unauthorized switch that sends BPDUs into the port, the port immediately transitions to err-disabled state.',
      'Spanning Tree Protocol is completely disabled on the interface so BPDUs are forwarded transparently.',
      'If a BPDU arrives on the port, the switch filters the BPDU silently while keeping the port in Forwarding state.',
      'PortFast automatically converts the port into an 802.1Q trunk when another switch is detected.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ PortFast ทำให้พอร์ตปลายทางข้ามสถานะ Listening/Learning เข้าสู่ Forwarding ทันที ช่วยให้ PC ขอ DHCP ไม่ติด Timeout ตัวเลือก B ถูกต้องเพราะ BPDU Guard จะตัดพอร์ตเข้าสถานะ err-disabled ทันทีหากได้รับ BPDU เพื่อป้องกันไม่ให้ใครแอบเสียบสวิตช์จนเกิด Loop ตัวเลือก C ผิดเพราะ PortFast ไม่ได้ปิด STP (พอร์ตยังส่ง BPDU ออกไปได้), ตัวเลือก D คือพฤติกรรมของ BPDU Filter ไม่ใช่ BPDU Guard และตัวเลือก E ผิดเพราะ PortFast ไม่เปลี่ยนโหมดพอร์ตเป็น Trunk',
    explanationEn:
      'PortFast moves edge access ports immediately to Forwarding, while BPDU Guard places the interface into err-disabled if any BPDU is received. PortFast does not disable STP.',
    examTipTh:
      'คู่หู Access Port: PortFast = เข้า Forwarding ทันที (ห้ามใช้บนลิงก์ต่อสวิตช์) + BPDU Guard = เจอ BPDU ปุ๊บสั่ง err-disabled ปั๊บ!',
  },
  {
    id: 'D2-014',
    domainId: 2,
    topicTag: 'Wireless AP Modes & CAPWAP',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'In a centralized Cisco wireless architecture, which protocol and UDP ports are used by Lightweight Access Points (LAPs) to establish control and data tunnels to a Wireless LAN Controller (WLC)?',
    questionTh:
      'ในสถาปัตยกรรมไร้สายแบบรวมศูนย์ของ Cisco โปรโตคอลและหมายเลขพอร์ต UDP ใดที่ Lightweight Access Point (LAP) ใช้สร้างท่อ Control และ Data ไปยัง Wireless LAN Controller (WLC)?',
    options: [
      'CAPWAP using UDP 5246 (control) and UDP 5247 (data)',
      'LWAPP using TCP 5246 (control) and TCP 5247 (data)',
      'GRE using IP protocol 47 for both control and data',
      'RADIUS using UDP 1812 (control) and UDP 1813 (data)',
    ],
    correctIndices: [0],
    explanationTh:
      'Cisco Lightweight AP เชื่อมต่อกับ WLC ผ่านโปรโตคอล CAPWAP (Control and Provisioning of Wireless Access Points) โดยใช้ UDP 5246 สำหรับ Control Tunnel (เข้ารหัส DTLS เป็นค่าเริ่มต้น) และ UDP 5247 สำหรับ Data Tunnel ตัวเลือก B ผิดเพราะ LWAPP เป็นรุ่นเก่า (ใช้ UDP 12222/12223) และ CAPWAP ใช้ UDP ไม่ใช่ TCP, ตัวเลือก C คือ GRE Tunnel และตัวเลือก D คือพอร์ตของ RADIUS AAA',
    explanationEn:
      'Cisco Lightweight APs communicate with WLCs over CAPWAP using UDP port 5246 for DTLS-encrypted control traffic and UDP port 5247 for data traffic.',
    examTipTh:
      'จำเลขพอร์ต CAPWAP: UDP 5246 = Control (เข้ารหัส DTLS อัตโนมัติ) / UDP 5247 = Data (ค่าเริ่มต้นไม่เข้ารหัส DTLS)',
  },
  {
    id: 'D2-015',
    domainId: 2,
    topicTag: 'Split-MAC Architecture',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'In a Cisco Split-MAC wireless architecture, which real-time function is performed locally by the Lightweight Access Point rather than the Wireless LAN Controller (WLC)?',
    questionTh:
      'ในสถาปัตยกรรมไร้สายแบบ Split-MAC ของ Cisco หน้าที่แบบเรียลไทม์ข้อใดที่ตัว Lightweight Access Point (LAP) ทำงานเองในเครื่องแทนที่จะส่งให้ Wireless LAN Controller (WLC) ทำ?',
    options: [
      '802.1X client authentication and roaming policy coordination',
      'Transmitting 802.11 beacon frames, probe responses, and frame acknowledgments',
      'Radio Resource Management (RRM) channel planning across all campus floors',
      'Centralized security policy enforcement and guest portal redirection',
    ],
    correctIndices: [1],
    explanationTh:
      'ใน Split-MAC Architecture ตัว Lightweight AP รับผิดชอบงานแบบ Real-time ที่ไวต่อเวลา เช่น การส่ง Beacon Frames, ตอบ Probe Request, ส่ง 802.11 ACK, เข้ารหัส/ถอดรหัสเฟรม 802.11 และคิวแพ็กเก็ตบนคลื่นวิทยุ ส่วนงานจัดการระดับระบบที่ไม่เร่งด่วนระดับมิลลิวินาที เช่น Authentication (802.1X), Roaming management, RRM และการบังคับใช้ Security Policy เป็นหน้าที่ของ WLC',
    explanationEn:
      'In Split-MAC, the AP handles time-sensitive RF operations (beacons, probe responses, 802.11 ACKs, encryption), whereas the WLC manages authentication, roaming, RRM, and security policies.',
    examTipTh:
      'Split-MAC แยกง่ายๆ: งาน RF เรียลไทม์ (Beacon, Probe, ACK, Encrypt) = AP ทำ / งานบริหารนโยบาย (Auth, Roaming, RRM, Policy) = WLC ทำ',
  },
  {
    id: 'D2-016',
    domainId: 2,
    topicTag: 'FlexConnect AP Mode',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A retail company manages branch-office Cisco Lightweight APs from a central WLC located at headquarters over a WAN link. Management requires branch wireless clients to keep accessing local printers and authenticate even if the WAN link to HQ goes down. Which AP mode should be configured?',
    questionTh:
      'บริษัทค้าปลีกบริหารจัดการ Lightweight AP ที่สาขาจาก WLC ศูนย์กลางที่สำนักงานใหญ่ผ่าน WAN ผู้บริหารต้องการให้ลูกค้าและพนักงานที่สาขายังใช้งานเครื่องพิมพ์ท้องถิ่นและยืนยันตัวตนได้แม้ลิงก์ WAN ไปสำนักงานใหญ่จะขาด ควรตั้งค่า AP เป็นโหมดใด?',
    options: [
      'Local mode',
      'Monitor mode',
      'FlexConnect mode',
      'Rogue Detector mode',
    ],
    correctIndices: [2],
    explanationTh:
      'FlexConnect Mode ออกแบบมาสำหรับสาขาที่ต่อกับ WLC ผ่าน WAN โดยรองรับ Local Switching (ส่งข้อมูลผู้ใช้ลงสวิตช์สาขาโดยตรงไม่ต้องวิ่งกลับ WLC) และสามารถทำงานใน Standalone Mode เพื่อให้บริการและยืนยันตัวตนต่อไปได้หาก WAN ไปยัง WLC ขาด ตัวเลือก A (Local mode) ต้องส่งข้อมูลผ่าน CAPWAP กลับไป WLC ตลอดเวลาและจะหยุดให้บริการเมื่อ WAN ล่ม, ตัวเลือก B (Monitor mode) ไม่รับ Client ใช้สแกนคลื่น/Rogue AP เท่านั้น และตัวเลือก D (Rogue Detector) ใช้ตรวจจับ Rogue AP บนเครือข่ายสายแลนเท่านั้น',
    explanationEn:
      'FlexConnect mode allows branch APs to switch client traffic locally and continue serving/authenticating clients in standalone mode if the CAPWAP connection to the central WLC fails.',
    examTipTh:
      'เห็นคีย์เวิร์ด "Branch office + WAN link goes down + local switching" = FlexConnect Mode เสมอ!',
  },
  {
    id: 'D2-017',
    domainId: 2,
    topicTag: 'WLAN Topologies',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'An office floor has four access points connected to a wired distribution switch, all broadcasting the same SSID "Corp-WiFi" so employees can roam seamlessly across the floor. What is this wireless topology called?',
    questionTh:
      'ชั้นสำนักงานแห่งหนึ่งติดตั้ง Access Point 4 ตัวเชื่อมต่อกับสวิตช์ Distribution แบบมีสาย โดยทุกตัวกระจายสัญญาณ SSID ชื่อ "Corp-WiFi" เหมือนกันเพื่อให้พนักงานเดินโรมมิ่งข้ามพื้นที่ได้อย่างต่อเนื่อง โครงสร้างเครือข่ายไร้สายนี้เรียกว่าอะไร?',
    options: [
      'Independent Basic Service Set (IBSS)',
      'Basic Service Set (BSS)',
      'Extended Service Set (ESS)',
      'Service Set Identifier (SSID)',
    ],
    correctIndices: [2],
    explanationTh:
      'Extended Service Set (ESS) คือการรวมหลาย BSS (หลาย Access Point) ที่เชื่อมต่อกันผ่าน Distribution System (เครือข่ายสายแลน) และใช้ชื่อ SSID เดียวกันเพื่อให้ Client โรมมิ่งข้ามเซลล์ได้ (มักซ้อนทับสัญญาณ 10–15%) ส่วน BSS คือพื้นที่ให้บริการของ AP เพียง 1 ตัว, IBSS คือเครือข่ายไร้สายแบบ Ad-hoc เชื่อมต่อตรงระหว่าง Client โดยไม่มี AP และ SSID คือชื่อของเครือข่ายไร้สายไม่ใช่ชื่อโครงสร้าง Topology',
    explanationEn:
      'An Extended Service Set (ESS) links two or more Basic Service Sets (APs) via a wired distribution system using the same SSID to enable seamless roaming.',
    examTipTh:
      'แยก 3 คำไร้สาย: BSS = 1 AP / ESS = หลาย AP ต่อสาย LAN ใช้ SSID เดียวกัน (โรมมิ่งได้) / IBSS = Ad-hoc ไม่มี AP',
  },
  {
    id: 'D2-018',
    domainId: 2,
    topicTag: 'WLC Management & Interfaces',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'An engineer is deploying a Cisco Wireless LAN Controller (WLC) connected to a distribution switch via an 802.1Q trunk to serve three corporate WLANs on VLANs 10, 20, and 30. Which two WLC interface types are required for AP management and mapping those WLANs to their respective VLANs? (Choose two.)',
    questionTh:
      'วิศวกรกำลังติดตั้ง Cisco Wireless LAN Controller (WLC) ที่ต่อกับสวิตช์ Distribution ด้วย 802.1Q Trunk เพื่อให้บริการ 3 WLAN บน VLAN 10, 20 และ 30 อินเทอร์เฟซของ WLC 2 ประเภทใดที่จำเป็นสำหรับการจัดการ AP และการผูก WLAN เข้ากับแต่ละ VLAN? (เลือก 2 ข้อ)',
    options: [
      'Management interface',
      'Dynamic interface',
      'Service-port interface',
      'Virtual interface',
      'Loopback interface',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะ Management Interface เป็นอินเทอร์เฟซหลักสำหรับสื่อสาร CAPWAP กับ AP, เข้าจัดการ GUI/SSH และติดต่อ RADIUS/Syslog ตัวเลือก B ถูกต้องเพราะ Dynamic Interface ใช้สร้างอินเทอร์เฟซเสมือนเพื่อผูก (Map) แต่ละ WLAN เข้ากับ VLAN เฉพาะ (เช่น VLAN 10, 20, 30) บนลิงก์ Trunk ส่วน Service-port ใช้จัดการแบบ Out-of-band เท่านั้นไม่รองรับ CAPWAP/VLAN tagging, Virtual interface ใช้สำหรับ Mobility/DHCP Relay/WebAuth redirect (มักตั้ง IP 1.1.1.1 หรือ 192.0.2.1) และ WLC ไม่ใช้ Loopback interface สำหรับผูก WLAN-VLAN',
    explanationEn:
      'The Management interface handles AP CAPWAP tunnels and controller administration, while Dynamic interfaces map individual WLANs to specific VLANs over the 802.1Q trunk.',
    examTipTh:
      'WLC Interfaces ที่ออกสอบ: Management = คุยกับ AP (CAPWAP) + Admin / Dynamic = ผูก WLAN กับ VLAN / Virtual = WebAuth + DHCP Relay (IP หลอกเช่น 192.0.2.1)',
  },
  {
    id: 'D2-019',
    domainId: 2,
    topicTag: 'Wireless Security GUI',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'While configuring a new corporate WLAN in the Cisco WLC GUI, an administrator selects Layer 2 Security "WPA+WPA2", enables "WPA2 Policy" with "AES", and selects "802.1X" under Auth Key Management. Which additional server configuration is mandatory on the AAA Servers tab for wireless users to authenticate?',
    questionTh:
      'ขณะตั้งค่า WLAN ใหม่ในหน้าจอ Cisco WLC GUI ผู้ดูแลระบบเลือก Layer 2 Security เป็น "WPA+WPA2", เปิด "WPA2 Policy" แบบ "AES" และเลือก "802.1X" ในส่วน Auth Key Management ต้องตั้งค่าเซิร์ฟเวอร์ใดเพิ่มเติมในแท็บ AAA Servers เพื่อให้ผู้ใช้ไร้สายยืนยันตัวตนได้?',
    options: [
      'A TACACS+ authentication server',
      'A RADIUS authentication server',
      'A DHCP snooping server',
      'An NTP stratum 1 server',
    ],
    correctIndices: [1],
    explanationTh:
      'การยืนยันตัวตนไร้สายแบบ WPA2-Enterprise (802.1X/EAP) ต้องใช้ RADIUS Server (เช่น Cisco ISE) เพื่อตรวจสอบชื่อผู้ใช้/รหัสผ่านหรือใบรับรองดิจิทัลของ Client ตัวเลือก A ผิดเพราะ TACACS+ ใช้สำหรับ Device Administration (ผู้ดูแลเข้าตั้งค่า WLC/Switch) ไม่รองรับ EAP/802.1X สำหรับ Wireless Client, ตัวเลือก C และ D ไม่เกี่ยวกับการยืนยันตัวตน 802.1X',
    explanationEn:
      'WPA2-Enterprise with 802.1X requires a RADIUS server (such as Cisco ISE) to authenticate wireless clients using EAP. TACACS+ is for administrative device access, not 802.1X client auth.',
    examTipTh:
      '802.1X (WPA2/WPA3-Enterprise) คู่กับ RADIUS เสมอ! ห้ามตอบ TACACS+ สำหรับการ Auth เครื่องผู้ใช้ (Client Network Access)',
  },
  {
    id: 'D2-020',
    domainId: 2,
    topicTag: 'STP Root Guard & Loop Guard',
    type: 'single',
    difficulty: 'hard',
    questionEn:
      'A distribution switch connects to several downstream access switches managed by a partner team. The network architect wants to prevent any downstream switch from taking over as the STP Root Bridge if someone misconfigures a lower bridge priority, while still allowing normal BPDUs on those trunks. Which STP feature should be configured on the distribution switch downlink ports?',
    questionTh:
      'สวิตช์ Distribution เชื่อมต่อกับสวิตช์ Access หลายตัวที่ดูแลโดยทีมพาร์ตเนอร์ สถาปนิกเครือข่ายต้องการป้องกันไม่ให้สวิตช์ปลายทางยึดตำแหน่ง STP Root Bridge หากมีใครเผลอตั้ง Bridge Priority ต่ำกว่า แต่ยังต้องยอมรับ BPDU ปกติบน Trunk เหล่านั้นได้ ควรตั้งค่าฟีเจอร์ STP ใดบนพอร์ตขาลงของสวิตช์ Distribution?',
    options: [
      'BPDU Guard',
      'Root Guard',
      'Loop Guard',
      'PortFast',
    ],
    correctIndices: [1],
    explanationTh:
      'Root Guard ("spanning-tree guard root") ถูกออกแบบมาเพื่อวางบนพอร์ต Designated Port ที่ชี้ลงไปยังสวิตช์ปลายทาง โดยยังคงรับส่ง BPDU ปกติได้ แต่หากได้รับ Superior BPDU (BPDU ที่มี Priority ดีกว่า Root ปัจจุบัน) จะบล็อกพอร์ตเข้าสู่สถานะ Root-Inconsistent ทันที และจะกู้คืนเองอัตโนมัติเมื่อหยุดส่ง Superior BPDU ตัวเลือก A (BPDU Guard) ใช้กับ Access Port และจะตัดพอร์ตทันทีที่เจอ BPDU ใดๆ จึงใช้บน Trunk ระหว่างสวิตช์ไม่ได้, ตัวเลือก C (Loop Guard) ใช้ป้องกัน Unidirectional link failure ที่ทำให้พอร์ต Blocking หยุดได้รับ BPDU จนเปลี่ยนเป็น Forwarding และตัวเลือก D (PortFast) ใช้กับพอร์ตเครื่องปลายทาง',
    explanationEn:
      'Root Guard permits normal BPDUs on inter-switch links but puts the port into root-inconsistent (blocking) state if a superior BPDU arrives, preserving the intended Root Bridge placement.',
    examTipTh:
      'แยก 3 การ์ดของ STP (CCNA v1.1 เน้นมาก!): BPDU Guard = กันเสียบสวิตช์ที่ Access Port / Root Guard = กันสวิตช์ปลายทางแย่งเป็น Root (รับ BPDU ปกติได้) / Loop Guard = กันลิงก์ขาดข้างเดียว (หยุดได้รับ BPDU บนพอร์ต Alternate)',
  },
];
