import { Terminal } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CodeBlock,
} from '../components/ui';
import { CCNA_LABS } from '../data/labs';

const SAMPLE_IOS_SNIPPET = `Switch> enable
Switch# configure terminal
Switch(config)# vlan 10
Switch(config-vlan)# name ENGINEERING
Switch(config-vlan)# exit
Switch(config)# interface GigabitEthernet0/1
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk allowed vlan 10,20,99
Switch(config-if)# end
Switch# copy running-config startup-config`;

export function LabArenaPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">Cisco IOS Simulator</Badge>
          <Badge variant="slate">{CCNA_LABS.length} Scenarios Loaded</Badge>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          CLI Lab Arena — จำลองการตั้งค่า Cisco IOS
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          ฝึกพิมพ์คำสั่งจริงตั้งแต่โหมด User EXEC, Privileged EXEC, Global Config,
          Interface, VLAN ไปจนถึง OSPFv2 พร้อมระบบตรวจสอบผลลัพธ์อัตโนมัติ
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Terminal className="h-4.5 w-4.5 text-cyan-500" />
            <CardTitle>Phase 2 Lab Engine Boundary Ready</CardTitle>
          </div>
          <CardDescription>
            สัญญา Interface (<code className="font-mono">LabScenario</code>,{' '}
            <code className="font-mono">IosMode</code>,{' '}
            <code className="font-mono">LabTask</code>) และข้อมูลจาก{' '}
            <code className="font-mono">src/data/labs/index.ts</code> พร้อมให้ Phase 2
            ติดตั้ง Cisco IOS CLI Engine ได้ทันที
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CodeBlock
            title="SW1 — Reference Cisco IOS CLI Preview"
            language="cisco-ios"
            code={SAMPLE_IOS_SNIPPET}
          />
        </CardContent>
      </Card>
    </div>
  );
}
