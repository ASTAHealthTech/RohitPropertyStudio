"use client";

import { useEffect, useState } from "react";

const FORM_ID = "emb-lead";

/** "Get floor plan" in the price table: picks that home in the form and takes the visitor to it. */
export function PlanButton({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      data-track="emb_plan_pick"
      onClick={() => {
        const select = document.getElementById(`${FORM_ID}-home`) as HTMLSelectElement | null;
        if (select) select.value = value;
        const form = document.getElementById(FORM_ID);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        form?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        window.setTimeout(() => (document.getElementById(`${FORM_ID}-name`) as HTMLInputElement | null)?.focus({ preventScroll: true }), reduce ? 0 : 650);
      }}
    >
      {children}
    </button>
  );
}

/** The top bar turns solid once the visitor scrolls past the first screen. */
export function EmbassyBar({ children }: { children: React.ReactNode }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <header className={`emb-bar${solid ? " is-solid" : ""}`}>{children}</header>;
}
