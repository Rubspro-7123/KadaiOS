"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  ["/", "Overview", "◈"], ["/inventory", "Inventory", "▤"],
  ["/payroll", "Payroll", "₹"], ["/agent", "AI assistant", "✦"],
  ["/login", "Accounts", "◎"]
];
export default function WorkspaceShell({children}:{children:ReactNode}) {
  const [compact, setCompact] = useState(false);
  const [mobile, setMobile] = useState(false);
  const path = usePathname();
  return <div className={"workspace " + (compact ? "compact " : "") + (mobile ? "mobile-open" : "")}>
    <aside className="sidebar">
      <div className="sidebrand"><span className="brandmark">K</span>{!compact && <b>KadaiOS</b>}</div>
      <button className="collapse" onClick={() => setCompact(!compact)} aria-label="Toggle sidebar">{compact ? "»" : "« Collapse menu"}</button>
      <nav aria-label="Workspace navigation">{pages.map(([href,label,icon]) =>
        <Link key={href} href={href} title={label} aria-label={label} aria-current={path === href ? "page" : undefined} onClick={() => setMobile(false)}>
          <span className="navicon">{icon}</span>{!compact && <span>{label}</span>}
        </Link>)}</nav>
      <div className="sidefoot">{compact ? "K" : "Cafe workspace · Sandbox"}</div>
    </aside>
    <div className="workspace-content"><button className="mobile-menu" onClick={() => setMobile(!mobile)}>☰ Menu</button>{children}</div>
  </div>;
}
