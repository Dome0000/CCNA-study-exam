import type { LabScenario } from '../../types/lab';

export const CCNA_LABS: LabScenario[] = [
  {
    id: 'lab-1-vlan-trunk',
    number: 1,
    domainId: 2,
    titleEn: 'VLAN Segmentation, Access Ports & 802.1Q Trunking',
    titleTh: 'การสร้าง VLAN, กำหนด Access Port และตั้งค่า 802.1Q Trunk',
    difficulty: 'foundation',
    estimatedMinutes: 10,
    scenarioTh:
      'บริษัทต้องการแยก Broadcast Domain ระหว่างแผนก Sales (VLAN 10) และแผนก IT (VLAN 20) บนสวิตช์ SW1 พร้อมเปิดใช้งานลิงก์ 802.1Q Trunk ไปยัง SW2 โดยอนุญาตให้ส่งผ่านเฉพาะ VLAN 10 และ 20 เพื่อลดทราฟฟิกที่ไม่จำเป็นและเพิ่มความปลอดภัยระดับ Layer 2',
    devices: [
      {
        id: 'pc1',
        hostname: 'PC-Sales',
        role: 'pc',
        x: 90,
        y: 80,
        ipSummary: '192.168.10.10/24 (VLAN 10)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.10.10',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'pc2',
        hostname: 'PC-IT',
        role: 'pc',
        x: 90,
        y: 220,
        ipSummary: '192.168.20.10/24 (VLAN 20)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.20.10',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'sw1',
        hostname: 'SW1',
        role: 'switch',
        x: 245,
        y: 150,
        ipSummary: 'Access Switch (Target CLI)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/1': {
              description: 'Link to PC-Sales',
              adminUp: true,
              switchportMode: 'access',
              accessVlan: 1,
            },
            'FastEthernet0/2': {
              description: 'Link to PC-IT',
              adminUp: true,
              switchportMode: 'access',
              accessVlan: 1,
            },
            'GigabitEthernet0/1': {
              description: 'Uplink to SW2',
              adminUp: true,
              switchportMode: 'access',
              accessVlan: 1,
            },
          },
        },
      },
      {
        id: 'sw2',
        hostname: 'SW2',
        role: 'switch',
        x: 395,
        y: 150,
        ipSummary: 'Distribution Switch (802.1Q Ready)',
        initialConfig: {
          vlans: [
            { id: 10, name: 'Sales' },
            { id: 20, name: 'IT' },
          ],
          interfaces: {
            'GigabitEthernet0/1': {
              description: 'Trunk from SW1',
              adminUp: true,
              switchportMode: 'trunk',
              trunkAllowedVlans: [10, 20],
            },
          },
        },
      },
      {
        id: 'srv1',
        hostname: 'Core-SRV',
        role: 'server',
        x: 510,
        y: 150,
        ipSummary: '192.168.10.254 / .20.254',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.10.254',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
    ],
    links: [
      { from: 'pc1', fromPort: 'Fa0/0', to: 'sw1', toPort: 'Fa0/1', label: 'VLAN 10' },
      { from: 'pc2', fromPort: 'Fa0/0', to: 'sw1', toPort: 'Fa0/2', label: 'VLAN 20' },
      {
        from: 'sw1',
        fromPort: 'Gi0/1',
        to: 'sw2',
        toPort: 'Gi0/1',
        label: '802.1Q Trunk (10,20)',
        isTrunk: true,
      },
      { from: 'sw2', fromPort: 'Gi0/2', to: 'srv1', toPort: 'Fa0/0', label: 'Core Uplink' },
    ],
    tasks: [
      {
        id: 'l1-t1',
        instructionEn: 'On SW1, create VLAN 10 named Sales and VLAN 20 named IT.',
        instructionTh: 'บน SW1 ให้สร้าง VLAN 10 ชื่อ Sales และ VLAN 20 ชื่อ IT',
        hintCommand: 'vlan 10 -> name Sales | vlan 20 -> name IT',
        deviceId: 'sw1',
        validatorKey: 'lab1.vlans_10_20',
      },
      {
        id: 'l1-t2',
        instructionEn: 'Configure FastEthernet0/1 as an access port in VLAN 10.',
        instructionTh: 'ตั้งค่าพอร์ต FastEthernet0/1 เป็น Access Mode และให้อยู่ใน VLAN 10',
        hintCommand: 'int fa0/1 -> sw m ac -> sw ac vl 10',
        deviceId: 'sw1',
        validatorKey: 'lab1.fa01_vlan10',
      },
      {
        id: 'l1-t3',
        instructionEn: 'Configure FastEthernet0/2 as an access port in VLAN 20.',
        instructionTh: 'ตั้งค่าพอร์ต FastEthernet0/2 เป็น Access Mode และให้อยู่ใน VLAN 20',
        hintCommand: 'int fa0/2 -> sw m ac -> sw ac vl 20',
        deviceId: 'sw1',
        validatorKey: 'lab1.fa02_vlan20',
      },
      {
        id: 'l1-t4',
        instructionEn: 'Configure GigabitEthernet0/1 as an 802.1Q trunk allowing only VLANs 10 and 20.',
        instructionTh: 'ตั้งค่า GigabitEthernet0/1 เป็น 802.1Q Trunk ที่อนุญาตเฉพาะ VLAN 10,20',
        hintCommand: 'int g0/1 -> sw m tr -> sw tr al vl 10,20',
        deviceId: 'sw1',
        validatorKey: 'lab1.g01_trunk_10_20',
      },
    ],
    referenceSolution: {
      sw1: [
        'enable',
        'configure terminal',
        'vlan 10',
        'name Sales',
        'vlan 20',
        'name IT',
        'exit',
        'interface FastEthernet0/1',
        'switchport mode access',
        'switchport access vlan 10',
        'interface FastEthernet0/2',
        'switchport mode access',
        'switchport access vlan 20',
        'interface GigabitEthernet0/1',
        'switchport mode trunk',
        'switchport trunk allowed vlan 10,20',
        'end',
        'show vlan brief',
        'show interfaces trunk',
      ],
    },
  },
  {
    id: 'lab-2-static-routing',
    number: 2,
    domainId: 3,
    titleEn: 'IPv4 Interface Addressing, Static & Default Routing',
    titleTh: 'การกำหนด IPv4 Interface, Static Route, Default Route และบันทึก Config',
    difficulty: 'foundation',
    estimatedMinutes: 12,
    scenarioTh:
      'เราเตอร์สาขา R1-Branch เพิ่งติดตั้งใหม่และยังไม่มีการตั้งค่า IP บนอินเทอร์เฟซ คุณต้องกำหนด IPv4 Address ให้ทั้งขา LAN (G0/0) และขา WAN (G0/1) เปิดใช้งานพอร์ตด้วย no shutdown จากนั้นสร้าง Static Route ไปยังเครือข่ายสำนักงานใหญ่ 172.16.50.0/24 พร้อม Default Route (0.0.0.0/0) ออกอินเทอร์เน็ต และบันทึก Startup-Config ให้เรียบร้อย',
    devices: [
      {
        id: 'pc1',
        hostname: 'Branch-PC',
        role: 'pc',
        x: 85,
        y: 150,
        ipSummary: '192.168.10.10/24 (GW .10.1)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.10.10',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'r1',
        hostname: 'R1-Branch',
        role: 'router',
        x: 225,
        y: 150,
        ipSummary: 'G0/0: .10.1/24 | G0/1: 10.0.12.1/30',
        initialConfig: {
          interfaces: {
            'GigabitEthernet0/0': {
              description: 'Branch LAN Gateway',
              adminUp: false,
            },
            'GigabitEthernet0/1': {
              description: 'WAN Link to R2-HQ',
              adminUp: false,
            },
          },
        },
      },
      {
        id: 'r2',
        hostname: 'R2-HQ',
        role: 'router',
        x: 380,
        y: 150,
        ipSummary: 'G0/0: 10.0.12.2/30 | G0/1: 172.16.50.1/24',
        initialConfig: {
          interfaces: {
            'GigabitEthernet0/0': {
              ipAddress: '10.0.12.2',
              subnetMask: '255.255.255.252',
              adminUp: true,
            },
            'GigabitEthernet0/1': {
              ipAddress: '172.16.50.1',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'srv1',
        hostname: 'HQ-DataCenter',
        role: 'server',
        x: 510,
        y: 150,
        ipSummary: '172.16.50.100/24',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '172.16.50.100',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
    ],
    links: [
      { from: 'pc1', fromPort: 'Fa0/0', to: 'r1', toPort: 'Gi0/0', label: '192.168.10.0/24' },
      { from: 'r1', fromPort: 'Gi0/1', to: 'r2', toPort: 'Gi0/0', label: '10.0.12.0/30' },
      { from: 'r2', fromPort: 'Gi0/1', to: 'srv1', toPort: 'Fa0/0', label: '172.16.50.0/24' },
    ],
    tasks: [
      {
        id: 'l2-t1',
        instructionEn: 'Configure GigabitEthernet0/0 with IP 192.168.10.1/24 and enable it (no shutdown).',
        instructionTh: 'กำหนด IP 192.168.10.1 255.255.255.0 บน GigabitEthernet0/0 และเปิดใช้งานด้วย no shutdown',
        hintCommand: 'int g0/0 -> ip add 192.168.10.1 255.255.255.0 -> no sh',
        deviceId: 'r1',
        validatorKey: 'lab2.r1_g00_ip',
      },
      {
        id: 'l2-t2',
        instructionEn: 'Configure GigabitEthernet0/1 with IP 10.0.12.1/30 and enable it (no shutdown).',
        instructionTh: 'กำหนด IP 10.0.12.1 255.255.255.252 บน GigabitEthernet0/1 และเปิดใช้งานด้วย no shutdown',
        hintCommand: 'int g0/1 -> ip add 10.0.12.1 255.255.255.252 -> no sh',
        deviceId: 'r1',
        validatorKey: 'lab2.r1_g01_ip',
      },
      {
        id: 'l2-t3',
        instructionEn: 'Add a static route to HQ subnet 172.16.50.0/24 via next-hop 10.0.12.2.',
        instructionTh: 'เพิ่ม Static Route ไปยังเครือข่าย 172.16.50.0/24 ผ่าน Next-Hop 10.0.12.2',
        hintCommand: 'ip route 172.16.50.0 255.255.255.0 10.0.12.2',
        deviceId: 'r1',
        validatorKey: 'lab2.r1_static_hq',
      },
      {
        id: 'l2-t4',
        instructionEn: 'Add a default static route (0.0.0.0/0) via next-hop 10.0.12.2.',
        instructionTh: 'เพิ่ม Default Route (0.0.0.0 0.0.0.0) ผ่าน Next-Hop 10.0.12.2',
        hintCommand: 'ip route 0.0.0.0 0.0.0.0 10.0.12.2',
        deviceId: 'r1',
        validatorKey: 'lab2.r1_default_route',
      },
      {
        id: 'l2-t5',
        instructionEn: 'Save running-config to startup-config (copy run start or wr).',
        instructionTh: 'บันทึกการตั้งค่าจาก Running-Config ลง Startup-Config เพื่อไม่ให้หายเมื่อรีบูต',
        hintCommand: 'end -> copy run start (หรือ wr)',
        deviceId: 'r1',
        validatorKey: 'lab2.r1_saved',
      },
    ],
    referenceSolution: {
      r1: [
        'enable',
        'configure terminal',
        'interface GigabitEthernet0/0',
        'ip address 192.168.10.1 255.255.255.0',
        'no shutdown',
        'interface GigabitEthernet0/1',
        'ip address 10.0.12.1 255.255.255.252',
        'no shutdown',
        'exit',
        'ip route 172.16.50.0 255.255.255.0 10.0.12.2',
        'ip route 0.0.0.0 0.0.0.0 10.0.12.2',
        'end',
        'copy running-config startup-config',
        'show ip route',
      ],
    },
  },
  {
    id: 'lab-3-ospfv2',
    number: 3,
    domainId: 3,
    titleEn: 'Single-Area OSPFv2 Routing & Passive Interface',
    titleTh: 'การตั้งค่า Single-Area OSPFv2, Wildcard Mask และ Passive Interface',
    difficulty: 'exam-ready',
    estimatedMinutes: 15,
    scenarioTh:
      'อินเทอร์เฟซของ R1-Core ถูกกำหนด IP เรียบร้อยแล้วและเชื่อมต่อกับ R2-Core ที่รัน OSPF Area 0 (Router ID 2.2.2.2) อยู่แล้ว คุณต้องเปิดใช้งาน OSPFv2 Process 1 บน R1-Core กำหนด Router ID เป็น 1.1.1.1 ประกาศเครือข่าย LAN และ Transit Link ด้วย Wildcard Mask ที่แม่นยำ และตั้งค่า passive-interface บนขา LAN (G0/0) เพื่อไม่ให้ส่ง OSPF Hello ไปยังฝั่งผู้ใช้',
    devices: [
      {
        id: 'sw1',
        hostname: 'LAN-SW',
        role: 'switch',
        x: 90,
        y: 150,
        ipSummary: '192.168.1.0/24 (User LAN)',
        initialConfig: {},
      },
      {
        id: 'r1',
        hostname: 'R1-Core',
        role: 'router',
        x: 235,
        y: 150,
        ipSummary: 'G0/0: 192.168.1.1/24 | G0/1: 10.1.12.1/30',
        initialConfig: {
          interfaces: {
            'GigabitEthernet0/0': {
              description: 'User LAN (Passive)',
              ipAddress: '192.168.1.1',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
            'GigabitEthernet0/1': {
              description: 'OSPF Transit to R2-Core',
              ipAddress: '10.1.12.1',
              subnetMask: '255.255.255.252',
              adminUp: true,
            },
          },
          ospfPeerHints: [
            {
              neighborId: '2.2.2.2',
              address: '10.1.12.2',
              interfaceName: 'GigabitEthernet0/1',
              requiredArea: 0,
              remoteNetwork: '192.168.2.0',
              remotePrefix: 24,
            },
          ],
        },
      },
      {
        id: 'r2',
        hostname: 'R2-Core',
        role: 'router',
        x: 385,
        y: 150,
        ipSummary: 'G0/0: 10.1.12.2/30 | OSPF Area 0',
        initialConfig: {
          interfaces: {
            'GigabitEthernet0/0': {
              ipAddress: '10.1.12.2',
              subnetMask: '255.255.255.252',
              adminUp: true,
            },
            'GigabitEthernet0/1': {
              ipAddress: '192.168.2.1',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'srv1',
        hostname: 'HQ-SRV',
        role: 'server',
        x: 510,
        y: 150,
        ipSummary: '192.168.2.10/24',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.2.10',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
    ],
    links: [
      { from: 'sw1', fromPort: 'Gi0/1', to: 'r1', toPort: 'Gi0/0', label: '192.168.1.0/24 (LAN)' },
      {
        from: 'r1',
        fromPort: 'Gi0/1',
        to: 'r2',
        toPort: 'Gi0/0',
        label: '10.1.12.0/30 (Area 0)',
      },
      { from: 'r2', fromPort: 'Gi0/1', to: 'srv1', toPort: 'Fa0/0', label: '192.168.2.0/24' },
    ],
    tasks: [
      {
        id: 'l3-t1',
        instructionEn: 'Enable OSPFv2 process 1 on R1-Core and set router-id to 1.1.1.1.',
        instructionTh: 'เปิดใช้งาน router ospf 1 บน R1-Core และกำหนด router-id เป็น 1.1.1.1',
        hintCommand: 'router ospf 1 -> router-id 1.1.1.1',
        deviceId: 'r1',
        validatorKey: 'lab3.r1_ospf_rid',
      },
      {
        id: 'l3-t2',
        instructionEn: 'Advertise the LAN subnet 192.168.1.0/24 into OSPF Area 0 using its exact wildcard mask.',
        instructionTh: 'ประกาศเครือข่าย LAN 192.168.1.0/24 เข้าสู่ Area 0 ด้วย Wildcard Mask 0.0.0.255',
        hintCommand: 'network 192.168.1.0 0.0.0.255 area 0',
        deviceId: 'r1',
        validatorKey: 'lab3.r1_ospf_lan',
      },
      {
        id: 'l3-t3',
        instructionEn: 'Advertise the transit link 10.1.12.0/30 into OSPF Area 0 using its exact wildcard mask.',
        instructionTh: 'ประกาศลิงก์เชื่อมต่อ R2 (10.1.12.0/30) เข้าสู่ Area 0 ด้วย Wildcard Mask 0.0.0.3',
        hintCommand: 'network 10.1.12.0 0.0.0.3 area 0',
        deviceId: 'r1',
        validatorKey: 'lab3.r1_ospf_wan',
      },
      {
        id: 'l3-t4',
        instructionEn: 'Configure GigabitEthernet0/0 as an OSPF passive-interface.',
        instructionTh: 'กำหนด GigabitEthernet0/0 เป็น passive-interface เพื่อหยุดการส่ง OSPF Hello เข้าฝั่ง LAN',
        hintCommand: 'passive-interface GigabitEthernet0/0',
        deviceId: 'r1',
        validatorKey: 'lab3.r1_ospf_passive',
      },
    ],
    referenceSolution: {
      r1: [
        'enable',
        'configure terminal',
        'router ospf 1',
        'router-id 1.1.1.1',
        'network 192.168.1.0 0.0.0.255 area 0',
        'network 10.1.12.0 0.0.0.3 area 0',
        'passive-interface GigabitEthernet0/0',
        'end',
        'show ip ospf neighbor',
        'show ip route',
      ],
    },
  },
  {
    id: 'lab-4-extended-acl',
    number: 4,
    domainId: 5,
    titleEn: 'Extended ACL Traffic Filtering (HTTP/SSH)',
    titleTh: 'การกรองทราฟฟิก HTTP/SSH ด้วย Extended ACL และหลักการวางใกล้ Source',
    difficulty: 'exam-ready',
    estimatedMinutes: 15,
    scenarioTh:
      'ฝ่ายความมั่นคงปลอดภัยต้องการป้องกันไม่ให้ผู้ใช้ในเครือข่าย Guest (192.168.30.0/24) เข้าถึง SSH (TCP Port 22) ของ App-Server (10.50.0.100) แต่ยังอนุญาตให้ใช้งานเว็บ HTTP (TCP Port 80) และทราฟฟิก IP อื่นๆ ได้ตามปกติ ตามแนวปฏิบัติที่ดีของ CCNA ต้องสร้าง Extended ACL ชื่อ GUEST-FILTER และผูกไว้ที่ขาเข้า (in) ของอินเทอร์เฟซที่ใกล้ Source ที่สุด (GigabitEthernet0/0)',
    devices: [
      {
        id: 'pc1',
        hostname: 'Guest-PC',
        role: 'pc',
        x: 90,
        y: 150,
        ipSummary: '192.168.30.20/24 (Guest Subnet)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.30.20',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'r1',
        hostname: 'R1-FW',
        role: 'router',
        x: 295,
        y: 150,
        ipSummary: 'G0/0: 192.168.30.1/24 | G0/1: 10.50.0.1/24',
        initialConfig: {
          interfaces: {
            'GigabitEthernet0/0': {
              description: 'Guest LAN (Apply ACL Inbound)',
              ipAddress: '192.168.30.1',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
            'GigabitEthernet0/1': {
              description: 'DMZ App Server Network',
              ipAddress: '10.50.0.1',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'srv1',
        hostname: 'App-Server',
        role: 'server',
        x: 505,
        y: 150,
        ipSummary: '10.50.0.100/24 (TCP 22 & 80)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '10.50.0.100',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
    ],
    links: [
      {
        from: 'pc1',
        fromPort: 'Fa0/0',
        to: 'r1',
        toPort: 'Gi0/0',
        label: '192.168.30.0/24 (ACL In)',
      },
      { from: 'r1', fromPort: 'Gi0/1', to: 'srv1', toPort: 'Fa0/0', label: '10.50.0.0/24 (DMZ)' },
    ],
    tasks: [
      {
        id: 'l4-t1',
        instructionEn:
          'Create Extended ACL GUEST-FILTER denying TCP SSH (port 22) from 192.168.30.0/24 to host 10.50.0.100.',
        instructionTh:
          'สร้าง Extended ACL ชื่อ GUEST-FILTER เพื่อบล็อก SSH (TCP 22) จาก 192.168.30.0 0.0.0.255 ไปยัง host 10.50.0.100',
        hintCommand:
          'ip access-list extended GUEST-FILTER -> deny tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 22',
        deviceId: 'r1',
        validatorKey: 'lab4.acl_deny_ssh',
      },
      {
        id: 'l4-t2',
        instructionEn:
          'Add a rule permitting TCP HTTP (port 80) from 192.168.30.0/24 to host 10.50.0.100.',
        instructionTh:
          'เพิ่มกฎอนุญาต HTTP (TCP 80) จาก 192.168.30.0 0.0.0.255 ไปยัง host 10.50.0.100',
        hintCommand: 'permit tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 80',
        deviceId: 'r1',
        validatorKey: 'lab4.acl_permit_http',
      },
      {
        id: 'l4-t3',
        instructionEn:
          'Add a final "permit ip any any" entry so other traffic is not dropped by the implicit deny.',
        instructionTh:
          'เพิ่มกฎ permit ip any any ท้าย ACL เพื่ออนุญาตทราฟฟิกอื่นไม่ให้ติด Implicit Deny All',
        hintCommand: 'permit ip any any',
        deviceId: 'r1',
        validatorKey: 'lab4.acl_permit_ip_any',
      },
      {
        id: 'l4-t4',
        instructionEn: 'Apply the extended ACL inbound on GigabitEthernet0/0 (closest to source).',
        instructionTh:
          'นำ Extended ACL ไปผูกขาเข้า (in) ที่อินเทอร์เฟซ GigabitEthernet0/0 (ใกล้ Source ที่สุด)',
        hintCommand: 'int g0/0 -> ip access-group GUEST-FILTER in',
        deviceId: 'r1',
        validatorKey: 'lab4.acl_applied_g00_in',
      },
    ],
    referenceSolution: {
      r1: [
        'enable',
        'configure terminal',
        'ip access-list extended GUEST-FILTER',
        'deny tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 22',
        'permit tcp 192.168.30.0 0.0.0.255 host 10.50.0.100 eq 80',
        'permit ip any any',
        'exit',
        'interface GigabitEthernet0/0',
        'ip access-group GUEST-FILTER in',
        'end',
        'show access-lists',
      ],
    },
  },
  {
    id: 'lab-5-pat-overload',
    number: 5,
    domainId: 4,
    titleEn: 'PAT (NAT Overload) for Enterprise Internet Access',
    titleTh: 'การตั้งค่า PAT (NAT Overload) เพื่อให้เครือข่ายภายในออกอินเทอร์เน็ตได้',
    difficulty: 'exam-ready',
    estimatedMinutes: 12,
    scenarioTh:
      'สำนักงานมี Public IPv4 เพียง 1 หมายเลขบนขา WAN ของเราเตอร์ R1-NAT (GigabitEthernet0/1: 203.0.113.2/30) คุณต้องตั้งค่า Port Address Translation (PAT / NAT Overload) เพื่อแปล Private IP ของพนักงานทั้งหมดในวง 192.168.100.0/24 ให้ใช้ Public IP เดียวกันออกอินเทอร์เน็ตได้พร้อมกัน',
    devices: [
      {
        id: 'pc1',
        hostname: 'Office-PC',
        role: 'pc',
        x: 90,
        y: 150,
        ipSummary: '192.168.100.25/24 (Inside Local)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.100.25',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'r1',
        hostname: 'R1-NAT',
        role: 'router',
        x: 295,
        y: 150,
        ipSummary: 'G0/0: 192.168.100.1 | G0/1: 203.0.113.2',
        initialConfig: {
          interfaces: {
            'GigabitEthernet0/0': {
              description: 'Office LAN (Inside)',
              ipAddress: '192.168.100.1',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
            'GigabitEthernet0/1': {
              description: 'ISP Public Uplink (Outside)',
              ipAddress: '203.0.113.2',
              subnetMask: '255.255.255.252',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'isp',
        hostname: 'ISP-Edge',
        role: 'server',
        x: 505,
        y: 150,
        ipSummary: '203.0.113.1/30 (Internet)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '203.0.113.1',
              subnetMask: '255.255.255.252',
              adminUp: true,
            },
          },
        },
      },
    ],
    links: [
      {
        from: 'pc1',
        fromPort: 'Fa0/0',
        to: 'r1',
        toPort: 'Gi0/0',
        label: 'NAT Inside (192.168.100.0/24)',
      },
      {
        from: 'r1',
        fromPort: 'Gi0/1',
        to: 'isp',
        toPort: 'Fa0/0',
        label: 'NAT Outside (203.0.113.0/30)',
      },
    ],
    tasks: [
      {
        id: 'l5-t1',
        instructionEn: 'Mark GigabitEthernet0/0 as the NAT inside interface.',
        instructionTh: 'กำหนดอินเทอร์เฟซ GigabitEthernet0/0 เป็น ip nat inside',
        hintCommand: 'int g0/0 -> ip nat inside',
        deviceId: 'r1',
        validatorKey: 'lab5.nat_inside',
      },
      {
        id: 'l5-t2',
        instructionEn: 'Mark GigabitEthernet0/1 as the NAT outside interface.',
        instructionTh: 'กำหนดอินเทอร์เฟซ GigabitEthernet0/1 เป็น ip nat outside',
        hintCommand: 'int g0/1 -> ip nat outside',
        deviceId: 'r1',
        validatorKey: 'lab5.nat_outside',
      },
      {
        id: 'l5-t3',
        instructionEn: 'Create Standard ACL 1 permitting internal subnet 192.168.100.0/24.',
        instructionTh: 'สร้าง Standard ACL 1 อนุญาตเครือข่ายภายใน 192.168.100.0 0.0.0.255',
        hintCommand: 'access-list 1 permit 192.168.100.0 0.0.0.255',
        deviceId: 'r1',
        validatorKey: 'lab5.nat_acl1',
      },
      {
        id: 'l5-t4',
        instructionEn: 'Enable PAT (NAT Overload) mapping ACL 1 to GigabitEthernet0/1 with overload.',
        instructionTh:
          'เปิดใช้งาน PAT Overload ด้วยคำสั่ง ip nat inside source list 1 interface GigabitEthernet0/1 overload',
        hintCommand: 'ip nat inside source list 1 interface g0/1 overload',
        deviceId: 'r1',
        validatorKey: 'lab5.nat_overload',
      },
    ],
    referenceSolution: {
      r1: [
        'enable',
        'configure terminal',
        'interface GigabitEthernet0/0',
        'ip nat inside',
        'interface GigabitEthernet0/1',
        'ip nat outside',
        'exit',
        'access-list 1 permit 192.168.100.0 0.0.0.255',
        'ip nat inside source list 1 interface GigabitEthernet0/1 overload',
        'end',
        'show ip nat translations',
      ],
    },
  },
  {
    id: 'lab-6-port-security-ssh',
    number: 6,
    domainId: 5,
    titleEn: 'Switch Port Security & SSH Management Hardening',
    titleTh: 'การป้องกันพอร์ตด้วย Port Security และปิด Telnet เพื่อใช้ SSHv2',
    difficulty: 'hard',
    estimatedMinutes: 15,
    scenarioTh:
      'สวิตช์ SW-SEC ตั้งอยู่ในพื้นที่สาธารณะจึงต้องทำ Layer 2 & Management Hardening ครบวงจร: (1) เปิดใช้งาน Port Security บน FastEthernet0/1 จำกัด MAC สูงสุด 2 หมายเลข เรียนรู้แบบ Sticky และใช้โหมด violation restrict (2) สร้าง RSA Key คู่กับ domain ccna.local และบัญชี admin เพื่อเปิดใช้ SSHv2 (3) ล็อก line vty 0 4 ให้รับเฉพาะ SSH และตรวจสอบสิทธิ์ด้วย login local แล้วบันทึก Config',
    devices: [
      {
        id: 'pc1',
        hostname: 'Admin-PC',
        role: 'pc',
        x: 90,
        y: 85,
        ipSummary: '192.168.99.50/24 (SSH Client)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.99.50',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'pc2',
        hostname: 'User-PC',
        role: 'pc',
        x: 90,
        y: 215,
        ipSummary: 'Access Port Fa0/1 (Max 2 MACs)',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.10.50',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'sw1',
        hostname: 'SW-SEC',
        role: 'switch',
        x: 310,
        y: 150,
        ipSummary: 'SVI Vlan99: 192.168.99.10/24',
        initialConfig: {
          vlans: [{ id: 99, name: 'Management' }],
          interfaces: {
            'FastEthernet0/1': {
              description: 'Public User Jack (Secure Me)',
              adminUp: true,
              switchportMode: 'access',
              accessVlan: 1,
            },
            'FastEthernet0/2': {
              description: 'Admin Mgmt Port',
              adminUp: true,
              switchportMode: 'access',
              accessVlan: 99,
            },
            Vlan99: {
              ipAddress: '192.168.99.10',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
      {
        id: 'srv1',
        hostname: 'Syslog-SRV',
        role: 'server',
        x: 510,
        y: 150,
        ipSummary: '192.168.99.100/24',
        initialConfig: {
          interfaces: {
            'FastEthernet0/0': {
              ipAddress: '192.168.99.100',
              subnetMask: '255.255.255.0',
              adminUp: true,
            },
          },
        },
      },
    ],
    links: [
      { from: 'pc1', fromPort: 'Fa0/0', to: 'sw1', toPort: 'Fa0/2', label: 'Mgmt VLAN 99' },
      { from: 'pc2', fromPort: 'Fa0/0', to: 'sw1', toPort: 'Fa0/1', label: 'Port-Security' },
      { from: 'sw1', fromPort: 'Gi0/1', to: 'srv1', toPort: 'Fa0/0', label: 'Syslog Uplink' },
    ],
    tasks: [
      {
        id: 'l6-t1',
        instructionEn: 'Configure FastEthernet0/1 as an access port and enable Port Security.',
        instructionTh: 'ตั้งค่า FastEthernet0/1 เป็น switchport mode access และเปิด switchport port-security',
        hintCommand: 'int fa0/1 -> sw m ac -> sw port-security',
        deviceId: 'sw1',
        validatorKey: 'lab6.portsec_enabled',
      },
      {
        id: 'l6-t2',
        instructionEn:
          'On FastEthernet0/1, set maximum 2 MACs, sticky MAC learning, and violation mode restrict (or shutdown).',
        instructionTh:
          'บน FastEthernet0/1 ให้กำหนด maximum 2, mac-address sticky และ violation restrict (หรือ shutdown)',
        hintCommand:
          'sw port-security max 2 -> sw port-security mac sticky -> sw port-security vio restrict',
        deviceId: 'sw1',
        validatorKey: 'lab6.portsec_policy',
      },
      {
        id: 'l6-t3',
        instructionEn:
          'Configure ip domain-name ccna.local, local user admin with a secret, generate RSA keys, and enable SSH version 2.',
        instructionTh:
          'ตั้งค่า ip domain-name ccna.local, username admin secret <pass>, crypto key generate rsa และ ip ssh version 2',
        hintCommand:
          'ip domain-name ccna.local -> username admin secret Cisco123! -> crypto key generate rsa -> ip ssh version 2',
        deviceId: 'sw1',
        validatorKey: 'lab6.ssh_crypto',
      },
      {
        id: 'l6-t4',
        instructionEn: 'Configure line vty 0 4 to use login local and accept SSH only (transport input ssh).',
        instructionTh: 'ตั้งค่า line vty 0 4 ให้ใช้ login local และรับเฉพาะ SSH (transport input ssh)',
        hintCommand: 'line vty 0 4 -> login local -> transport input ssh',
        deviceId: 'sw1',
        validatorKey: 'lab6.vty_ssh_only',
      },
      {
        id: 'l6-t5',
        instructionEn: 'Save the hardened configuration to startup-config.',
        instructionTh: 'บันทึกการตั้งค่าลง Startup-Config ด้วย copy run start หรือ wr',
        hintCommand: 'end -> wr',
        deviceId: 'sw1',
        validatorKey: 'lab6.saved',
      },
    ],
    referenceSolution: {
      sw1: [
        'enable',
        'configure terminal',
        'interface FastEthernet0/1',
        'switchport mode access',
        'switchport port-security',
        'switchport port-security maximum 2',
        'switchport port-security mac-address sticky',
        'switchport port-security violation restrict',
        'exit',
        'ip domain-name ccna.local',
        'username admin secret Cisco123!',
        'crypto key generate rsa',
        'ip ssh version 2',
        'line vty 0 4',
        'login local',
        'transport input ssh',
        'end',
        'copy running-config startup-config',
        'show port-security interface FastEthernet0/1',
        'show ip ssh',
      ],
    },
  },
];
