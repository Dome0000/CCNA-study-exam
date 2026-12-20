import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { DiagramRenderer } from '../components/diagrams';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui';
import { getDomainBySlug } from '../data/domains';

export function DomainDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const domain = slug ? getDomainBySlug(slug) : undefined;

  if (!domain) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <CardHeader>
          <CardTitle>ไม่พบหมวดบทเรียนที่ระบุ</CardTitle>
          <CardDescription>
            เส้นทาง <code className="font-mono">/study/{slug}</code> ไม่ตรงกับหมวดใดใน
            CCNA 200-301 v1.1 Blueprint
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/study">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              <span>กลับไปที่ Study Hub</span>
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/study"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>กลับไปที่ Study Hub ทั้ง 6 หมวด</span>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan">Domain {domain.id}</Badge>
            <Badge variant="emerald">Exam Weight {domain.weightPercent}%</Badge>
            <Badge variant="slate">
              <Clock className="h-3 w-3" />~{domain.estimatedMinutes} นาที
            </Badge>
          </div>
          <CardTitle className="mt-2 text-2xl">{domain.titleEn}</CardTitle>
          <p className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
            {domain.titleTh}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {domain.descriptionTh}
          </p>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Interactive Network Diagrams
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {domain.diagramIds.map((diagramId) => (
                <DiagramRenderer key={diagramId} diagramId={diagramId} />
              ))}
            </div>
          </div>

          {domain.sections.length === 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
              <BookOpen className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <p className="leading-relaxed">
                โครงสร้าง Type Contract และเส้นทาง <code className="font-mono">/study/{domain.slug}</code>{' '}
                พร้อมรองรับเนื้อหาบทเรียน, Cheat Sheet และ Mini Quiz ใน Phase 2 แล้ว
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
