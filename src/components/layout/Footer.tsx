export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/90 bg-white/70 px-4 py-5 text-xs text-slate-600 sm:px-6 dark:border-slate-800/90 dark:bg-[#0e1526]/70 dark:text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="leading-relaxed">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            ข้อจำกัดความรับผิดชอบ (Educational Disclaimer):
          </span>{' '}
          CCNA 200-301 Mastery Hub เป็นแพลตฟอร์มการเรียนรู้แบบ Open-Source อิสระ
          ไม่มีส่วนเกี่ยวข้อง ได้รับการสนับสนุน หรือรับรองโดย Cisco Systems, Inc.
        </p>
        <p className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-500">
          CCNA 200-301 v1.1 • Unofficial Study Platform
        </p>
      </div>
    </footer>
  );
}
