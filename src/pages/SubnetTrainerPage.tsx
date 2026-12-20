import { Network } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';

export function SubnetTrainerPage() {
  const { progress } = useProgress();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <Badge variant="cyan">IPv4 CIDR & VLSM</Badge>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Subnetting Trainer — ฝึกคำนวณ IPv4 / Wildcard / VLSM
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          ฝึกหา Network ID, Broadcast Address, Usable Host Range, Wildcard Mask และ
          VLSM Prefix ให้เร็วและแม่นยำสำหรับห้องสอบ CCNA 200-301
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Network className="h-4.5 w-4.5 text-cyan-500" />
            <CardTitle>สถิติการฝึกปัจจุบัน & Phase 2 Readiness</CardTitle>
          </div>
          <CardDescription>
            เชื่อมต่อกับ <code className="font-mono">ProgressContext</code> เรียบร้อยแล้ว
            (ทำไปแล้ว {progress.subnetStats.attempted} ข้อ, ถูกต้อง{' '}
            {progress.subnetStats.correct} ข้อ, สถิติต่อเนื่องสูงสุด{' '}
            {progress.subnetStats.bestStreak} ข้อ)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            โมดูลเครื่องสร้างโจทย์ IPv4 Subnetting แบบสุ่มพร้อมเฉลยวิธีคิดแบบ Binary
            ทีละขั้นจะถูกติดตั้งในไฟล์นี้ใน Phase 2 โดยใช้ Type Contract{' '}
            <code className="font-mono">SubnetDrillQuestion</code>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
