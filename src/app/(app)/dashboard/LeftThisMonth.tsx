"use client";

import { useState } from "react";
import type { Category } from "@/lib/data";

const TYPES = ["Fixed Deduction", "Fluid Essential", "Personal", "Investment"] as const;

type CatWithSoFar = Category & { soFar: number };

function money(n: number, currency: string) {
  return currency + Math.round(n).toLocaleString("en-IN");
}

function LeftAmount({ left, currency, invest = false }: { left: number; currency: string; invest?: boolean }) {
  if (left < 0) {
    return (
      <span style={{ color: invest ? "#16a34a" : "#dc2626", fontWeight: 700, fontSize: 13, whiteSpace: "nowrap" }}>
        {money(Math.abs(left), currency)} over
      </span>
    );
  }
  return (
    <span style={{ color: "#111827", fontWeight: 700, fontSize: 13, whiteSpace: "nowrap" }}>
      {money(left, currency)}
    </span>
  );
}

export default function LeftThisMonth({ cats, currency }: { cats: CatWithSoFar[]; currency: string }) {
  const [open, setOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const counted = cats.filter((c) => Number(c.ideal_plan_amount) > 0 || c.soFar > 0);
  if (counted.length === 0) return null;

  const spendCats = counted.filter((c) => c.type !== "Investment");
  const totalLeft =
    spendCats.reduce((s, c) => s + Number(c.ideal_plan_amount), 0) -
    spendCats.reduce((s, c) => s + c.soFar, 0);

  function toggleGroup(type: string) {
    setOpenGroups((g) => ({ ...g, [type]: !g[type] }));
  }

  return (
    <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #f1f2f6" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          background: "none",
          border: "none",
          padding: 0,
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              display: "inline-block",
              width: 14,
              color: "#6b7280",
              transition: "transform 0.15s",
              transform: open ? "rotate(90deg)" : "rotate(0deg)",
            }}
          >
            ›
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>Left this month</span>
        </span>
        <span style={{ fontSize: 15, fontWeight: 800, color: totalLeft < 0 ? "#dc2626" : "#16a34a", whiteSpace: "nowrap" }}>
          {totalLeft < 0 ? `${money(Math.abs(totalLeft), currency)} over` : money(totalLeft, currency)}
        </span>
      </button>

      {open && (
        <div style={{ marginTop: 6 }}>
          {TYPES.map((type) => {
            const group = counted.filter((c) => c.type === type);
            if (group.length === 0) return null;
            const invest = type === "Investment";
            const isOpen = !!openGroups[type];
            const groupLeft =
              group.reduce((s, c) => s + Number(c.ideal_plan_amount), 0) -
              group.reduce((s, c) => s + c.soFar, 0);
            return (
              <div key={type} style={{ borderBottom: "1px solid #f1f2f6" }}>
                <div
                  onClick={() => toggleGroup(type)}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    padding: "11px 2px",
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: 13 }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 16,
                        transition: "transform 0.15s",
                        transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
                      }}
                    >
                      ›
                    </span>
                    {invest ? "Investment · still to invest" : type}
                  </span>
                  <LeftAmount left={groupLeft} currency={currency} invest={invest} />
                </div>
                {isOpen &&
                  group.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        padding: "8px 0 8px 16px",
                        borderTop: "1px dashed #eef0f4",
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {c.name}
                      </span>
                      <LeftAmount left={Number(c.ideal_plan_amount) - c.soFar} currency={currency} invest={invest} />
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}