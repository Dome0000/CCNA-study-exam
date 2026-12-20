import { Layers } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { FLASHCARDS } from '../data/flashcards';

export function FlashcardsPage() {
  const { progress } = useProgress();
  const reviewedCards = Object.keys(progress.flashcardStates).length;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">Active Recall</Badge>
          <Badge variant="slate">{FLASHCARDS.length} Cards Loaded</Badge>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Flashcards & ทบทวนข้อผิด
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          ทบทวนตัวเลขและคำสั่งสำคัญที่ออกสอบบ่อย เช่น Well-Known Ports,
          Administrative Distance, Syslog Severity, IPv6 Prefixes และรายการข้อที่ตอบผิด
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-amber-500" />
            <CardTitle>สถานะการทบทวน</CardTitle>
          </div>
          <CardDescription>
            ทบทวนแล้ว {reviewedCards} การ์ด • ข้อผิดจาก Mock Exam ที่รอทบทวน{' '}
            {progress.missedQuestionIds.length} ข้อ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            เชื่อมต่อกับ <code className="font-mono">src/data/flashcards.ts</code> และ{' '}
            <code className="font-mono">FlashcardConfidence</code> เรียบร้อยแล้ว
            พร้อมติดตั้งหน้าต่างพลิกการ์ดและตัวกรองหมวดหมู่ใน Phase 2
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
