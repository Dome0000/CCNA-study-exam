import type { StudyDomain } from '../../types';

export const DOMAIN_6_AUTOMATION: StudyDomain = {
  id: 6,
  slug: 'automation-programmability',
  titleEn: 'Automation and Programmability',
  titleTh: 'ระบบอัตโนมัติและ SDN Programmability',
  weightPercent: 10,
  estimatedMinutes: 50,
  descriptionTh:
    'ก้าวสู่ยุค Network Automation ตามหลักสูตร CCNA 200-301 v1.1 ครอบคลุมสถาปัตยกรรม SDN (Underlay/Overlay, Control/Data Plane), Cisco Catalyst Center, REST API และ CRUD/HTTP Verbs, การอ่านรูปแบบข้อมูล JSON, เครื่องมือ Configuration Management (Ansible, Terraform, Puppet, Chef) และบทบาทของ Generative & Predictive AI ในงานปฏิบัติการเครือข่าย',
  heroImage: 'images/automation-sdn-api.png',
  diagramIds: ['sdn-rest-api-flow'],
  sections: [
    {
      id: 'd6-s1',
      titleTh: 'Traditional vs Controller-Based Networking (SDN) และ Cisco Catalyst Center',
      titleEn: 'Traditional vs SDN Architecture & Cisco Catalyst Center',
      summaryTh:
        'เครือข่ายแบบดั้งเดิมให้ Router และ Switch ทุกตัวแยกกันคำนวณ Control Plane ของตัวเองและตั้งค่าผ่าน CLI ทีละเครื่อง ซึ่งช้าและเสี่ยงผิดพลาด สถาปัตยกรรม SDN (Software-Defined Networking) ย้าย Control Plane มารวมศูนย์ที่ SDN Controller เพื่อให้บริหารจัดการทั้งเครือข่ายเป็นผืนเดียวด้วย API และนโยบายเชิงเจตนา (Intent-Based Networking)',
      keyPointsTh: [
        '3 ระนาบการทำงานของอุปกรณ์เครือข่าย: Data Plane (Forwarding Plane — ส่งต่อ Frame/Packet ด้วย ASIC/CEF ความเร็วสูง), Control Plane (สมองคำนวณเส้นทาง เช่น OSPF, STP, ARP) และ Management Plane (การเข้าถึงจัดการผ่าน SSH, SNMP, Syslog, RESTCONF)',
        'ทิศทาง API ใน SDN: Northbound Interface (NBI) เชื่อมระหว่าง SDN Controller กับแอปพลิเคชันภายนอกหรือสคริปต์ (มักใช้ REST API) ส่วน Southbound Interface (SBI) เชื่อมระหว่าง Controller ลงไปยังอุปกรณ์เครือข่าย (เช่น NETCONF, RESTCONF, OpenFlow, SSH, OpFlex)',
        'Underlay vs Overlay (เช่นใน Cisco SD-Access): Underlay คือโครงสร้างสายและอุปกรณ์จริงที่เชื่อมต่อด้วย L3 Routing (เช่น OSPF/IS-IS) ส่วน Overlay คือเครือข่ายเสมือนที่สร้างอุโมงค์ทับลงไป (เช่น VXLAN สำหรับ Data Plane และ LISP สำหรับ Control Plane) เพื่อให้เคลื่อนย้ายผู้ใช้และกำหนดนโยบายแยกขาดจากกายภาพ',
        'Cisco Catalyst Center (เดิมชื่อ Cisco DNA Center) เป็น SDN Controller สำหรับเครือข่าย Campus ระดับองค์กร รองรับ Design, Policy (SGT), Provisioning (Plug-and-Play), Assurance (Telemetry + AI Analytics) และ Platform APIs (Northbound REST API)',
      ],
      comparisonTable: {
        titleTh: 'เปรียบเทียบเครือข่ายแบบ Traditional กับ Controller-Based (SDN)',
        headers: ['มิติเปรียบเทียบ', 'Traditional Networking', 'Controller-Based (SDN / Catalyst Center)'],
        rows: [
          ['ตำแหน่ง Control Plane', 'กระจายอยู่ในทุกอุปกรณ์ (Distributed)', 'รวมศูนย์ที่ Controller (Centralized)'],
          ['วิธีการตั้งค่า', 'Box-by-box ผ่าน CLI (SSH/Console)', 'Intent-Based Policy ผ่าน GUI / Northbound REST API'],
          ['ความสม่ำเสมอของ Config', 'เสี่ยง Configuration Drift และ Human Error', 'สม่ำเสมอทั่วทั้ง Fabric ปรับใช้ได้ระดับร้อย/พันอุปกรณ์'],
          ['การตรวจสอบปัญหา', 'ไล่ดู Show/Syslog ทีละเครื่อง', 'Streaming Telemetry + Assurance วิเคราะห์แบบรวมศูนย์'],
        ],
      },
    },
    {
      id: 'd6-s2',
      titleTh: 'REST APIs, การจับคู่ CRUD/HTTP Verbs และการอ่านข้อมูล JSON',
      titleEn: 'REST APIs, CRUD/HTTP Verbs & JSON Data Encoding',
      summaryTh:
        'REST (Representational State Transfer) เป็นรูปแบบ API ยอดนิยมที่สุดในการสื่อสารกับ SDN Controller และระบบ Automation เพราะทำงานบน HTTP/HTTPS แบบ Stateless ใช้งานง่าย และมักแลกเปลี่ยนข้อมูลในรูปแบบ JSON ที่อ่านง่ายทั้งสำหรับมนุษย์และโปรแกรม',
      keyPointsTh: [
        'การจับคู่ CRUD กับ HTTP Verbs ที่ออกสอบประจำ: Create = POST (สร้างทรัพยากรใหม่), Read = GET (ดึงข้อมูลโดยไม่แก้ไข), Update = PUT (แทนที่ทั้งรายการ) หรือ PATCH (แก้ไขบางฟิลด์), Delete = DELETE (ลบข้อมูล)',
        'โครงสร้าง REST Request ประกอบด้วย: HTTP Method + URI (Protocol + Host + Resource Path + ?Query Parameters) + Headers (เช่น Content-Type: application/json, Authorization) + Body (Payload สำหรับ POST/PUT/PATCH)',
        'รหัสสถานะ HTTP (Status Codes): 200 OK (สำเร็จ), 201 Created (สร้างใหม่สำเร็จ), 400 Bad Request (รูปแบบผิด), 401 Unauthorized (ยังไม่ยืนยันตัวตน/Token ผิด), 403 Forbidden (ยืนยันตัวตนแล้วแต่ไม่มีสิทธิ์), 404 Not Found (ไม่พบปลายทาง), 500 Internal Server Error (เซิร์ฟเวอร์ขัดข้อง)',
        'การยืนยันตัวตน REST API: Basic Auth (ส่ง Base64 user:pass ใน Header — ต้องใช้บน HTTPS เท่านั้น), API Key และ Token-Based / Bearer Token (เช่น OAuth 2.0 หรือ X-Auth-Token ของ Catalyst Center)',
        'กฎไวยากรณ์ JSON (JavaScript Object Notation): คีย์ (Key) และสตริงต้องอยู่ในเครื่องหมายคำพูดคู่ "..." เท่านั้น, Object ใช้ปีกกา { }, Array ใช้ก้ามปู [ ], ห้ามมีเครื่องหมายจุลภาคต่อท้ายรายการสุดท้าย (No Trailing Comma) และรองรับชนิดข้อมูล String, Number, Boolean (true/false), Null, Object, Array',
      ],
      codeExample: {
        title: 'ตัวอย่าง JSON Payload จาก REST API แสดงข้อมูล Interface ของอุปกรณ์เครือข่าย',
        language: 'json',
        snippet: `{
  "device": {
    "hostname": "R1-CORE",
    "managementIp": "10.0.0.1",
    "reachable": true,
    "interfaces": [
      {
        "name": "GigabitEthernet0/0",
        "ipv4": "192.168.10.1/24",
        "enabled": true,
        "vlanId": 10
      },
      {
        "name": "GigabitEthernet0/1",
        "ipv4": "10.0.12.1/30",
        "enabled": true,
        "vlanId": null
      }
    ]
  }
}`,
      },
      examTraps: [
        {
          titleTh: 'จับผิดไวยากรณ์ JSON และความต่างระหว่าง HTTP 401 กับ 403',
          misconceptionTh:
            'คิดว่า JSON ใช้เครื่องหมายคำพูดเดี่ยว (\'key\') ได้เหมือน Python หรือใส่ comma ปิดท้ายสมาชิกตัวสุดท้ายได้ และสับสนระหว่าง 401 กับ 403',
          realityTh:
            'JSON บังคับใช้ Double Quotes ("...") เสมอและห้ามมี Trailing Comma! ส่วนรหัส HTTP: 401 Unauthorized = ลืมส่งหรือส่ง Token/Credentials ผิด (Authentication failed), 403 Forbidden = ยืนยันตัวตนผ่านแล้วแต่ Role ไม่มีสิทธิ์เข้าถึง (Authorization failed)',
        },
      ],
    },
    {
      id: 'd6-s3',
      titleTh: 'เครื่องมือ Configuration Management: Ansible, Terraform, Puppet และ Chef',
      titleEn: 'Configuration Management: Ansible, Terraform, Puppet & Chef',
      summaryTh:
        'ในยุค CCNA 200-301 v1.1 เครื่องมือจัดการโครงสร้างพื้นฐานอัตโนมัติ (Configuration Management & Infrastructure as Code) ที่ต้องแยกแยะจุดเด่นและสถาปัตยกรรมให้ได้คือ Ansible, Terraform (เพิ่มเน้นใน v1.1), Puppet และ Chef',
      keyPointsTh: [
        'Ansible: แบบ Agentless (ไม่ต้องลง Agent บน Switch/Router — สื่อสารตรงผ่าน SSH, NETCONF หรือ REST API), ใช้โมเดล Push จาก Control Node, เขียน Playbook ด้วยภาษา YAML ที่อ่านง่าย (พัฒนาด้วย Python) และใช้ Inventory File เก็บรายชื่ออุปกรณ์',
        'Terraform (เน้นใน CCNA v1.1): เครื่องมือ Infrastructure as Code (IaC) แบบ Declarative ของ HashiCorp ใช้ภาษา HCL (HashiCorp Configuration Language) ในไฟล์ .tf มีไฟล์ State (terraform.tfstate) ติดตามสถานะโครงสร้างพื้นฐานจริง ใช้จัดสร้างและปรับเปลี่ยนทรัพยากรทั้ง Cloud (AWS/Azure) และ Network Devices ผ่าน Providers (คำสั่งหลัก: init → plan → apply)',
        'Puppet: แบบ Agent-based (ลง Agent บนเครื่องปลายทาง สื่อสารกับ Puppet Master ผ่าน TCP 8140), ใช้โมเดล Pull (Agent ดึง Config เป็นระยะ), เขียน Manifest ด้วยภาษา Declarative Ruby DSL',
        'Chef: แบบ Agent-based (สื่อสาร TCP 10002), ใช้โมเดล Pull เช่นกัน แต่เขียน Cookbook และ Recipe ด้วยภาษา Ruby แบบ Procedural (Imperative)',
      ],
      codeExample: {
        title: 'ตัวอย่าง Ansible Playbook (YAML) สำหรับตั้งค่า NTP บน Cisco IOS',
        language: 'yaml',
        snippet: `---
- name: Configure Standard NTP Server on Campus Routers
  hosts: campus_routers
  gather_facts: false
  connection: network_cli

  tasks:
    - name: Set primary NTP server
      cisco.ios.ios_config:
        lines:
          - ntp server 10.10.10.50 prefer
        save_when: modified`,
      },
      comparisonTable: {
        titleTh: 'เปรียบเทียบ Ansible, Terraform, Puppet และ Chef (CCNA 200-301 v1.1)',
        headers: ['เครื่องมือ', 'สถาปัตยกรรม (Agent)', 'โมเดลการทำงาน', 'ภาษา / ไฟล์หลัก', 'จุดเด่นในงานเครือข่าย'],
        rows: [
          ['Ansible', 'Agentless (SSH / REST)', 'Push', 'YAML (Playbooks, Inventory)', 'เหมาะกับ Cisco IOS/NX-OS มากที่สุดเพราะไม่ต้องลง Agent'],
          ['Terraform', 'Agentless (API Providers)', 'Push (Declarative IaC)', 'HCL (.tf + State file)', 'จัดการวงจรชีวิต Multi-Cloud และ SDN Infrastructure'],
          ['Puppet', 'Agent-based (TCP 8140)', 'Pull', 'Puppet DSL / Ruby (Manifests)', 'บังคับสถานะ Config ต่อเนื่องบนเซิร์ฟเวอร์จำนวนมาก'],
          ['Chef', 'Agent-based (TCP 10002)', 'Pull', 'Ruby (Cookbooks & Recipes)', 'เน้นแนวทาง Procedural สำหรับทีม DevOps ที่ถนัด Ruby'],
        ],
      },
      examTraps: [
        {
          titleTh: 'Ansible vs Puppet/Chef ในเรื่อง Agent และ Push/Pull',
          misconceptionTh:
            'จำสลับว่า Ansible ใช้ Pull model หรือต้องติดตั้ง Agent บน Cisco Router ก่อนจึงจะรัน Playbook ได้',
          realityTh:
            'Ansible เป็น Agentless + Push model (ใช้ SSH/API จาก Control Node ส่งตรงไปอุปกรณ์) ซึ่งเป็นเหตุผลหลักที่ได้รับความนิยมสูงสุดในงาน Network Automation เพราะอุปกรณ์เครือข่ายส่วนใหญ่ไม่สามารถลง Agent เพิ่มได้',
        },
      ],
    },
    {
      id: 'd6-s4',
      titleTh: 'Generative AI และ Predictive AI/ML ในงานปฏิบัติการเครือข่าย (CCNA v1.1)',
      titleEn: 'Generative & Predictive AI/ML in Network Operations (v1.1)',
      summaryTh:
        'หลักสูตร CCNA 200-301 v1.1 เพิ่มวัตถุประสงค์ใหม่เกี่ยวกับการประยุกต์ใช้ Machine Learning (ML), Predictive AI และ Generative AI ในงาน Network Operations (AIOps) เพื่อช่วยให้ทีม NOC ตรวจจับความผิดปกติเชิงรุก แก้ปัญหาได้เร็วขึ้น และเข้าใจความเสี่ยงที่ต้องระวังเมื่อนำ AI มาใช้งานจริง',
      keyPointsTh: [
        'Predictive AI / Machine Learning ในระบบ AIOps (เช่นใน Cisco Catalyst Center Assurance): เรียนรู้พฤติกรรมปกติของเครือข่าย (Dynamic Baselines) จากข้อมูล Streaming Telemetry เพื่อตรวจจับความผิดปกติ (Anomaly Detection), คาดการณ์จุดที่อาจล่มก่อนเกิดผลกระทบจริง (Proactive Remediation) และวิเคราะห์หาต้นตอปัญหา (Root-Cause Analysis)',
        'Generative AI (LLM) ในงานวิศวกรเครือข่าย: ช่วยร่างโครงร่าง Config, แปลงแนวคิดภาษาธรรมชาติเป็น Ansible Playbook หรือ Python Script, สรุป Syslog จำนวนมหาศาล, อธิบายข้อความ Error และสร้างเอกสารคู่มือปฏิบัติการ',
        'ความเสี่ยงและแนวทางควบคุมการใช้ AI (Guardrails): (1) Hallucination — AI อาจสร้างคำสั่ง Cisco IOS ที่ไม่มีอยู่จริงหรือคำนวณ Subnet/ACL ผิดพลาด จึงต้องตรวจสอบและทดสอบใน Lab เสมอ (Human-in-the-Loop) (2) Data Privacy — ห้ามส่งรหัสผ่าน, API Keys, Public IP/Topology ลับ หรือข้อมูลส่วนบุคคลขององค์กรขึ้น Public AI Model ที่ไม่ได้รับอนุญาต',
      ],
    },
  ],
  cheatSheet: [
    {
      command: 'GET / PUT / POST / PATCH / DELETE',
      mode: 'REST API (HTTP/HTTPS)',
      descriptionTh: 'เมธอดมาตรฐาน REST เทียบกับ CRUD: GET=Read, POST=Create, PUT/PATCH=Update, DELETE=Delete',
      example: 'curl -X GET https://dnac.corp.local/dna/intent/api/v1/network-device -H "X-Auth-Token: <token>"',
    },
    {
      command: 'ansible-playbook -i inventory.ini site.yml',
      mode: 'Linux Control Node CLI',
      descriptionTh: 'สั่งรัน Ansible Playbook แบบ Agentless ไปยังกลุ่มอุปกรณ์ที่ระบุในไฟล์ Inventory',
      example: 'ansible-playbook -i hosts.ini configure-ntp.yml --check',
    },
    {
      command: 'terraform init / terraform plan / terraform apply',
      mode: 'IaC Workstation CLI',
      descriptionTh: 'วงจรการทำงานหลักของ Terraform: โหลด Provider (init), ตรวจสอบแผนการเปลี่ยนแปลง (plan) และปรับใช้จริง (apply)',
      example: 'terraform plan -out=tfplan && terraform apply tfplan',
    },
    {
      command: 'restconf / netconf-yang',
      mode: 'Cisco IOS XE Global Config',
      descriptionTh: 'เปิดใช้งาน Southbound API แบบ Model-Driven (RESTCONF HTTPS 443 / NETCONF SSH 830) บนอุปกรณ์ IOS XE',
      example: 'R1(config)# restconf',
    },
    {
      command: 'ip http secure-server',
      mode: 'Cisco IOS Global Config',
      descriptionTh: 'เปิดใช้งาน HTTPS Web Server ซึ่งเป็นข้อกำหนดพื้นฐานสำหรับการรับคำขอ RESTCONF API',
      example: 'R1(config)# ip http secure-server',
    },
    {
      command: 'show platform software yang-management process',
      mode: 'Cisco IOS XE EXEC (#)',
      descriptionTh: 'ตรวจสอบสถานะโปรเซสของ NETCONF และ RESTCONF ว่าทำงานปกติบนอุปกรณ์ IOS XE หรือไม่',
      example: 'R1# show platform software yang-management process',
    },
    {
      command: 'JSON Validation Rules',
      mode: 'Data Encoding Reference',
      descriptionTh: 'คีย์และสตริงต้องใช้ "..." เท่านั้น, Object = {}, Array = [], ห้ามมี Trailing Comma ท้ายสมาชิกตัวสุดท้าย',
      example: '{"vlan": 10, "name": "USERS", "active": true}',
    },
  ],
  miniQuiz: [
    {
      id: 'd6-q1',
      questionEn:
        'Which interface in an SDN architecture allows external automation scripts and business applications to communicate with the SDN Controller using REST APIs?',
      questionTh:
        'อินเทอร์เฟซใดในสถาปัตยกรรม SDN ที่เปิดให้สคริปต์ Automation และแอปพลิเคชันภายนอกสื่อสารกับ SDN Controller ผ่าน REST API?',
      options: [
        'Southbound Interface (SBI)',
        'Northbound Interface (NBI)',
        'Data Forwarding Plane',
        'Underlay Fabric Interface',
      ],
      correctIndex: 1,
      explanationTh:
        'Northbound Interface (NBI) เชื่อมจาก SDN Controller ขึ้นไปยังแอปพลิเคชันและระบบ Automation ด้วย REST API ส่วน Southbound Interface (SBI) เชื่อมจาก Controller ลงไปยังอุปกรณ์เครือข่ายด้วย NETCONF/RESTCONF/OpenFlow/SSH',
    },
    {
      id: 'd6-q2',
      questionEn:
        'Which HTTP method corresponds to creating a new resource (such as a new VLAN or policy object) in a CRUD-compliant REST API?',
      questionTh:
        'HTTP Method ใดที่ตรงกับการสร้างทรัพยากรใหม่ (Create ใน CRUD) บน REST API?',
      options: ['GET', 'POST', 'DELETE', 'HEAD'],
      correctIndex: 1,
      explanationTh:
        'การจับคู่ CRUD กับ HTTP Verbs คือ Create = POST, Read = GET, Update = PUT/PATCH และ Delete = DELETE',
    },
    {
      id: 'd6-q3',
      questionEn:
        'Which configuration management tool is agentless, uses a push model over SSH or APIs, and relies on human-readable YAML playbooks?',
      questionTh:
        'เครื่องมือ Configuration Management ใดที่ทำงานแบบ Agentless ใช้โมเดล Push ผ่าน SSH หรือ API และเขียนชุดคำสั่งเป็น Playbook ด้วยภาษา YAML?',
      options: ['Puppet', 'Chef', 'Ansible', 'SaltStack Minion'],
      correctIndex: 2,
      explanationTh:
        'Ansible เป็นเครื่องมือแบบ Agentless (ไม่ลง Agent บน Router/Switch) ใช้ Push Model ผ่าน SSH/RESTCONF และเขียน Playbook ด้วย YAML ส่วน Puppet และ Chef เป็น Agent-based Pull model ที่ใช้ Ruby DSL/Ruby',
    },
    {
      id: 'd6-q4',
      questionEn:
        'Which Infrastructure as Code (IaC) tool uses declarative HCL (.tf) files and maintains a state file to track provisioned network and cloud resources?',
      questionTh:
        'เครื่องมือ Infrastructure as Code (IaC) ใดที่ใช้ไฟล์ภาษา HCL (.tf) แบบ Declarative และเก็บไฟล์ State เพื่อติดตามสถานะทรัพยากรเครือข่ายและคลาวด์ที่สร้างขึ้น?',
      options: ['Terraform', 'Puppet', 'SNMPv3', 'Syslog'],
      correctIndex: 0,
      explanationTh:
        'Terraform (หนึ่งในหัวข้อหลักที่เน้นใน CCNA 200-301 v1.1) ใช้ภาษา HCL (HashiCorp Configuration Language) แบบ Declarative และเก็บสถานะทรัพยากรไว้ใน State File (terraform.tfstate)',
    },
    {
      id: 'd6-q5',
      questionEn:
        'What is the primary role of Predictive AI / Machine Learning in Cisco Catalyst Center Assurance compared to Generative AI?',
      questionTh:
        'บทบาทหลักของ Predictive AI / Machine Learning ใน Cisco Catalyst Center Assurance เมื่อเทียบกับ Generative AI คือข้อใด?',
      options: [
        'Replacing physical Ethernet cables with wireless links automatically',
        'Establishing dynamic baselines from telemetry to detect anomalies and predict issues proactively',
        'Bypassing change-control testing so configurations deploy directly to production',
        'Converting all network routing protocols from OSPF to RIP',
      ],
      correctIndex: 1,
      explanationTh:
        'Predictive AI/ML วิเคราะห์ข้อมูล Telemetry เพื่อสร้าง Dynamic Baseline ตรวจจับความผิดปกติ (Anomaly Detection) และแจ้งเตือนคาดการณ์ปัญหาก่อนกระทบผู้ใช้ ส่วน Generative AI ช่วยสร้างร่าง Config/Script และสรุปข้อความ โดยทั้งคู่ยังต้องมีการตรวจสอบจากมนุษย์ก่อนปรับใช้จริง',
    },
  ],
};
