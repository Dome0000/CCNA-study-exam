# Visual Assets & Credits — CCNA 200-301 v1.1 Mastery Hub

All visual assets in this application are bundled locally within the repository for reliable static deployment on GitHub Pages, with zero third-party hotlinks.

---

## 1. Custom Technical Illustrations (`public/images/`)

Generated locally via Antigravity (`image-generator` / Nano Banana) specifically for this educational project under an Enterprise NOC isometric visual style (dark slate `#0b1120`, cyan `#06b6d4`, emerald `#10b981`, amber `#f59e0b`, text-free):

| Asset Path | Domain / Usage | Description |
| :--- | :--- | :--- |
| `public/images/hero-noc-banner.png` | Dashboard Hero Banner | Enterprise Network Operations Center (NOC) glass command center overlooking isometric network topology nodes, optical fiber links, routers, and switches. |
| `public/images/network-hardware-cabling.png` | Domain 1 — Network Fundamentals | Isometric enterprise networking rack with modular router chassis, L2/L3 managed switches, fiber patch panels, SFP optical fiber, and copper Ethernet cabling. |
| `public/images/campus-architecture.png` | Domain 2 & Domain 3 — Network Access & IP Connectivity | Isometric 3-tier / Spine-Leaf enterprise campus topology featuring Core, Distribution, and Access switches interconnected with redundant fiber uplinks. |
| `public/images/wireless-lan-topology.png` | Domain 4 — IP Services (and Wireless reference) | Isometric enterprise wireless LAN floor plan with ceiling-mounted access points radiating concentric cyan RF coverage waves to a central WLC and core switch. |
| `public/images/security-defense-layers.png` | Domain 5 — Security Fundamentals | Isometric layered network security shield architecture with next-generation firewall, encrypted IPsec VPN tunnel beam, packet inspection gate, and protected switches. |
| `public/images/automation-sdn-api.png` | Domain 6 — Automation & Programmability | Isometric SDN central controller hub orchestrating enterprise routers and switches via structured data streams and modular API blocks. |

---

## 2. Custom Interactive Inline SVG Diagrams (`src/components/diagrams/`)

Hand-authored responsive React inline SVG components supporting both Dark and Light themes, keyboard accessibility, and bilingual Thai/English technical inspection:

1. `OsiEncapsulationDiagram.tsx` (`osi-encapsulation`) — 7-layer OSI & TCP/IP encapsulation/de-encapsulation pipeline with PDU, header, protocol, and device inspector.
2. `VlanTrunkDiagram.tsx` (`vlan-trunk`) — Dual-switch VLAN 10 / VLAN 20 / Native VLAN 99 simulation with 802.1Q 4-byte frame tag anatomy.
3. `StpElectionDiagram.tsx` (`stp-election`) — 3-switch Rapid-PVST+ (802.1w) Root Bridge election, Root/Designated/Alternate port roles, tiebreaker walkthrough, and IEEE path cost reference.
4. `OspfNeighborDiagram.tsx` (`ospf-neighbor`) — Interactive 7-state OSPFv2 neighbor adjacency progression (`Down → Init → 2-Way → ExStart → Exchange → Loading → Full`) in Area 0.
5. `NatPacketFlowDiagram.tsx` (`nat-packet-flow`) — Step-by-step Outbound and Return PAT Overload translation highlighting Inside Local, Inside Global, Outside Local, and Outside Global addresses.
6. `AclDirectionDiagram.tsx` (`acl-direction`) — Interactive Extended IPv4 ACL packet tester comparing `Gi0/0 in` vs `Gi0/1 out` placement with top-down first-match and Implicit Deny Any evaluation.
7. `SdnRestApiDiagram.tsx` (`sdn-rest-api-flow`) — Interactive SDN Controller (Cisco Catalyst Center) architecture covering Northbound REST API (`GET`/`POST`/`PUT`/`DELETE` JSON payloads) and Southbound protocols (`NETCONF`/`RESTCONF`/`OpenFlow`).

---

## 3. UI Iconography & Typography

- **Icons:** [Lucide React](https://lucide.dev/) (ISC License).
- **Fonts:** IBM Plex Sans Thai, Inter, and JetBrains Mono (loaded via Google Fonts in `index.html`).

---

## 4. Independent Educational Disclaimer

CCNA 200-301 v1.1 Mastery Hub is an **independent, open-source educational study platform** created to help Thai IT and networking learners prepare for networking concepts and certification topics.

This project is **not affiliated with, sponsored by, authorized by, or endorsed by Cisco Systems, Inc.** Cisco®, CCNA®, Cisco IOS®, and Catalyst® are registered trademarks of Cisco Systems, Inc. All study materials, labs, diagrams, and practice questions are 100% original and authored strictly from publicly available exam blueprints.
