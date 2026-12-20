import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileUp,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { Button, Modal } from '../ui';
import { useProgress } from '../../context/ProgressContext';

export interface ProgressBackupModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProgressBackupModal({ open, onClose }: ProgressBackupModalProps) {
  const { progress, exportProgress, importProgress, resetProgress } =
    useProgress();

  const [importText, setImportText] = useState('');
  const [status, setStatus] = useState<{
    tone: 'emerald' | 'rose';
    message: string;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDownloadBackup = () => {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ccna-mastery-backup-${progress.lastActiveDate}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus({
      tone: 'emerald',
      message: 'ดาวน์โหลดไฟล์สำรองข้อมูลความคืบหน้าเรียบร้อยแล้ว',
    });
  };

  const handleImportJson = (raw: string) => {
    const result = importProgress(raw);
    if (result.ok) {
      setStatus({
        tone: 'emerald',
        message: 'นำเข้าข้อมูลความคืบหน้าและบันทึกเรียบร้อยแล้ว',
      });
      setImportText('');
    } else {
      setStatus({
        tone: 'rose',
        message: result.error,
      });
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportText(content);
      handleImportJson(content);
    };
    reader.onerror = () => {
      setStatus({
        tone: 'rose',
        message: 'ไม่สามารถอ่านไฟล์ได้ กรุณาลองใหม่อีกครั้ง',
      });
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleConfirmReset = () => {
    resetProgress();
    setConfirmResetOpen(false);
    setImportText('');
    setStatus({
      tone: 'emerald',
      message: 'รีเซ็ตความคืบหน้าทั้งหมดกลับสู่ค่าเริ่มต้นแล้ว',
    });
  };

  return (
    <>
      <Modal
        open={open}
        onClose={() => {
          setStatus(null);
          onClose();
        }}
        title="สำรองและกู้คืนข้อมูลการเรียน (JSON Backup)"
        description="ข้อมูลความคืบหน้าทั้งหมดถูกเก็บไว้ในเบราว์เซอร์ของคุณแบบ Local-First สามารถส่งออกหรือนำเข้าไฟล์ JSON เพื่อสำรองหรือย้ายเครื่องได้ทุกเมื่อ"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmResetOpen(true)}
              className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>รีเซ็ตความคืบหน้า</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStatus(null);
                onClose();
              }}
            >
              ปิด
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                ส่งออกข้อมูลความคืบหน้า (Export JSON)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Schema v{progress.version} • บทเรียน {progress.completedSections.length} • Labs{' '}
                {progress.completedLabs.length} • ประวัติสอบ {progress.examHistory.length} ครั้ง
              </p>
            </div>
            <Button size="sm" variant="primary" onClick={handleDownloadBackup}>
              <Download className="h-3.5 w-3.5" />
              <span>ดาวน์โหลด .json</span>
            </Button>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="progress-json-import"
                className="block text-sm font-medium text-slate-900 dark:text-slate-100"
              >
                นำเข้าข้อมูลจาก JSON (Import Backup)
              </label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <FileUp className="h-3.5 w-3.5" />
                  <span>อัปโหลดไฟล์ .json</span>
                </Button>
              </div>
            </div>

            <textarea
              id="progress-json-import"
              rows={5}
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              placeholder='วางเนื้อหา JSON ที่ส่งออกจาก CCNA Mastery Hub ที่นี่...'
              className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleImportJson(importText)}
              disabled={importText.trim().length === 0}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>ตรวจสอบและนำเข้า JSON</span>
            </Button>
          </div>

          {status && (
            <div
              role="status"
              className={[
                'flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium',
                status.tone === 'emerald'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
              ].join(' ')}
            >
              {status.tone === 'emerald' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{status.message}</span>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="ยืนยันการรีเซ็ตความคืบหน้าทั้งหมด"
        description="การดำเนินการนี้จะลบบทเรียนที่เรียนจบแล้ว ผล CLI Lab สถิติ Subnetting ประวัติ Mock Exam และ Flashcards ทั้งหมดออกจากเบราว์เซอร์"
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmResetOpen(false)}
            >
              ยกเลิก
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>ยืนยันรีเซ็ตข้อมูล</span>
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            แนะนำให้กด <strong>ดาวน์โหลด .json</strong> เพื่อสำรองข้อมูลไว้ก่อนทำการรีเซ็ต
            เพราะข้อมูลที่ลบแล้วไม่สามารถย้อนกลับได้
          </p>
        </div>
      </Modal>
    </>
  );
}
