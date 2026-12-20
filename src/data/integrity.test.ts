import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { DiagramId, DomainId, DomainSlug, FlashcardCategory } from '../types';
import { STUDY_DOMAINS } from './domains';
import { EXAM_QUESTIONS } from './exams';
import { FLASHCARDS } from './flashcards';
import { CCNA_LABS } from './labs';
import {
  createLabSession,
  evaluateLabTasks,
  runCommandSequence,
} from '../lib/iosSimulator';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const SRC_DIR = path.join(REPO_ROOT, 'src');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');

const PNG_MAGIC_BYTES = [0x89, 0x50, 0x4e, 0x47] as const;

const EXPECTED_DOMAINS: ReadonlyArray<{
  id: DomainId;
  slug: DomainSlug;
  weightPercent: number;
  questionCount: number;
}> = [
  { id: 1, slug: 'network-fundamentals', weightPercent: 20, questionCount: 20 },
  { id: 2, slug: 'network-access', weightPercent: 20, questionCount: 20 },
  { id: 3, slug: 'ip-connectivity', weightPercent: 25, questionCount: 25 },
  { id: 4, slug: 'ip-services', weightPercent: 10, questionCount: 10 },
  { id: 5, slug: 'security-fundamentals', weightPercent: 15, questionCount: 15 },
  { id: 6, slug: 'automation-programmability', weightPercent: 10, questionCount: 10 },
];

const ALL_DIAGRAM_IDS: ReadonlySet<DiagramId> = new Set<DiagramId>([
  'osi-encapsulation',
  'vlan-trunk',
  'stp-election',
  'ospf-neighbor',
  'nat-packet-flow',
  'acl-direction',
  'sdn-rest-api-flow',
]);

const ALL_FLASHCARD_CATEGORIES: ReadonlyArray<FlashcardCategory> = [
  'ports',
  'admin-distance',
  'syslog',
  'ipv6',
  'cli',
  'wireless',
  'automation',
  'security',
];

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }

  return results;
}

function stripBlockAndFullLineComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function assertValidPngAsset(relativeAssetPath: string): void {
  expect(
    relativeAssetPath.startsWith('/'),
    `Asset path "${relativeAssetPath}" must be relative (no leading slash)`,
  ).toBe(false);

  const diskPath = path.join(PUBLIC_DIR, relativeAssetPath);
  expect(
    fs.existsSync(diskPath),
    `Referenced asset does not exist on disk: ${diskPath}`,
  ).toBe(true);

  const stat = fs.statSync(diskPath);
  expect(stat.isFile(), `Expected file at ${diskPath}`).toBe(true);
  expect(stat.size, `Asset file is empty: ${diskPath}`).toBeGreaterThan(0);

  const header = Buffer.alloc(4);
  const fd = fs.openSync(diskPath, 'r');
  try {
    const bytesRead = fs.readSync(fd, header, 0, 4, 0);
    expect(bytesRead, `Failed to read PNG header for ${diskPath}`).toBe(4);
  } finally {
    fs.closeSync(fd);
  }

  expect(
    [header[0], header[1], header[2], header[3]],
    `Asset "${relativeAssetPath}" does not have valid PNG magic bytes`,
  ).toEqual([...PNG_MAGIC_BYTES]);
}

describe('CCNA 200-301 v1.1 Data & Asset Integrity Suite', () => {
  describe('STUDY_DOMAINS integrity', () => {
    it('contains exactly 6 domains matching official IDs, slugs, and weights summing to 100', () => {
      expect(STUDY_DOMAINS).toHaveLength(6);

      const totalWeight = STUDY_DOMAINS.reduce(
        (sum, domain) => sum + domain.weightPercent,
        0,
      );
      expect(totalWeight).toBe(100);

      for (let i = 0; i < EXPECTED_DOMAINS.length; i += 1) {
        const expected = EXPECTED_DOMAINS[i];
        const actual = STUDY_DOMAINS[i];

        expect(actual.id).toBe(expected.id);
        expect(actual.slug).toBe(expected.slug);
        expect(actual.weightPercent).toBe(expected.weightPercent);
        expect(actual.titleEn.trim().length).toBeGreaterThan(0);
        expect(actual.titleTh.trim().length).toBeGreaterThan(0);
        expect(actual.descriptionTh.trim().length).toBeGreaterThan(0);
        expect(actual.heroImage.trim().length).toBeGreaterThan(0);
        expect(actual.estimatedMinutes).toBeGreaterThan(0);

        for (const diagramId of actual.diagramIds) {
          expect(ALL_DIAGRAM_IDS.has(diagramId)).toBe(true);
        }
      }
    });

    it('enforces section counts, globally unique section IDs, comparison tables, exam traps, cheat sheets, and mini quizzes', () => {
      const seenSectionIds = new Set<string>();
      const seenMiniQuizIds = new Set<string>();

      for (const domain of STUDY_DOMAINS) {
        expect(
          domain.sections.length,
          `Domain ${domain.id} must have 4–5 sections`,
        ).toBeGreaterThanOrEqual(4);
        expect(
          domain.sections.length,
          `Domain ${domain.id} must have 4–5 sections`,
        ).toBeLessThanOrEqual(5);

        let comparisonTableCount = 0;
        let examTrapCount = 0;

        for (const section of domain.sections) {
          expect(section.id.trim().length).toBeGreaterThan(0);
          expect(
            seenSectionIds.has(section.id),
            `Duplicate section ID "${section.id}"`,
          ).toBe(false);
          seenSectionIds.add(section.id);

          expect(section.titleTh.trim().length).toBeGreaterThan(0);
          expect(section.titleEn.trim().length).toBeGreaterThan(0);
          expect(section.summaryTh.trim().length).toBeGreaterThan(0);
          expect(section.keyPointsTh.length).toBeGreaterThan(0);
          for (const kp of section.keyPointsTh) {
            expect(kp.trim().length).toBeGreaterThan(0);
          }

          if (section.comparisonTable) {
            comparisonTableCount += 1;
            expect(section.comparisonTable.titleTh.trim().length).toBeGreaterThan(0);
            expect(section.comparisonTable.headers.length).toBeGreaterThanOrEqual(2);
            expect(section.comparisonTable.rows.length).toBeGreaterThan(0);
            for (const row of section.comparisonTable.rows) {
              expect(row.length).toBe(section.comparisonTable.headers.length);
            }
          }

          if (section.examTraps) {
            examTrapCount += section.examTraps.length;
            for (const trap of section.examTraps) {
              expect(trap.titleTh.trim().length).toBeGreaterThan(0);
              expect(trap.misconceptionTh.trim().length).toBeGreaterThan(0);
              expect(trap.realityTh.trim().length).toBeGreaterThan(0);
            }
          }
        }

        expect(
          comparisonTableCount,
          `Domain ${domain.id} must include at least 1 comparisonTable`,
        ).toBeGreaterThanOrEqual(1);
        expect(
          examTrapCount,
          `Domain ${domain.id} must include at least 2 examTraps`,
        ).toBeGreaterThanOrEqual(2);

        expect(
          domain.cheatSheet.length,
          `Domain ${domain.id} must have 6–10 cheatSheet entries`,
        ).toBeGreaterThanOrEqual(6);
        expect(
          domain.cheatSheet.length,
          `Domain ${domain.id} must have 6–10 cheatSheet entries`,
        ).toBeLessThanOrEqual(10);

        for (const cmd of domain.cheatSheet) {
          expect(cmd.command.trim().length).toBeGreaterThan(0);
          expect(cmd.mode.trim().length).toBeGreaterThan(0);
          expect(cmd.descriptionTh.trim().length).toBeGreaterThan(0);
        }

        expect(
          domain.miniQuiz,
          `Domain ${domain.id} must have exactly 5 miniQuiz questions`,
        ).toHaveLength(5);

        for (const quiz of domain.miniQuiz) {
          expect(quiz.id.trim().length).toBeGreaterThan(0);
          expect(
            seenMiniQuizIds.has(quiz.id),
            `Duplicate miniQuiz ID "${quiz.id}"`,
          ).toBe(false);
          seenMiniQuizIds.add(quiz.id);

          expect(quiz.questionEn.trim().length).toBeGreaterThan(0);
          expect(quiz.questionTh.trim().length).toBeGreaterThan(0);
          expect(quiz.explanationTh.trim().length).toBeGreaterThan(0);
          expect(quiz.options).toHaveLength(4);
          for (const opt of quiz.options) {
            expect(opt.trim().length).toBeGreaterThan(0);
          }
          expect(Number.isInteger(quiz.correctIndex)).toBe(true);
          expect(quiz.correctIndex).toBeGreaterThanOrEqual(0);
          expect(quiz.correctIndex).toBeLessThan(quiz.options.length);
        }
      }
    });
  });

  describe('FLASHCARDS integrity', () => {
    it('contains exactly 48 unique flashcards covering all 8 categories with non-empty bilingual content', () => {
      expect(FLASHCARDS).toHaveLength(48);

      const seenIds = new Set<string>();
      const representedCategories = new Set<FlashcardCategory>();

      for (const card of FLASHCARDS) {
        expect(card.id.trim().length).toBeGreaterThan(0);
        expect(seenIds.has(card.id), `Duplicate flashcard ID "${card.id}"`).toBe(false);
        seenIds.add(card.id);

        representedCategories.add(card.category);
        expect(card.domainId).toBeGreaterThanOrEqual(1);
        expect(card.domainId).toBeLessThanOrEqual(6);
        expect(card.frontEn.trim().length).toBeGreaterThan(0);
        expect(card.backTh.trim().length).toBeGreaterThan(0);
      }

      for (const category of ALL_FLASHCARD_CATEGORIES) {
        expect(
          representedCategories.has(category),
          `Missing FlashcardCategory "${category}"`,
        ).toBe(true);
      }
      expect(representedCategories.size).toBe(ALL_FLASHCARD_CATEGORIES.length);
    });
  });

  describe('EXAM_QUESTIONS integrity', () => {
    it('contains exactly 100 unique questions matching exact blueprint domain counts and ID scheme', () => {
      expect(EXAM_QUESTIONS).toHaveLength(100);

      const seenIds = new Set<string>();
      const countsByDomain: Record<DomainId, number> = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
        6: 0,
      };

      for (const q of EXAM_QUESTIONS) {
        expect(seenIds.has(q.id), `Duplicate question ID "${q.id}"`).toBe(false);
        seenIds.add(q.id);
        countsByDomain[q.domainId] += 1;
      }

      for (const expected of EXPECTED_DOMAINS) {
        expect(
          countsByDomain[expected.id],
          `Domain ${expected.id} must have exactly ${expected.questionCount} questions`,
        ).toBe(expected.questionCount);

        for (let num = 1; num <= expected.questionCount; num += 1) {
          const expectedId = `D${expected.id}-${String(num).padStart(3, '0')}`;
          expect(
            seenIds.has(expectedId),
            `Expected question ID "${expectedId}" not found`,
          ).toBe(true);
        }
      }
    });

    it('satisfies question type diversity minimums and strict per-type structural contracts', () => {
      let multipleCount = 0;
      let dragDropCount = 0;
      let simletCount = 0;

      for (const q of EXAM_QUESTIONS) {
        expect(q.questionEn.trim().length, `${q.id} missing questionEn`).toBeGreaterThan(0);
        expect(q.questionTh.trim().length, `${q.id} missing questionTh`).toBeGreaterThan(0);
        expect(q.explanationTh.trim().length, `${q.id} missing explanationTh`).toBeGreaterThan(0);
        expect(q.explanationEn.trim().length, `${q.id} missing explanationEn`).toBeGreaterThan(0);
        expect(q.examTipTh.trim().length, `${q.id} missing examTipTh`).toBeGreaterThan(0);
        expect(q.topicTag.trim().length, `${q.id} missing topicTag`).toBeGreaterThan(0);

        if (q.type === 'multiple') multipleCount += 1;
        if (q.type === 'drag-drop') dragDropCount += 1;
        if (q.type === 'simlet') simletCount += 1;

        if (q.type === 'single' || q.type === 'multiple' || q.type === 'simlet') {
          expect(Array.isArray(q.options), `${q.id} must define options`).toBe(true);
          const options = q.options ?? [];
          expect(
            options.length,
            `${q.id} must have at least 4 options`,
          ).toBeGreaterThanOrEqual(4);
          for (const opt of options) {
            expect(opt.trim().length, `${q.id} has empty option`).toBeGreaterThan(0);
          }

          expect(
            Array.isArray(q.correctIndices),
            `${q.id} must define correctIndices`,
          ).toBe(true);
          const correctIndices = q.correctIndices ?? [];
          expect(
            correctIndices.length,
            `${q.id} must have at least 1 correctIndex`,
          ).toBeGreaterThanOrEqual(1);

          const uniqueIndices = new Set(correctIndices);
          expect(
            uniqueIndices.size,
            `${q.id} has duplicate correctIndices`,
          ).toBe(correctIndices.length);

          for (const idx of correctIndices) {
            expect(Number.isInteger(idx), `${q.id} index ${idx} must be integer`).toBe(true);
            expect(idx, `${q.id} index ${idx} < 0`).toBeGreaterThanOrEqual(0);
            expect(idx, `${q.id} index ${idx} out of bounds`).toBeLessThan(options.length);
          }

          if (q.type === 'single') {
            expect(correctIndices.length, `${q.id} single question must have 1 answer`).toBe(1);
          }

          if (q.type === 'multiple') {
            expect(
              correctIndices.length,
              `${q.id} multiple question must have >= 2 answers`,
            ).toBeGreaterThanOrEqual(2);
            expect(
              q.selectCount,
              `${q.id} selectCount must match correctIndices.length`,
            ).toBe(correctIndices.length);
          }

          if (q.type === 'simlet') {
            expect(q.cliExhibit, `${q.id} simlet must define cliExhibit`).toBeDefined();
            expect(
              q.cliExhibit?.deviceName.trim().length ?? 0,
              `${q.id} cliExhibit.deviceName empty`,
            ).toBeGreaterThan(0);
            expect(
              q.cliExhibit?.command.trim().length ?? 0,
              `${q.id} cliExhibit.command empty`,
            ).toBeGreaterThan(0);
            expect(
              q.cliExhibit?.output.trim().length ?? 0,
              `${q.id} cliExhibit.output empty`,
            ).toBeGreaterThan(0);
          }
        } else if (q.type === 'drag-drop') {
          expect(
            Array.isArray(q.dragDropPairs),
            `${q.id} drag-drop must define dragDropPairs`,
          ).toBe(true);
          const pairs = q.dragDropPairs ?? [];
          expect(
            pairs.length,
            `${q.id} dragDropPairs must have 3–5 pairs`,
          ).toBeGreaterThanOrEqual(3);
          expect(
            pairs.length,
            `${q.id} dragDropPairs must have 3–5 pairs`,
          ).toBeLessThanOrEqual(5);

          const leftValues = new Set<string>();
          const rightValues = new Set<string>();

          for (const pair of pairs) {
            const left = pair.left.trim();
            const right = pair.right.trim();
            expect(left.length, `${q.id} has empty dragDropPairs.left`).toBeGreaterThan(0);
            expect(right.length, `${q.id} has empty dragDropPairs.right`).toBeGreaterThan(0);
            expect(leftValues.has(left), `${q.id} duplicate left "${left}"`).toBe(false);
            expect(rightValues.has(right), `${q.id} duplicate right "${right}"`).toBe(false);
            leftValues.add(left);
            rightValues.add(right);
          }
        }
      }

      expect(multipleCount).toBeGreaterThanOrEqual(15);
      expect(dragDropCount).toBeGreaterThanOrEqual(10);
      expect(simletCount).toBeGreaterThanOrEqual(12);
    });
  });

  describe('CCNA_LABS & iosSimulator integration', () => {
    it('contains exactly 6 labs with unique IDs and numbers 1..6', () => {
      expect(CCNA_LABS).toHaveLength(6);

      const seenIds = new Set<string>();
      const numbers = CCNA_LABS.map((lab) => lab.number);
      expect(numbers).toEqual([1, 2, 3, 4, 5, 6]);

      for (const lab of CCNA_LABS) {
        expect(lab.id.trim().length).toBeGreaterThan(0);
        expect(seenIds.has(lab.id), `Duplicate lab ID "${lab.id}"`).toBe(false);
        seenIds.add(lab.id);

        expect(lab.titleEn.trim().length).toBeGreaterThan(0);
        expect(lab.titleTh.trim().length).toBeGreaterThan(0);
        expect(lab.scenarioTh.trim().length).toBeGreaterThan(0);
        expect(lab.devices.length).toBeGreaterThan(0);
        expect(lab.tasks.length).toBeGreaterThan(0);

        const deviceIds = new Set(lab.devices.map((d) => d.id));
        for (const task of lab.tasks) {
          expect(
            deviceIds.has(task.deviceId),
            `Lab ${lab.id} task ${task.id} references unknown device "${task.deviceId}"`,
          ).toBe(true);
        }
        for (const solDeviceId of Object.keys(lab.referenceSolution)) {
          expect(
            deviceIds.has(solDeviceId),
            `Lab ${lab.id} referenceSolution references unknown device "${solDeviceId}"`,
          ).toBe(true);
        }
      }
    });

    it('fails at least one task initially and passes 100% of tasks after running referenceSolution for all 6 labs', () => {
      for (const lab of CCNA_LABS) {
        const initialStates = createLabSession(lab);
        const initialStatuses = evaluateLabTasks(lab, initialStates);

        expect(initialStatuses).toHaveLength(lab.tasks.length);
        expect(
          initialStatuses.some((status) => !status.passed),
          `Lab ${lab.id} must have at least one failing task on initial session`,
        ).toBe(true);

        const solvedStates = { ...initialStates };
        for (const [deviceId, commands] of Object.entries(lab.referenceSolution)) {
          const deviceState = solvedStates[deviceId];
          expect(
            deviceState,
            `Lab ${lab.id} missing initial state for device "${deviceId}"`,
          ).toBeDefined();
          const { state } = runCommandSequence(deviceState, commands);
          solvedStates[deviceId] = state;
        }

        const solvedStatuses = evaluateLabTasks(lab, solvedStates);
        const failedTasks = solvedStatuses.filter((status) => !status.passed);
        expect(
          failedTasks,
          `Lab ${lab.id} failed tasks after running referenceSolution: ${failedTasks
            .map((t) => `${t.taskId} (${t.detailTh ?? 'failed'})`)
            .join(', ')}`,
        ).toHaveLength(0);
      }
    });
  });

  describe('Physical Asset & Static Security/Path Scan', () => {
    it('verifies CREDITS.md exists at repo root and is non-empty', () => {
      const creditsPath = path.join(REPO_ROOT, 'CREDITS.md');
      expect(fs.existsSync(creditsPath), 'CREDITS.md must exist at repo root').toBe(true);
      const content = fs.readFileSync(creditsPath, 'utf8');
      expect(content.trim().length, 'CREDITS.md must be non-empty').toBeGreaterThan(0);
    });

    it('verifies all domain heroImages, banner, and assetUrl image references exist under public/ as valid non-empty PNGs', () => {
      const referencedImages = new Set<string>(['images/hero-noc-banner.png']);

      for (const domain of STUDY_DOMAINS) {
        referencedImages.add(domain.heroImage);
      }

      const sourceFiles = collectSourceFiles(SRC_DIR);
      const assetUrlRegex = /assetUrl\(\s*['"](images\/[^'"]+)['"]\s*\)/g;

      for (const filePath of sourceFiles) {
        const baseName = path.basename(filePath);
        if (baseName === 'integrity.test.ts' || baseName === 'assets.test.ts') {
          continue;
        }
        const stripped = stripBlockAndFullLineComments(fs.readFileSync(filePath, 'utf8'));
        for (const match of stripped.matchAll(assetUrlRegex)) {
          if (match[1]) {
            referencedImages.add(match[1]);
          }
        }
      }

      expect(referencedImages.size).toBeGreaterThanOrEqual(6);
      for (const imagePath of referencedImages) {
        assertValidPngAsset(imagePath);
      }
    });

    it('ensures zero hardcoded root-relative /images/ literals and zero external http(s):// image hotlinks across src/', () => {
      const sourceFiles = collectSourceFiles(SRC_DIR);
      const rootRelativeImageViolations: string[] = [];
      const externalHotlinkViolations: string[] = [];

      const hardcodedRootImagesRegex = /(['"`])\/images\//g;
      const externalImageUrlRegex =
        /https?:\/\/[^\s'"`<>]+\.(?:png|jpe?g|gif|webp|svg|avif|bmp|ico)(?:[?#][^\s'"`<>]*)?/gi;
      const externalImgTagRegex = /<img\b[^>]*\bsrc\s*=\s*['"{]\s*['"`]?https?:\/\//gi;

      for (const filePath of sourceFiles) {
        const baseName = path.basename(filePath);
        if (baseName === 'integrity.test.ts' || baseName === 'assets.test.ts') {
          continue;
        }

        const relPath = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
        const raw = fs.readFileSync(filePath, 'utf8');
        const stripped = stripBlockAndFullLineComments(raw);

        for (const match of stripped.matchAll(hardcodedRootImagesRegex)) {
          rootRelativeImageViolations.push(`${relPath}: ${match[0]}`);
        }

        for (const match of stripped.matchAll(externalImageUrlRegex)) {
          externalHotlinkViolations.push(`${relPath}: ${match[0]}`);
        }

        for (const match of stripped.matchAll(externalImgTagRegex)) {
          externalHotlinkViolations.push(`${relPath}: ${match[0]}`);
        }
      }

      expect(
        rootRelativeImageViolations,
        `Found hardcoded /images/ paths: ${rootRelativeImageViolations.join('; ')}`,
      ).toEqual([]);
      expect(
        externalHotlinkViolations,
        `Found external image hotlinks: ${externalHotlinkViolations.join('; ')}`,
      ).toEqual([]);
    });
  });
});
