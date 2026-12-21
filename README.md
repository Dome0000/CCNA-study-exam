# CCNA 200-301 v1.1 Mastery Hub

[![Deploy to GitHub Pages](https://github.com/Dome0000/CCNA-study-exam/actions/workflows/deploy.yml/badge.svg)](https://github.com/Dome0000/CCNA-study-exam/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-0ea5e9?logo=githubpages&logoColor=white)](https://Dome0000.github.io/CCNA-study-exam/)
[![CCNA Blueprint](https://img.shields.io/badge/CCNA-200--301_v1.1-06b6d4)](https://Dome0000.github.io/CCNA-study-exam/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white)](#architecture--tech-stack)
[![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=0b1120)](#architecture--tech-stack)
[![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](#architecture--tech-stack)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white)](#architecture--tech-stack)

An interactive, bilingual (**Thai / English**) **Cisco CCNA 200-301 v1.1 Study Hub, Cisco IOS CLI Lab Simulator, IPv4/VLSM Subnetting Trainer, and 100-Question Mock Exam** built as a 100% static client-side application and deployed to **GitHub Pages**.

แพลตฟอร์มติวสอบ **Cisco CCNA 200-301 v1.1** แบบอินเทอร์แอคทีฟสำหรับผู้เรียนสาย IT และ Network ชาวไทย สรุปเนื้อหาเป็นภาษาไทยกระชับเข้าใจง่ายโดยคงคำศัพท์เทคนิค Cisco ภาษาอังกฤษไว้ครบถ้วน พร้อมระบบจำลอง **Cisco IOS CLI Lab**, **Subnetting Trainer**, **Flashcards** และ **Mock Exam 100 ข้อ** แบบสองภาษา

**Live Demo:** [https://Dome0000.github.io/CCNA-study-exam/](https://Dome0000.github.io/CCNA-study-exam/)

![CCNA 200-301 v1.1 Mastery Hub — Readiness Dashboard](docs/screenshots/01-dashboard.png)

---

## Key Features Overview

### 1. Six Weighted CCNA 200-301 v1.1 Study Domains & Flashcards

Aligned exactly with the official Cisco CCNA 200-301 v1.1 exam blueprint (**100% total weight**), with structured Thai explanations, authentic Cisco terminology, exam traps, and **48 bilingual flashcards** for active recall.

| Domain | Slug | หัวข้อภาษาไทย | Weight | Interactive Diagram |
| --- | --- | --- | :---: | --- |
| **1. Network Fundamentals** | `network-fundamentals` | พื้นฐานระบบเครือข่าย | **20%** | OSI & TCP/IP Encapsulation |
| **2. Network Access** | `network-access` | การเข้าถึงเครือข่าย Layer 2 & Wireless | **20%** | VLAN / 802.1Q Trunking & Rapid-PVST+ STP |
| **3. IP Connectivity** | `ip-connectivity` | การเชื่อมต่อและเส้นทาง IP Routing | **25%** | OSPFv2 7-State Neighbor Adjacency |
| **4. IP Services** | `ip-services` | บริการเครือข่าย IP Services | **10%** | NAT / PAT Overload Packet Flow |
| **5. Security Fundamentals** | `security-fundamentals` | พื้นฐานความมั่นคงปลอดภัยเครือข่าย | **15%** | Extended ACL Placement & Evaluation |
| **6. Automation & Programmability** | `automation-programmability` | ระบบอัตโนมัติและ SDN Programmability | **10%** | SDN Controller & REST API Flow |

### 2. Interactive Cisco IOS CLI Lab Simulator (6 Hands-On Labs)

Practice real Cisco IOS command workflows right in the browser with stateful CLI simulation, tab/shortcut awareness, dynamic topology SVG highlighting, and automated task grading:

| # | Lab Title | Domain | Difficulty | Est. Time |
| --- | --- | :---: | :---: | :---: |
| 1 | **VLAN Segmentation, Access Ports & 802.1Q Trunking** | Domain 2 | Foundation | 10 min |
| 2 | **IPv4 Interface Addressing, Static & Default Routing** | Domain 3 | Foundation | 12 min |
| 3 | **Single-Area OSPFv2 Routing & Passive Interface** | Domain 3 | Exam-Ready | 15 min |
| 4 | **Extended ACL Traffic Filtering (HTTP/SSH)** | Domain 5 | Exam-Ready | 15 min |
| 5 | **PAT (NAT Overload) for Enterprise Internet Access** | Domain 4 | Exam-Ready | 12 min |
| 6 | **Switch Port Security & SSH Management Hardening** | Domain 5 | Hard | 15 min |

### 3. Infinite IPv4 / VLSM Subnetting Trainer

Generate unlimited randomized subnetting drills covering CIDR prefixes, network/broadcast addresses, usable host ranges, subnet masks, and wildcard masks with instant step-by-step verification — ช่วยฝึกคำนวณ IPv4 และ Wildcard Mask ให้แม่นยำและเร็วขึ้นสำหรับวันสอบจริง

### 4. Authentic 100-Question Bilingual Mock Exam

Full-length original exam bank mapped strictly to the official domain weights (`D1: 20`, `D2: 20`, `D3: 25`, `D4: 10`, `D5: 15`, `D6: 10`):

- **Question Formats:** `52` Single-Choice, `18` Multiple-Choice, `13` Drag-and-Drop, and `17` CLI Simlets.
- **Exam Modes:**
  - **Tutor Mode:** Instant feedback with bilingual explanations after answering.
  - **Pearson VUE Strict Mode:** Timed, forward-only simulation with full domain breakdown at the end.
- **Bilingual Support on Every Question:** Authentic English stem and options paired with on-demand Thai translation (`questionTh`), detailed Thai rationale covering correct and distractor options (`explanationTh`), English rationale (`explanationEn`), and practical exam tips (`examTipTh`).

### 5. Interactive SVG Topologies & Custom Local Visuals

- **7 Interactive Inline SVG Diagrams** (`src/components/diagrams/`): OSI Encapsulation, VLAN & 802.1Q Trunking, Rapid-PVST+ STP Election, OSPFv2 Neighbor States, NAT/PAT Packet Flow, ACL Direction & Evaluation, and SDN/REST API Flow — keyboard-accessible and responsive in both Dark and Light themes.
- **6 Custom Enterprise NOC Illustrations** (`public/images/`): Bundled locally and resolved via `assetUrl()` (`import.meta.env.BASE_URL`) so there are **zero external hotlinks and zero broken images** on GitHub Pages subpaths.

### 6. Offline-Friendly Local Persistence & Enterprise NOC UI

- **No Backend Required:** Progress, quiz history, lab completions, flashcard mastery, and theme preference persist in `localStorage` (`ccna-mastery-progress-v1`).
- **JSON Backup & Restore:** Export and import your study progress with strict schema validation.
- **Dual Theme:** Enterprise NOC Dark mode (default) and Light mode toggle with zero-FOUC initialization, styled with `IBM Plex Sans Thai`, `Inter`, and `JetBrains Mono`.

---

## Screenshots Gallery

| Readiness Dashboard (`1440×900`) | Study Hub & Interactive OSI Diagram |
| :---: | :---: |
| ![Readiness Dashboard](docs/screenshots/01-dashboard.png) | ![Study Hub & Interactive Diagram](docs/screenshots/02-study-hub.png) |

| Cisco IOS CLI Lab Simulator | Mock Exam Engine (Bilingual Support) |
| :---: | :---: |
| ![Cisco IOS CLI Lab Simulator](docs/screenshots/03-cli-lab-simulator.png) | ![Mock Exam Engine](docs/screenshots/04-mock-exam.png) |

| Responsive Mobile View (`390×844`) |
| :---: |
| ![Mobile Responsive View](docs/screenshots/05-mobile-view.png) |

---

## Architecture & Tech Stack

```text
CCNA-study-exam/
├── .github/workflows/deploy.yml   # Automated test, subpath build & GitHub Pages deploy
├── docs/screenshots/              # README preview screenshots (Desktop & Mobile)
├── public/images/                 # 6 local Enterprise NOC illustrations (no hotlinks)
├── src/
│   ├── components/
│   │   ├── diagrams/              # 7 interactive inline SVG network diagrams
│   │   ├── features/              # IOS terminal, topology SVG, drag-drop, exam report, backup modal
│   │   ├── layout/                # AppShell, Sidebar, TopBar, Footer
│   │   └── ui/                    # Reusable design system primitives
│   ├── context/                   # ProgressContext & ThemeContext
│   ├── data/
│   │   ├── domains/               # 6 weighted CCNA 200-301 v1.1 study modules
│   │   ├── exams/                 # 100 original bilingual mock exam questions
│   │   ├── labs/                  # 6 Cisco IOS CLI lab definitions
│   │   └── flashcards.ts          # 48 bilingual active-recall flashcards
│   ├── lib/                       # iosSimulator, subnetEngine, examScoring, storage, assets
│   ├── pages/                     # Dashboard, StudyHub, DomainDetail, LabArena, Subnet, Exam, Flashcards
│   └── types/                     # Strict TypeScript domain contracts
├── AGENTS.md                      # Engineering, accuracy & pedagogy rules
├── CREDITS.md                     # Asset credits & educational disclaimer
└── vite.config.ts                 # Dynamic GITHUB_PAGES_BASE & chunk splitting
```

| Layer | Technology |
| --- | --- |
| **Framework** | React 19 + React Router 7 (`HashRouter` for reload-safe GitHub Pages routing) |
| **Language** | TypeScript (strict mode) |
| **Build Tool** | Vite 8 with dynamic `GITHUB_PAGES_BASE` subpath support & manual chunk splitting |
| **Styling** | Tailwind CSS v4 + Enterprise NOC Dual Theme (Dark default / Light toggle) |
| **Icons & Fonts** | Lucide React, `IBM Plex Sans Thai`, `Inter`, `JetBrains Mono` |
| **Testing** | Vitest 5 + Testing Library + jsdom |
| **CI/CD** | GitHub Actions (`actions/deploy-pages@v4`) on Node.js 24 LTS |

---

## Getting Started (Local Development)

### Prerequisites

- **Node.js `>= 22.12.0`** (Node.js **24 LTS** recommended to match CI and satisfy `vitest@5` / `jsdom@31`)
- **npm**

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/Dome0000/CCNA-study-exam.git
cd CCNA-study-exam

# 2. Install dependencies
npm install

# 3. Start local dev server
npm run dev

# 4. Run typecheck, tests, and production build
npm run typecheck
npm run test
npm run build
```

### Testing the GitHub Pages Subpath Locally

```bash
# Bash / Linux / macOS
GITHUB_PAGES_BASE=/CCNA-study-exam/ npm run build
npm run preview -- --port 4174

# PowerShell (Windows)
$env:GITHUB_PAGES_BASE='/CCNA-study-exam/'; npm run build
npm run preview -- --port 4174
```

Then open `http://localhost:4174/CCNA-study-exam/` in your browser.

---

## Deploying to GitHub Pages

1. **Push to `main`:** Push this repository to `https://github.com/Dome0000/CCNA-study-exam.git` on the `main` branch.
2. **Enable GitHub Actions as Pages Source:** In your GitHub repository, navigate to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. **Wait for the Workflow:** The workflow at `.github/workflows/deploy.yml` runs `npm ci`, `npm run typecheck`, `npm run test`, builds with `GITHUB_PAGES_BASE=/CCNA-study-exam/`, and deploys to:
   **`https://Dome0000.github.io/CCNA-study-exam/`**

---

## Credits & Disclaimer

See [`CREDITS.md`](CREDITS.md) for the complete list of local visual assets, interactive SVG diagrams, iconography, and typography credits.

> **Educational Disclaimer:** CCNA 200-301 v1.1 Mastery Hub is an **independent, open-source educational study platform**. It is **not affiliated with, sponsored by, authorized by, or endorsed by Cisco Systems, Inc.** Cisco®, CCNA®, Cisco IOS®, and Catalyst® are registered trademarks of Cisco Systems, Inc. All study content, CLI labs, diagrams, and 100 mock exam questions are **100% original** and authored strictly from publicly available exam blueprints — no copyrighted braindumps or NDA exam items are used.
