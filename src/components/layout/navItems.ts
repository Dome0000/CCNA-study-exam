import {
  BookOpen,
  ClipboardCheck,
  Layers,
  LayoutDashboard,
  Network,
  Terminal,
  type LucideIcon,
} from 'lucide-react';

export interface NavItemConfig {
  to: string;
  labelEn: string;
  labelTh: string;
  shortLabel: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_ITEMS: readonly NavItemConfig[] = [
  {
    to: '/',
    labelEn: 'Dashboard',
    labelTh: 'ภาพรวมความพร้อม',
    shortLabel: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/study',
    labelEn: 'Study Hub',
    labelTh: 'บทเรียน 6 หมวด',
    shortLabel: 'Study Hub',
    icon: BookOpen,
  },
  {
    to: '/labs',
    labelEn: 'CLI Lab Arena',
    labelTh: 'จำลอง Cisco IOS',
    shortLabel: 'CLI Labs',
    icon: Terminal,
  },
  {
    to: '/subnetting',
    labelEn: 'Subnetting Trainer',
    labelTh: 'ฝึก IPv4/VLSM',
    shortLabel: 'Subnetting',
    icon: Network,
  },
  {
    to: '/exam',
    labelEn: 'Mock Exam 200-301',
    labelTh: 'สนามสอบจำลอง',
    shortLabel: 'Mock Exam',
    icon: ClipboardCheck,
  },
  {
    to: '/flashcards',
    labelEn: 'Flashcards & Review',
    labelTh: 'Flashcards & ทบทวนข้อผิด',
    shortLabel: 'Flashcards',
    icon: Layers,
  },
] as const;

export function getActiveNavItem(pathname: string): NavItemConfig {
  if (pathname === '/' || pathname === '') {
    return NAV_ITEMS[0];
  }
  const matched = NAV_ITEMS.find(
    (item) => item.to !== '/' && pathname.startsWith(item.to),
  );
  return matched ?? NAV_ITEMS[0];
}
