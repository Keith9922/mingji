import Link from "next/link";
import { House, Stethoscope, HeartPulse, Gauge } from "lucide-react";
import { MingjiLogo } from "./logo";

// 明济 共享顶栏 —— 保证医生端/患者端/监管中台导航完全一致。
export function TopBar({ active }: { active: "doctor" | "patient" | "admin" }) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/70 bg-[#fbf5ec]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/mingji" className="flex items-center gap-2.5">
          <MingjiLogo size={32} />
          <span className="mj-display text-base font-semibold text-stone-800">明济</span>
          <span className="hidden text-xs text-stone-400 sm:inline">医保经办智能体</span>
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink href="/mingji" icon={<House className="h-4 w-4" />} label="首页" />
          <NavLink
            href="/mingji/doctor"
            icon={<Stethoscope className="h-4 w-4" />}
            label="医生端"
            active={active === "doctor"}
          />
          <NavLink
            href="/mingji/patient"
            icon={<HeartPulse className="h-4 w-4" />}
            label="患者端"
            active={active === "patient"}
          />
          <NavLink
            href="/mingji/admin"
            icon={<Gauge className="h-4 w-4" />}
            label="监管中台"
            active={active === "admin"}
          />
        </nav>
      </div>
    </header>
  );
}

function NavLink({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "bg-emerald-100 text-emerald-700"
          : "text-stone-500 hover:bg-stone-100 hover:text-stone-700"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
