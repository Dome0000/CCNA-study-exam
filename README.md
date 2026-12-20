# CCNA 200-301 v1.1 Mastery Hub

Interactive bilingual (Thai / English) **CCNA 200-301 v1.1 Study Hub, Cisco IOS CLI Lab Simulator, Subnetting Trainer, and Mock Exam** static web application designed for deployment on **GitHub Pages** (`CCNA-study-exam`).

## Architecture Overview

- **100% Static Client-Side App:** Built with React, TypeScript (strict mode), Vite, and Tailwind CSS v4.
- **GitHub Pages Ready:** Uses `HashRouter` for reload-safe routing, dynamic `GITHUB_PAGES_BASE` build support, and `assetUrl()` for base-path-safe static assets.
- **Local-First Persistence:** Versioned `localStorage` state (`ccna-mastery-progress-v1`) with JSON Export/Import backup and strict schema validation.
- **Dual Theme (Enterprise NOC):** Dark mode default with Light mode toggle and zero-FOUC pre-paint theme initialization.

## Official CCNA 200-301 v1.1 Exam Weights

| Domain | Slug | Weight |
| --- | --- | --- |
| 1. Network Fundamentals | `network-fundamentals` | 20% |
| 2. Network Access | `network-access` | 20% |
| 3. IP Connectivity | `ip-connectivity` | 25% |
| 4. IP Services | `ip-services` | 10% |
| 5. Security Fundamentals | `security-fundamentals` | 15% |
| 6. Automation and Programmability | `automation-programmability` | 10% |

## Local Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run test
npm run build
```

### GitHub Pages Subpath Build

```bash
# Bash / Linux / macOS
GITHUB_PAGES_BASE=/CCNA-study-exam/ npm run build

# PowerShell
$env:GITHUB_PAGES_BASE='/CCNA-study-exam/'; npm run build
```

## Educational Disclaimer

> This project is an **independent open-source educational study platform** created to help learners prepare for networking concepts covered in the CCNA 200-301 v1.1 blueprint. It is **not affiliated with, sponsored by, or endorsed by Cisco Systems, Inc.** Cisco and CCNA are registered trademarks of Cisco Systems, Inc. All study notes, CLI labs, and practice questions are 100% original educational content.
