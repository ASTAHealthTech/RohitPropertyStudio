"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { company, mainNav } from "../lib/company";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.body.classList.add("is-locked");
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("is-locked");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  // Ad landing pages carry their own slim bar: one job, no menu to wander into.
  if (pathname.startsWith("/enquire")) return null;
  return (
    <>
    <header className={`site-header${stuck ? " is-stuck" : ""}${open ? " is-open" : ""}`}>
      <a className="site-brand" href="/" aria-label={`${company.name}, home`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="site-brand__logo" src="/brand/logo.png" alt="100 Yards" width={416} height={259} />
      </a>

      <nav className="desktop-nav" aria-label="Primary">
        {mainNav.map((item) => (
          <a key={item.href} href={item.href} aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}>
            {item.label}
          </a>
        ))}
      </nav>

      <a className="button button--gold button--sm header-cta" href="/contact#callback" data-track="callback_cta">
        Request a call back <ArrowUpRight size={15} aria-hidden="true" />
      </a>

      <button
        className="menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </header>

      {/* Kept outside <header>: the stuck header's backdrop-filter would otherwise
          trap this fixed panel inside the header's own box, letting the page show through. */}
      <div id="mobile-navigation" className={`mobile-nav${open ? " is-open" : ""}`} hidden={!open}>
        {mainNav.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>
        ))}
        <a className="button button--gold" href="/contact#callback" onClick={() => setOpen(false)} data-track="callback_cta">
          Request a call back <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
