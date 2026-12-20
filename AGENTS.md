# AGENTS.md — CCNA 200-301 v1.1 Mastery Hub Project Rules

These workspace rules apply to ALL conversations, subagents, and `/swarm` workers operating in this repository. Follow every rule strictly.

---

## 1. Mission & Product Identity

- **Project:** Interactive **CCNA 200-301 v1.1 Study Hub, CLI Lab Simulator & Mock Exam** static web application deployed on **GitHub Pages**.
- **Target Audience:** Thai IT & networking learners preparing for the official Cisco CCNA 200-301 v1.1 certification exam.
- **No Backend:** 100% static client-side application (React + TypeScript + Vite + Tailwind CSS). All user state persists in `localStorage` with JSON Export/Import backup.

---

## 2. Language & Pedagogical Standards (STRICT)

1. **Study Content, UI Navigation, Cheat Sheets & Explanations → Natural, crisp Thai**, **preserving authentic English Cisco technical terminology** (e.g., `VLAN`, `Trunking`, `802.1Q`, `Rapid-PVST+`, `OSPFv2`, `Administrative Distance`, `Wildcard Mask`, `EtherChannel (LACP)`, `DHCP Snooping`, `Dynamic ARP Inspection`, `REST API`, `Terraform`, `Ansible`). Never awkwardly mistranslate Cisco CLI commands or protocol names into Thai.
2. **Mock Exam Questions & Options → Authentic Exam-Style English** matching Cisco CCNA 200-301 v1.1 wording and scenarios.
3. **Exam Bilingual Support → Every single question MUST include:**
   - `questionTh`: Accurate Thai translation of the question stem.
   - `explanationTh`: Detailed Thai explanation covering BOTH why the correct answer(s) are right AND why each distractor option is incorrect.
   - `explanationEn`: Concise English technical rationale.
   - `examTipTh`: Short practical exam trap or memory trick in Thai.
4. **Cisco CCNA 200-301 v1.1 Official Domain Weights (MUST match exactly):**
   - Domain 1 (`network-fundamentals`): **20%**
   - Domain 2 (`network-access`): **20%**
   - Domain 3 (`ip-connectivity`): **25%**
   - Domain 4 (`ip-services`): **10%**
   - Domain 5 (`security-fundamentals`): **15%**
   - Domain 6 (`automation-programmability`): **10%**
5. **Technical Accuracy Guardrails:**
   - Verify all IPv4/IPv6 subnetting math, CIDR prefixes, broadcast addresses, usable host ranges, wildcard masks, and routing Longest Prefix Match / Administrative Distance values (`Connected=0`, `Static=1`, `eBGP=20`, `Internal EIGRP=90`, `OSPF=110`, `IS-IS=115`, `RIP=120`, `iBGP=200`).
   - Verify Cisco IOS CLI syntax (`switchport mode trunk`, `switchport trunk allowed vlan`, `ip route <net> <mask> <next-hop|exit-int>`, `router ospf <pid>`, `network <ip> <wildcard> area <id>`, `copy running-config startup-config`).
   - Never use copyright-infringing braindumps. Author 100% original scenario-based questions aligned with Cisco's public CCNA 200-301 v1.1 exam blueprint.

---

## 3. GitHub Pages & Static Asset Rules (CRITICAL)

1. **Routing:** Always use `HashRouter` from `react-router-dom` so deep links and page reloads NEVER return 404 on GitHub Pages.
2. **Base Path Safety:**
   - NEVER hardcode root-relative asset paths like `/images/foo.png` in JSX or data files.
   - ALWAYS resolve static assets via `assetUrl('images/foo.png')` from `src/lib/assets.ts`, which wraps `import.meta.env.BASE_URL`.
3. **Zero Broken External Hotlinks:**
   - NEVER hotlink third-party image URLs (`https://...`) inside the application.
   - Prefer (a) **Interactive inline SVG React components** under `src/components/diagrams/` for crisp network topologies, and (b) **Locally generated images** created via the `image-generator` subagent saved under `public/images/`.
   - If any open-license external image (CC0 / CC-BY / Public Domain) is ever downloaded, it MUST be stored locally under `public/images/external/` and documented with source + license in `CREDITS.md`.

---

## 4. Visual Design & Accessibility Standards

- **Aesthetic:** "Enterprise NOC Precision meets Modern EdTech" — clean, structured, calm authority (not generic neon slop).
- **Color Palette:**
  - Dual theme (**Dark default** + **Light mode toggle** persisted in `localStorage`).
  - Cisco-inspired technical accents: Cyan/Teal (`#06b6d4` / `#0ea5e9`), Emerald (`#10b981`) for pass/up states, Amber (`#f59e0b`) for warnings/exam traps, Rose (`#f43f5e`) for errors/down states, on crisp slate neutrals (`#0b1120` dark canvas, `#f8fafc` light canvas).
- **Typography:**
  - Load `IBM Plex Sans Thai`, `Inter`, and `JetBrains Mono` in `index.html`.
  - Use comfortable Thai line-height (`leading-relaxed` / `1.7`) to prevent tone-mark clipping.
  - Use `JetBrains Mono` for all IP addresses, subnet masks, routing tables, JSON payloads, and Cisco IOS CLI terminals.
- **Responsiveness:** Must render cleanly at both Desktop (`1440px`), Tablet (`768px`), and Mobile (`390px`) with zero horizontal overflow.

---

## 5. Code Quality, Type Contracts & Verification Gates

- **Strict TypeScript:** Zero `any`, zero `@ts-ignore`, zero unused imports/variables.
- **Type Contract Immutability (Phase 2+):** During parallel `/swarm` development, `src/types/*` is the single source of truth. Do NOT modify shared interfaces without Coordinator approval.
- **Mandatory Verification Commands Before Completion:**
  1. `npx tsc --noEmit` — 0 errors
  2. `npm run test` — 100% tests passing
  3. `npm run build` — clean production bundle with zero warnings/errors
- **Disclaimer:** Always include a clear educational disclaimer in the app footer and `README.md` stating this is an independent open-source study platform and is not affiliated with or endorsed by Cisco Systems, Inc.
