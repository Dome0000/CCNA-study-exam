import { ClipboardCheck } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { EXAM_QUESTIONS } from '../data/exams';

export function MockExamPage() {
  const { progress } = useProgress();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="cyan">Exam & Tutor Mode</Badge>
          <Badge variant="slate">{EXAM_QUESTIONS.length} Questions Loaded</Badge>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Mock Exam 200-301 — สนามสอบจำลองสองภาษา
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          โจทย์และตัวเลือกภาษาอังกฤษสไตล์ข้อสอบ Cisco จริง (Single, Multiple,
          Drag-and-Drop, Simlet) พร้อมปุ่มแปลไทยและคำอธิบายละเอียดครบทุกตัวเลือก
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4.5 w-4.5 text-cyan-500" />
            <CardTitle>ประวัติการสอบ & โครงสร้างพร้อมใช้งาน</CardTitle>
          </div>
          <CardDescription>
            บันทึกประวัติการสอบแล้ว {progress.examHistory.length} ครั้ง • ข้อที่บุ๊กมาร์ก{' '}
            {progress.bookmarkedQuestions.length} ข้อ • ข้อผิดรอทบทวน{' '}
            {progress.missedQuestionIds.length} ข้อ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            พร้อมรับชุดข้อสอบจาก <code className="font-mono">src/data/exams/index.ts</code>{' '}
            และระบบจับเวลา/ประเมินคะแนน Scale 300–1000 (Passing 825) ใน Phase 2
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
