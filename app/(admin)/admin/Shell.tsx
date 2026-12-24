"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import {
  House,
  Gift,
  ShoppingBag,
  Users,
  Settings,
  Pencil,
  ChartColumn,
  FileText,
  Star,
  Menu,
  Heart,
  Crown,
  Bell,
  ChevronDown,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { sections, type Page, type EventRow } from "@/lib/admin/model";
import { lobster } from "@/app/font";
import { useData } from "./common";

const icons = [
  House,
  Gift,
  ShoppingBag,
  Star,
  Users,
  Settings,
  Pencil,
  ChartColumn,
  FileText,
];
export default function Shell({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const [open, set] = useState(false);
  const { data } = useData<Page<EventRow>>(
    "logs?level=Error&limit=1&bell=1",
    true,
  );
  return (
    <div className="admin-ui">
      <Toaster />
      <button
        hidden={!open}
        aria-label="Close navigation"
        className="backdrop"
        onClick={() => set(false)}
      />
      <aside className={open ? "opened" : ""}>
        <button
          className="mobile btn"
          aria-label="Close menu"
          onClick={() => set(false)}
        >
          <X />
        </button>
        <Link href="/" className={"admin-logo " + lobster.className}>
          <Image
            unoptimized
            loading="eager"
            width={86}
            height={86}
            alt=""
            src="/admin/kitten.png"
          />
          Affinote
          <Heart />
        </Link>
        <nav aria-label="Admin">
          {sections.map((s, i) => {
            const Icon = icons[i];
            const href = i ? "/admin/" + s : "/admin";
            return (
              <Link
                onClick={() => set(false)}
                key={s}
                href={href}
                aria-current={
                  path === href || (!i && path === "/admin/dashboard")
                    ? "page"
                    : undefined
                }
              >
                <Icon />
                {s.replace("-", " ")}
              </Link>
            );
          })}
        </nav>
        <div className="access">
          <Crown />
          Admin Panel<small>You have full access</small>
        </div>
        <div className="hearts">
          <Heart />
          <Heart />
        </div>
        <div className="signature">
          <span className={lobster.className}>Affinote ♥</span>
          <small>v{process.env.NEXT_PUBLIC_APP_VERSION || "0.1.0"}</small>
        </div>
      </aside>
      <main>
        <div className="account">
          <button
            className="btn mobile"
            aria-label="Open navigation"
            onClick={() => set(true)}
          >
            <Menu />
          </button>
          <Link
            className="bell"
            href={data?.total ? "/admin/logs?level=Error" : "/admin/logs"}
            aria-label={data?.total ? "View errors in logs" : "View logs"}
          >
            <Bell />
            {!!data?.total && <i />}
          </Link>
          <details key={path}>
            <summary>
              <b>{name[0]?.toUpperCase()}</b>
              {name.split(" ")[0]}
              <ChevronDown size={16} />
            </summary>
            <div className="popover">
              <Link href="/dashboard">My dashboard</Link>
              <Link href="/">View store</Link>
              <button
                onClick={async () => {
                  try {
                    if (
                      (await fetch("/api/auth/logout", { method: "POST" })).ok
                    )
                      return location.replace("/login");
                  } catch {}
                  toast.error("Could not sign out.");
                }}
              >
                Sign out
              </button>
            </div>
          </details>
        </div>
        {children}
      </main>
    </div>
  );
}
