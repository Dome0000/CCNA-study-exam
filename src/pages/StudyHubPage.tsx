import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ProgressBar,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { STUDY_DOMAINS } from '../data/domains';
import { assetUrl } from '../lib/assets';

export function StudyHubPage() {
  const { progress } = useProgress();
  const [searchQuery, setSearchQuery] = useState('');

  const completedSet = useMemo(
    () => new Set(progress.completedSections),
    [progress.completedSections],
  );

  const totalSections = useMemo(
    () => STUDY_DOMAINS.reduce((sum, domain) => sum + domain.sections.length, 0),
    [],
  );

  const completedCount = useMemo(
    () =>
      STUDY_DOMAINS.reduce(
        (sum, domain) =>
          sum +
          domain.sections.filter((sec) => completedSet.has(sec.id)).length,
        0,
      ),
    [completedSet],
  );

  const overallPercent =
    totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDomains = useMemo(() => {
    if (!normalizedQuery) {
      return STUDY_DOMAINS.map((domain) => ({
        domain,
        matchedTopics: [] as string[],
      }));
    }

    return STUDY_DOMAINS.map((domain) => {
      const matchedTopics: string[] = [];

      for (const sec of domain.sections) {
        const hay = `${sec.titleEn} ${sec.titleTh} ${sec.summaryTh}`.toLowerCase();
        if (hay.includes(normalizedQuery)) {
          matchedTopics.push(sec.titleEn);
        }
      }

      for (const cmd of domain.cheatSheet) {
        const hay = `${cmd.command} ${cmd.descriptionTh}`.toLowerCase();
        if (hay.includes(normalizedQuery) && matchedTopics.length < 4) {
          matchedTopics.push(cmd.command);
        }
      }

      const domainMatch =
        domain.titleEn.toLowerCase().includes(normalizedQuery) ||
        domain.titleTh.toLowerCase().includes(normalizedQuery) ||
        domain.descriptionTh.toLowerCase().includes(normalizedQuery) ||
        `domain ${domain.id}`.includes(normalizedQuery);

      if (domainMatch || matchedTopics.length > 0) {
        return { domain, matchedTopics: matchedTopics.slice(0, 3) };
      }

      return null;
    }).filter(
      (entry): entry is { domain: (typeof STUDY_DOMAINS)[number]; matchedTopics: string[] } =>
        entry !== null,
    );
  }, [normalizedQuery]);

  return (
    <div className="space-y-6">
      {/* Header & Overall Curriculum Progress */}
      <Card padding="lg" className="noc-grid-bg">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">CCNA 200-301 v1.1 Study Hub</Badge>
              <Badge variant="slate">6 Official Domains • 100% Blueprint</Badge>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              คลังบทเรียน CCNA 200-301 v1.1 ครบทั้ง 6 หมวด
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              เนื้อหาสรุปภาษาไทยกระชับเข้าใจง่าย คงคำศัพท์เทคนิค Cisco ภาษาอังกฤษตามข้อสอบจริง
              พร้อมแผนภาพเครือข่าย SVG แบบโต้ตอบ ตารางเปรียบเทียบ กับดักข้อสอบ Cisco IOS Cheat Sheet และ Mini-Quiz ท้ายหมวด
            </p>
          </div>

          <div className="w-full max-w-sm space-y-2 rounded-xl border border-slate-200/80 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/75">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                ความคืบหน้าหลักสูตรทั้งหมด
              </span>
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                {completedCount} / {totalSections} หัวข้อ ({overallPercent}%)
              </span>
            </div>
            <ProgressBar
              value={overallPercent}
              tone={overallPercent === 100 ? 'emerald' : 'cyan'}
            />
          </div>
        </div>

        {/* Topic Search Input */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="ค้นหาหัวข้อหรือคำสั่ง เช่น OSPF, VLAN, 802.1Q, NAT, ACL, REST API, HSRP..."
              aria-label="ค้นหาหัวข้อในคลังบทเรียน"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950/90 dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            แสดง {filteredDomains.length} จาก {STUDY_DOMAINS.length} หมวด
          </span>
        </div>
      </Card>

      {/* 6-Domain Visual Card Grid */}
      {filteredDomains.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            ไม่พบบทเรียนที่ตรงกับคำค้นหา &ldquo;{searchQuery}&rdquo;
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setSearchQuery('')}
          >
            แสดงทั้งหมด 6 หมวด
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDomains.map(({ domain, matchedTopics }) => {
            const secTotal = domain.sections.length;
            const secDone = domain.sections.filter((sec) =>
              completedSet.has(sec.id),
            ).length;
            const pct = secTotal > 0 ? Math.round((secDone / secTotal) * 100) : 0;
            const isComplete = secTotal > 0 && secDone === secTotal;

            return (
              <Link
                key={domain.id}
                to={`/study/${domain.slug}`}
                className="group block"
              >
                <Card
                  interactive
                  padding="none"
                  className="flex h-full flex-col overflow-hidden"
                >
                  {/* Hero Thumbnail */}
                  <div className="relative h-40 w-full overflow-hidden border-b border-slate-200/80 bg-slate-900 dark:border-slate-800">
                    <img
                      src={assetUrl(domain.heroImage)}
                      alt={`${domain.titleEn} illustration`}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                    <div className="absolute left-3.5 right-3.5 top-3 flex items-center justify-between gap-2">
                      <Badge
                        variant="cyan"
                        className="border-cyan-400/40 bg-slate-950/80 font-mono text-cyan-300 backdrop-blur-xs"
                      >
                        Domain {domain.id}
                      </Badge>
                      <Badge
                        variant={domain.weightPercent >= 20 ? 'emerald' : 'amber'}
                        className="bg-slate-950/80 font-mono backdrop-blur-xs"
                      >
                        Weight {domain.weightPercent}%
                      </Badge>
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5">
                      <h3 className="text-lg font-bold leading-snug text-white">
                        {domain.titleEn}
                      </h3>
                      <p className="text-xs font-medium text-cyan-200">
                        {domain.titleTh}
                      </p>
                    </div>
                  </div>

                  {/* Card Body */}
                  <CardContent className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-3">
                      <p className="line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {domain.descriptionTh}
                      </p>

                      {matchedTopics.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {matchedTopics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-700 dark:text-cyan-300"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-cyan-500" />~
                          {domain.estimatedMinutes} นาที
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5 text-cyan-500" />
                          {secTotal} หัวข้อ
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5 text-cyan-500" />
                          {domain.diagramIds.length} SVG Diagram
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-200/80 pt-4 dark:border-slate-800/80">
                      <ProgressBar
                        value={pct}
                        size="sm"
                        tone={isComplete ? 'emerald' : 'cyan'}
                        label={
                          isComplete
                            ? 'เรียนจบครบทุกหัวข้อแล้ว'
                            : `เรียนจบ ${secDone} / ${secTotal} หัวข้อ`
                        }
                        showValue
                      />

                      <div className="flex items-center justify-between text-xs font-semibold text-cyan-600 group-hover:text-cyan-500 dark:text-cyan-400">
                        <span className="inline-flex items-center gap-1">
                          {isComplete ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              ทบทวนบทเรียน
                            </>
                          ) : (
                            'เข้าสู่บทเรียน'
                          )}
                        </span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
