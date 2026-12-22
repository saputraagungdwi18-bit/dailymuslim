import {
  BookOpen,
  Clock,
  HandHeart,
  LayoutDashboard,
  ListChecks,
  Repeat,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { SectionInfo } from "@/types/nav";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda", icon: LayoutDashboard },
  { href: "/jadwal", label: "Jadwal", icon: Clock },
  { href: "/zikir", label: "Zikir", icon: Repeat },
  { href: "/quran", label: "Al-Qur'an", icon: BookOpen },
  { href: "/doa", label: "Doa", icon: HandHeart },
  { href: "/tracker", label: "Tracker", icon: ListChecks },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

// Halaman yang belum dibangun pada Fase 1 (placeholder).
export const SECTION_INFO: Record<string, SectionInfo> = {
};
