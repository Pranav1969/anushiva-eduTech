"use client";
// Phone-only bottom bar for pages outside the dashboard
import Link from "next/link";
import { GraduationCap, BookOpen, Newspaper } from "lucide-react";
import { ThemeProvider, useTheme } from "../theme/ThemeProvider";

const ITEMS = [
  { href: "/student?tab=tests", label: "Tests", Icon: GraduationCap },
  { href: "/student?tab=notes", label: "Notes", Icon: BookOpen },
  { href: "/student/current-affairs", label: "Current GK", Icon: Newspaper },
];

function Bar() {
  const { theme: t } = useTheme();
  return (
    <>
      <div className="h-20 md:hidden" />
      <nav className={`md:hidden fixed inset-x-0 bottom-0 z-40 flex border-t pb-[env(safe-area-inset-bottom)] ${t.panel}`}>
        {ITEMS.map(({ href, label, Icon }, i) => (
          <Link key={href} href={href} className={`flex-1 flex flex-col items-center gap-1 py-2 text-[10px] font-bold ${i === 2 ? t.accent.text : t.text.muted}`}>
            <Icon className="w-4 h-4" /> {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export default function MobileNav() {
  return <ThemeProvider><Bar /></ThemeProvider>;
}
