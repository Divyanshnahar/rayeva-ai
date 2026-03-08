"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "◈" },
  { href: "/category-generator", label: "Category Generator", icon: "◎" },
  { href: "/proposal-generator", label: "Proposal Generator", icon: "◉" },
  { href: "/architecture", label: "Architecture", icon: "◇" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "240px",
        height: "100vh",
        background: "var(--bg-2)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        zIndex: 100,
        overflowY: "auto",
      }}
    >
      {/* Brand */}
      <div
        style={{
          padding: "28px 24px 20px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "4px",
          }}
        >
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              color: "#0a120a",
              fontWeight: "700",
            }}
          >
            R
          </div>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "20px",
              fontWeight: "700",
              color: "var(--text)",
              letterSpacing: "0.02em",
            }}
          >
            Rayeva
          </span>
        </div>
        <p
          style={{
            fontSize: "11px",
            color: "var(--text-muted)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            paddingLeft: "38px",
          }}
        >
          AI Systems
        </p>
      </div>

      {/* Nav */}
      <nav style={{ padding: "16px 12px", flex: 1 }}>
        <p
          style={{
            fontSize: "10px",
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            padding: "0 12px",
            marginBottom: "8px",
            marginTop: "4px",
          }}
        >
          Modules
        </p>
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "9px 12px",
                borderRadius: "8px",
                marginBottom: "2px",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: active ? "600" : "400",
                color: active ? "var(--accent)" : "var(--text-muted)",
                background: active ? "rgba(79,194,79,0.08)" : "transparent",
                border: active
                  ? "1px solid rgba(79,194,79,0.15)"
                  : "1px solid transparent",
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: "15px", opacity: active ? 1 : 0.6 }}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}

        {/* Divider */}
        <hr
          style={{
            border: "none",
            borderTop: "1px solid var(--border)",
            margin: "16px 0",
          }}
        />

        <p
          style={{
            fontSize: "10px",
            color: "var(--text-dim)",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            padding: "0 12px",
            marginBottom: "8px",
          }}
        >
          Designed Modules
        </p>
        {[
          { label: "Impact Reporting", desc: "Architecture only" },
          { label: "WhatsApp Bot", desc: "Architecture only" },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              padding: "9px 12px",
              borderRadius: "8px",
              marginBottom: "2px",
              opacity: 0.4,
              cursor: "not-allowed",
            }}
          >
            <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              {item.label}
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-dim)" }}>
              {item.desc}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: "16px 24px",
          borderTop: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <div
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: "var(--accent)",
              boxShadow: "0 0 6px var(--accent)",
            }}
          />
          <span
            style={{ fontSize: "11px", color: "var(--text-muted)" }}
          >
            gemini-2.5-flash
          </span>
        </div>
      </div>
    </aside>
  );
}
