import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Layers } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui';
import { STUDY_DOMAINS } from '../data/domains';

export function StudyHubPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <Badge variant="cyan">CCNA 200-301 v1.1 Curriculum</Badge>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          คลังบทเรียน 6 หมวด (Study Hub)
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          เนื้อหาสรุปภาษาไทยที่คงคำศัพท์เทคนิค Cisco ภาษาอังกฤษอย่างถูกต้อง พร้อม
          Diagram โครงสร้างเครือข่าย, Cheat Sheet คำสั่ง IOS และ Mini Quiz ท้ายบท
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {STUDY_DOMAINS.map((domain) => (
          <Link key={domain.id} to={`/study/${domain.slug}`} className="block">
            <Card interactive className="flex h-full flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="cyan">
                      Domain {domain.id} • {domain.weightPercent}%
                    </Badge>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />~{domain.estimatedMinutes}{' '}
                      min
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-lg">{domain.titleEn}</CardTitle>
                  <p className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
                    {domain.titleTh}
                  </p>
                </CardHeader>
                <CardContent>
                  <CardDescription>{domain.descriptionTh}</CardDescription>
                </CardContent>
              </div>

              <CardFooter>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  <Layers className="h-3.5 w-3.5" />
                  {domain.sections.length} Sections • {domain.diagramIds.length}{' '}
                  Diagram{domain.diagramIds.length > 1 ? 's' : ''}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                  เข้าสู่บทเรียน <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
