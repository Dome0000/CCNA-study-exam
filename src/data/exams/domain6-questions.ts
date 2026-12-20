import type { ExamQuestion } from '../../types';

export const DOMAIN6_QUESTIONS: ExamQuestion[] = [
  {
    id: 'D6-001',
    domainId: 6,
    topicTag: 'SDN Architecture',
    type: 'single',
    difficulty: 'foundation',
    questionEn:
      'In a controller-based Software-Defined Networking (SDN) architecture, which interface connects the centralized SDN controller downward to physical and virtual network devices using protocols such as NETCONF, RESTCONF, or OpenFlow?',
    questionTh:
      'ในสถาปัตยกรรม Software-Defined Networking (SDN) แบบมีตัวควบคุมกลาง (Controller-based) อินเทอร์เฟซใดทำหน้าที่เชื่อมต่อจาก SDN Controller ลงไปยังอุปกรณ์เครือข่ายจริงและเสมือนโดยใช้โปรโตคอลอย่าง NETCONF, RESTCONF หรือ OpenFlow?',
    options: [
      'Northbound Interface (NBI)',
      'Southbound Interface (SBI)',
      'Data Plane Forwarding Interface',
      'Console Management Interface',
    ],
    correctIndices: [1],
    explanationTh:
      'ในสถาปัตยกรรม SDN ตัว Controller อยู่ตรงกลาง: ฝั่งที่เชื่อม "ลงล่าง" ไปหาอุปกรณ์เครือข่าย (Switch/Router) เพื่อส่งคำสั่งและเก็บ Telemetry คือ Southbound Interface (SBI) เช่น NETCONF, RESTCONF, OpenFlow, OpFlex, SSH/CLI ส่วนฝั่งที่เชื่อม "ขึ้นบน" ไปหาแอปพลิเคชันหรือระบบ Orchestrator คือ Northbound Interface (NBI) ซึ่งมักใช้ REST API ตัวเลือก C คือส่วนส่งต่อแพ็กเก็ตในตัวอุปกรณ์ และตัวเลือก D คือพอร์ตคอนโซลแบบดั้งเดิม',
    explanationEn:
      'Southbound Interfaces (SBIs) connect the SDN controller down to network devices (using NETCONF, RESTCONF, OpenFlow, or CLI), whereas Northbound Interfaces (NBIs) expose REST APIs upward to applications.',
    examTipTh:
      'จำทิศทาง SDN API: Northbound (ขึ้นเหนือ) = คุยกับ App/User (REST API) / Southbound (ลงใต้) = คุยกับ Router/Switch (NETCONF, RESTCONF, OpenFlow)',
  },
  {
    id: 'D6-002',
    domainId: 6,
    topicTag: 'Overlay, Underlay & Fabric',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'In a Cisco SD-Access campus fabric, what is the role of the Overlay network compared to the Underlay network?',
    questionTh:
      'ในโครงสร้าง Cisco SD-Access Campus Fabric เครือข่ายส่วน "Overlay" มีบทบาทอย่างไรเมื่อเทียบกับเครือข่ายส่วน "Underlay"?',
    options: [
      'The Overlay consists of the physical switches, fiber cables, and IS-IS routing providing base IP reachability.',
      'The Overlay creates virtualized logical tunnels (using VXLAN and LISP) on top of the physical Underlay to provide mobility and micro-segmentation.',
      'The Overlay replaces Layer 1 cabling with wireless CAPWAP links between core switches.',
      'The Underlay encrypts endpoint application traffic while the Overlay handles Spanning Tree root election.',
    ],
    correctIndices: [1],
    explanationTh:
      'ใน Cisco SD-Access: "Underlay" คือโครงสร้างพื้นฐานกายภาพทั้งหมด (Switch, Router, สายเคเบิล และโปรโตคอลเราติ้งเช่น IS-IS/OSPF ที่ทำให้ทุกอุปกรณ์มี IP Reachability ถึงกัน) ส่วน "Overlay" คือเครือข่ายเสมือนแบบ Logical ที่สร้างซ้อนอยู่ด้านบนด้วย VXLAN (Data Plane) และ LISP (Control Plane) ทำให้แยก Virtual Network, ทำ Micro-segmentation ด้วย SGT และให้ผู้ใช้ย้ายจุดเชื่อมต่อได้โดยไม่ติดข้อจำกัดของ VLAN กายภาพ และเมื่อรวม Underlay + Overlay เข้าด้วยกันเรียกว่า "Fabric"',
    explanationEn:
      'The Underlay is the physical routed infrastructure providing IP connectivity, whereas the Overlay builds virtualized tunnels (VXLAN/LISP) on top for segmentation and endpoint mobility.',
    examTipTh:
      'จำ 3 คำ Cisco SD-Access: Underlay = กายภาพ (สาย + IS-IS/OSPF) / Overlay = ท่อเสมือน (VXLAN Data + LISP Control) / Fabric = Underlay + Overlay รวมกัน',
  },
  {
    id: 'D6-003',
    domainId: 6,
    topicTag: 'Cisco Catalyst Center',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'An enterprise wants to transition from manual device-by-device CLI management to an intent-based SDN controller for its campus wired and wireless infrastructure, offering centralized Design, Policy, Provisioning, and AI-driven Assurance. Which Cisco platform fulfills this role?',
    questionTh:
      'องค์กรต้องการเปลี่ยนจากการตั้งค่า CLI ทีละเครื่องไปใช้ระบบ Intent-Based SDN Controller สำหรับเครือข่ายแคมปัสทั้งแบบมีสายและไร้สาย ซึ่งมีฟังก์ชัน Design, Policy, Provisioning และ Assurance แบบรวมศูนย์ แพลตฟอร์มใดของ Cisco ทำหน้าที่นี้?',
    options: [
      'Cisco Catalyst Center (formerly Cisco DNA Center)',
      'Cisco Packet Tracer',
      'Cisco AnyConnect Secure Mobility Client',
      'Cisco IOS Classic TFTP Server',
    ],
    correctIndices: [0],
    explanationTh:
      'Cisco Catalyst Center (ชื่อใหม่ของ Cisco DNA Center ในหลักสูตร CCNA 200-301 v1.1) คือ SDN Controller แบบ Intent-Based Networking (IBN) สำหรับเครือข่าย Enterprise Campus ที่รวมศูนย์งาน Design, Policy, Provision และ Assurance (พร้อมระบบ AI/ML Analytics) และเปิด REST API ให้เชื่อมต่อระบบอัตโนมัติภายนอกได้ ตัวเลือก B เป็นโปรแกรมจำลอง Lab, ตัวเลือก C เป็นซอฟต์แวร์ VPN Client และตัวเลือก D เป็นเพียงเซิร์ฟเวอร์โอนไฟล์',
    explanationEn:
      'Cisco Catalyst Center (formerly Cisco DNA Center) is Cisco’s enterprise intent-based SDN controller providing centralized Design, Policy, Provisioning, Assurance, and Northbound REST APIs.',
    examTipTh:
      'อัปเดต CCNA v1.1: Cisco DNA Center เปลี่ยนชื่อเป็น "Cisco Catalyst Center" แล้ว! จำทั้งชื่อใหม่และ 4 เสาหลัก (Design, Policy, Provision, Assurance)',
  },
  {
    id: 'D6-004',
    domainId: 6,
    topicTag: 'REST API HTTP Verbs',
    type: 'drag-drop',
    difficulty: 'foundation',
    questionEn:
      'Match each REST API HTTP method on the left to its standard CRUD operation on the right.',
    questionTh:
      'จับคู่ HTTP Method ของ REST API ทางซ้ายให้ตรงกับปฏิบัติการ CRUD มาตรฐานทางขวา',
    dragDropPairs: [
      { left: 'POST', right: 'Create a new resource' },
      { left: 'GET', right: 'Read or retrieve an existing resource' },
      { left: 'PUT', right: 'Replace or fully update an existing resource' },
      { left: 'PATCH', right: 'Partially update specific fields of a resource' },
      { left: 'DELETE', right: 'Remove an existing resource' },
    ],
    explanationTh:
      'การจับคู่ REST API HTTP Verbs กับ CRUD: POST = Create (สร้างข้อมูลใหม่), GET = Read (ดึง/อ่านข้อมูลโดยไม่เปลี่ยนแปลงสถานะเซิร์ฟเวอร์), PUT = Update/Replace ทั้งก้อน, PATCH = Partial Update (แก้ไขเฉพาะบางฟิลด์) และ DELETE = Delete (ลบข้อมูล)',
    explanationEn:
      'REST CRUD mappings: POST creates, GET reads, PUT replaces/fully updates, PATCH partially updates, and DELETE removes resources.',
    examTipTh:
      'อย่าสลับ PUT กับ PATCH: PUT = อัปเดต/แทนที่ "ทั้งออบเจกต์" / PATCH = แก้ไข "บางฟิลด์" (เหมือนแปะพลาสเตอร์เฉพาะจุด)',
  },
  {
    id: 'D6-005',
    domainId: 6,
    topicTag: 'REST HTTP Status Codes',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'A Python automation script sends an HTTPS GET request to a Cisco Catalyst Center REST API endpoint with an expired authentication token. Which HTTP response status code should the script expect?',
    questionTh:
      'สคริปต์ Python อัตโนมัติส่งคำขอ HTTPS GET ไปยัง REST API Endpoint ของ Cisco Catalyst Center โดยใช้ Authentication Token ที่หมดอายุแล้ว สคริปต์ควรได้รับรหัสสถานะ HTTP Response ใดกลับมา?',
    options: [
      '200 OK',
      '201 Created',
      '401 Unauthorized',
      '404 Not Found',
    ],
    correctIndices: [2],
    explanationTh:
      'รหัส 401 Unauthorized หมายถึงการยืนยันตัวตน (Authentication) ล้มเหลว เช่น ไม่มี Token, รหัสผ่านผิด หรือ Token หมดอายุ ตัวเลือก A (200 OK) คือสำเร็จทั่วไป, ตัวเลือก B (201 Created) คือสร้างทรัพยากรใหม่สำเร็จ (มักเกิดจาก POST) และตัวเลือก D (404 Not Found) คือไม่พบ URL/Resource ปลายทาง (ส่วน 403 Forbidden แปลว่ายืนยันตัวตนผ่านแล้วแต่ไม่มีสิทธิ์/Authorization)',
    explanationEn:
      'HTTP 401 Unauthorized indicates missing, invalid, or expired authentication credentials. 200/201 are success codes, 403 indicates insufficient permissions after authentication, and 404 means the resource URI was not found.',
    examTipTh:
      'แยก 401 vs 403 ให้ขาด: 401 Unauthorized = ยืนยันตัวตนไม่ผ่าน (Token ผิด/หมดอายุ — "คุณเป็นใคร?") / 403 Forbidden = รู้จักแล้วแต่ไม่มีสิทธิ์ ("รู้ว่าคุณคือใคร แต่ห้ามเข้า!")',
  },
  {
    id: 'D6-006',
    domainId: 6,
    topicTag: 'JSON Data Parsing',
    type: 'simlet',
    difficulty: 'exam-ready',
    questionEn:
      'A network engineer retrieves device inventory data in JSON format from a controller REST API as shown below. Which statement accurately describes the JSON data types and structure in this payload?',
    questionTh:
      'วิศวกรเครือข่ายดึงข้อมูลอุปกรณ์ในรูปแบบ JSON จาก REST API ของตัวควบคุมดังแสดงด้านล่าง ข้อความใดอธิบายชนิดข้อมูลและโครงสร้าง JSON ใน Payload นี้ได้ถูกต้อง?',
    cliExhibit: {
      deviceName: 'CATALYST-CENTER-API',
      command: 'GET /dna/intent/api/v1/network-device?hostname=SW-ACCESS-01',
      output: `{
  "response": [
    {
      "hostname": "SW-ACCESS-01",
      "managementIpAddress": "10.99.0.21",
      "uptimeDays": 142,
      "reachable": true,
      "vlans": [10, 20, 99]
    }
  ],
  "version": "1.0"
}`,
    },
    options: [
      '"response" is a JSON array containing a JSON object; "uptimeDays" is a number, "reachable" is a boolean, and "vlans" is an array of numbers.',
      '"response" is a JSON object; "uptimeDays" and "reachable" are both JSON strings.',
      '"vlans" is a JSON object containing three key-value pairs, and "version" is a number.',
      'The JSON payload is invalid because numbers in "vlans" are not enclosed in double quotation marks.',
    ],
    correctIndices: [0],
    explanationTh:
      'หลักการอ่าน JSON: เครื่องหมายปีกกา `{ ... }` คือ JSON Object (คู่ Key-Value), เครื่องหมายก้ามปู `[ ... ]` คือ JSON Array (รายการลำดับ), ข้อความในเครื่องหมายคำพูดคู่ `"..."` คือ String (เช่น `"SW-ACCESS-01"` และ `"1.0"`), ตัวเลขไม่มีเครื่องหมายคำพูดคือ Number (`142`, `10`, `20`, `99`) และ `true`/`false` ไม่มีเครื่องหมายคำพูดคือ Boolean ดังนั้นตัวเลือก A ถูกต้องทุกประการ ตัวเลือก B ผิดเพราะ response เป็น Array `[...]` ไม่ใช่ Object และ uptimeDays/reachable ไม่ใช่ String, ตัวเลือก C ผิดเพราะ vlans เป็น Array และ "1.0" มีคำพูดครอบจึงเป็น String และตัวเลือก D ผิดเพราะตัวเลขใน JSON ไม่ต้องใส่เครื่องหมายคำพูด',
    explanationEn:
      'In JSON, square brackets [...] denote an array, curly braces {...} denote an object, unquoted digits (142) are numbers, unquoted true/false are booleans, and double-quoted text ("1.0") is a string.',
    examTipTh:
      'เช็ก JSON ในห้องสอบ: `{}` = Object / `[]` = Array / Key ต้องอยู่ใน `"..."` เสมอ / ห้ามมีจุลภาคเกิน (Trailing comma) หลังสมาชิกตัวสุดท้าย / `"1.0"` มีคำพูด = String ไม่ใช่ Number!',
  },
  {
    id: 'D6-007',
    domainId: 6,
    topicTag: 'Configuration Management Tools',
    type: 'drag-drop',
    difficulty: 'exam-ready',
    questionEn:
      'Match each network automation and configuration management tool on the left to its defining architectural characteristic on the right.',
    questionTh:
      'จับคู่เครื่องมือ Automation และ Configuration Management ทางซ้ายให้ตรงกับลักษณะสถาปัตยกรรมเด่นทางขวา',
    dragDropPairs: [
      { left: 'Ansible', right: 'Agentless push model over SSH using YAML playbooks and inventory files' },
      { left: 'Terraform', right: 'Declarative Infrastructure as Code using HCL and state files to provision resources' },
      { left: 'Puppet', right: 'Agent-based pull model using Ruby-based manifests and a primary server' },
      { left: 'Chef', right: 'Agent-based pull model using Ruby cookbooks and recipes' },
    ],
    explanationTh:
      'เปรียบเทียบเครื่องมือ Automation ใน CCNA 200-301 v1.1: Ansible ทำงานแบบ Agentless (ไม่ต้องลง Agent บนสวิตช์/เราเตอร์) แบบ Push ผ่าน SSH/NETCONF ใช้ไฟล์ Playbook ภาษา YAML; Terraform เป็นเครื่องมือ Declarative Infrastructure as Code (IaC) ใช้ภาษา HCL และเก็บไฟล์ State (terraform.tfstate) เพื่อติดตามโครงสร้างพื้นฐาน; Puppet เป็นแบบ Agent-based Pull ใช้ Manifests; และ Chef เป็นแบบ Agent-based Pull ใช้ Cookbooks และ Recipes (ภาษา Ruby)',
    explanationEn:
      'Ansible is agentless/push (SSH + YAML playbooks), Terraform is declarative IaC (HCL + state files), Puppet is agent-based/pull (manifests), and Chef is agent-based/pull (cookbooks/recipes).',
    examTipTh:
      'ท่องคีย์เวิร์ด 4 เครื่องมือ (v1.1 เพิ่ม Terraform!): Ansible = Agentless + Push + SSH + YAML Playbook / Terraform = IaC + HCL + State file / Puppet = Agent + Pull + Manifest / Chef = Agent + Pull + Cookbook & Recipe',
  },
  {
    id: 'D6-008',
    domainId: 6,
    topicTag: 'Ansible & Terraform (v1.1)',
    type: 'multiple',
    difficulty: 'exam-ready',
    questionEn:
      'A DevNet team uses both Ansible and Terraform to automate hybrid cloud and campus network infrastructure. Which two statements accurately describe Ansible and Terraform? (Choose two.)',
    questionTh:
      'ทีม DevNet ใช้ทั้ง Ansible และ Terraform ร่วมกันเพื่อทำงานอัตโนมัติบนระบบเครือข่าย Hybrid Cloud และ Campus ข้อความใด 2 ข้ออธิบาย Ansible และ Terraform ได้ถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'Ansible does not require installing an agent software package on managed Cisco IOS XE switches and routers.',
      'Terraform tracks the current real-world configuration of provisioned infrastructure using a state file.',
      'Ansible playbooks are written in HashiCorp Configuration Language (HCL) and rely on a pull-based agent.',
      'Terraform requires a dedicated agent daemon to be installed on every managed cloud router.',
      'Neither Ansible nor Terraform supports idempotent execution across repeated runs.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'ตัวเลือก A ถูกต้องเพราะจุดเด่นที่สุดของ Ansible ในงานเครือข่ายคือ Agentless (เชื่อมต่อผ่าน SSH/RESTCONF/NETCONF โดยตรงไม่ต้องลงซอฟต์แวร์ Agent บนอุปกรณ์ Cisco) ตัวเลือก B ถูกต้องเพราะ Terraform ใช้ไฟล์ State (terraform.tfstate) เก็บสถานะทรัพยากรที่สร้างไว้เพื่อคำนวณแผนการเปลี่ยนแปลง (terraform plan/apply) ตัวเลือก C สลับภาษา (Ansible ใช้ YAML, Terraform ใช้ HCL), ตัวเลือก D ผิดเพราะ Terraform เป็น Agentless ผ่าน API Providers และตัวเลือก E ผิดเพราะทั้งสองเครื่องมือออกแบบมาให้เป็น Idempotent (รันซ้ำกี่ครั้งก็ได้ผลลัพธ์สถานะปลายทางเดิมไม่สร้างซ้ำ)',
    explanationEn:
      'Ansible is agentless (using SSH/APIs and YAML playbooks), and Terraform is an agentless declarative IaC tool using HCL and a state file to maintain idempotent infrastructure state.',
    examTipTh:
      'Idempotency (รันซ้ำได้ผลลัพธ์เดิมไม่พัง) เป็นหัวใจสำคัญของทั้ง Ansible และ Terraform! และจำคู่ภาษาให้แม่น: Ansible = YAML / Terraform = HCL',
  },
  {
    id: 'D6-009',
    domainId: 6,
    topicTag: 'AI & Machine Learning in Networking (v1.1)',
    type: 'multiple',
    difficulty: 'foundation',
    questionEn:
      'Modern enterprise network management platforms incorporate both Predictive AI and Generative AI. Which two statements accurately describe their use cases and operational considerations in network operations? (Choose two.)',
    questionTh:
      'แพลตฟอร์มบริหารจัดการเครือข่ายระดับองค์กรยุคใหม่นำทั้ง Predictive AI และ Generative AI มาใช้งาน ข้อความใด 2 ข้ออธิบายกรณีการใช้งานและข้อควรพิจารณาในการปฏิบัติงานเครือข่ายได้ถูกต้อง? (เลือก 2 ข้อ)',
    options: [
      'Predictive AI analyzes historical and real-time telemetry baselines to forecast capacity bottlenecks and detect anomalous network behavior.',
      'Generative AI can assist engineers by drafting configuration templates or summarizing troubleshooting steps, but outputs require human validation before production deployment.',
      'Generative AI eliminates the need for change management or lab testing because its generated Cisco IOS configurations are guaranteed error-free.',
      'Predictive AI is exclusively used to generate marketing text and cannot process time-series network metrics.',
      'Machine learning models operate identically without any historical training data or network telemetry.',
    ],
    correctIndices: [0, 1],
    selectCount: 2,
    explanationTh:
      'หัวข้อใหม่ใน CCNA 200-301 v1.1 (Domain 6.4): ตัวเลือก A ถูกต้องเพราะ Predictive AI / Machine Learning ใช้ข้อมูล Telemetry ย้อนหลังและเรียลไทม์ในการสร้าง Baseline, คาดการณ์ปัญหาล่วงหน้า และตรวจจับความผิดปกติ (Anomaly Detection) ตัวเลือก B ถูกต้องเพราะ Generative AI (เช่น LLM) ช่วยร่างเทมเพลตคอนฟิก อธิบาย Log หรือสรุปแนวทางแก้ปัญหาได้ แต่มีความเสี่ยงเรื่อง Hallucination จึงต้องให้วิศวกรตรวจสอบและทดสอบก่อนนำขึ้นระบบจริงเสมอ ตัวเลือก C, D และ E จึงไม่ถูกต้อง',
    explanationEn:
      'Predictive AI uses historical and streaming telemetry to establish baselines, detect anomalies, and forecast issues. Generative AI accelerates config drafting and troubleshooting summaries, but engineers must verify outputs before production use.',
    examTipTh:
      'จำความต่าง AI ใน CCNA v1.1: Predictive AI = วิเคราะห์ Telemetry/Baseline/พยากรณ์ Anomaly / Generative AI = สร้างคอนฟิก/สรุปเอกสาร/ช่วย Troubleshoot (แต่ต้องตรวจเช็กโดยมนุษย์เสมอ ห้ามปล่อยออโต้ขึ้น Production ทันที!)',
  },
  {
    id: 'D6-010',
    domainId: 6,
    topicTag: 'REST API Authentication',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn:
      'Because REST APIs are stateless by design, how does an automation client authenticate each subsequent HTTPS request to a controller API after initially exchanging its username and password for a token?',
    questionTh:
      'เนื่องจาก REST API ถูกออกแบบให้เป็นแบบ Stateless ไคลเอนต์อัตโนมัติจะยืนยันตัวตนในแต่ละคำขอ HTTPS ถัดไปที่ส่งไปยัง Controller API ได้อย่างไรหลังจากแลกชื่อผู้ใช้และรหัสผ่านเป็น Token มาแล้ว?',
    options: [
      'It sends no credentials on subsequent requests because the REST server permanently remembers the client’s IP address.',
      'It includes the issued authentication token (such as a Bearer token or X-Auth-Token) in the HTTP request header on every API call.',
      'It embeds the token inside the Layer 2 Ethernet frame preamble.',
      'It switches from HTTPS to unencrypted Telnet for all subsequent API calls.',
    ],
    correctIndices: [1],
    explanationTh:
      'หลักการ Stateless ของ REST API หมายความว่าเซิร์ฟเวอร์ไม่เก็บสถานะเซสชันของไคลเอนต์ระหว่างคำขอแต่ละครั้ง ดังนั้นไคลเอนต์จึงต้องแนบ Authentication Token (เช่น `Authorization: Bearer <token>` หรือ `X-Auth-Token: <token>` ใน Cisco Catalyst Center) ไว้ใน HTTP Request Header ทุกครั้งที่เรียก API ผ่าน HTTPS (TLS) ตัวเลือก A ขัดกับหลัก Stateless, ตัวเลือก C และ D ไม่สมเหตุสมผลทางเทคนิค',
    explanationEn:
      'REST is stateless, so the client must include its authentication token (e.g., Authorization: Bearer or X-Auth-Token) in the HTTP header of every HTTPS request.',
    examTipTh:
      'REST = Stateless! ทุก HTTP Request ต้องพกบัตรผ่าน (Token ใน HTTP Header) ไปด้วยทุกครั้งเสมอ และส่งผ่าน HTTPS เพื่อเข้ารหัส',
  },
];
