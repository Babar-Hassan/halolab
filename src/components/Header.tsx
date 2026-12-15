import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import lottie, { AnimationItem } from "lottie-web";
import { DesktopDropdown, IndustriesMenu, MenuKey, ServicesMenu } from "./DesktopMenu";
import {
  CORE_DEPARTMENTS,
  HEALTHCARE,
  PRODUCT_DISCOVERY,
  SERVICE_GROUPS,
  STUDIO_LINKS,
} from "../data/haloContent";

function StudioAboutIcon() {
  return (
    <svg
      className="w-6 h-6 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M11.6213 2.76274C11.7633 2.44712 12.2367 2.44712 12.3787 2.76274C14.1146 6.73948 17.2865 9.89563 21.2633 11.6315C21.5789 11.7735 21.5789 12.247 21.2633 12.389C17.2865 14.1091 14.1146 17.281 12.3787 21.2578C12.2367 21.5734 11.7633 21.5734 11.6213 21.2578C9.88538 17.281 6.71346 14.1249 2.73671 12.389C2.4211 12.247 2.4211 11.7735 2.73671 11.6315C6.71346 9.91141 9.88538 6.73948 11.6213 2.76274Z"
        strokeWidth="2"
        stroke="currentColor"
      />
    </svg>
  );
}

function StudioBlogIcon() {
  return (
    <svg
      className="w-6 h-6 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M11.7242 20.2286V5.4172M11.7242 20.2286L10.2667 18.7712C9.44366 17.9481 8.32791 17.4858 7.16399 17.4858H3.49463C2.88869 17.4858 2.39844 16.9946 2.39844 16.3886V4.86863C2.39844 4.26269 2.88964 3.77148 3.49558 3.77148H7.71206C8.87598 3.77148 9.99223 4.23385 10.8152 5.05687L11.7242 5.96577L12.6331 5.05687C13.4561 4.23385 14.5723 3.77148 15.7362 3.77148H20.5013C21.1072 3.77148 21.5984 4.26269 21.5984 4.86863V16.3886C21.5984 16.9946 21.1072 17.4858 20.5013 17.4858H16.2848C15.1209 17.4858 14.0046 17.9481 13.1816 18.7712L11.7242 20.2286Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StudioCalculatorIcon() {
  return (
    <svg
      className="w-6 h-6 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M9.55547 21.5574H4.75546C3.42997 21.5574 2.35546 20.4828 2.35547 19.1574L2.35556 4.75741C2.35557 3.43193 3.43008 2.35742 4.75556 2.35742H15.5558C16.8813 2.35742 17.9558 3.43194 17.9558 4.75742V9.55742M6.55584 7.15742H13.7558M6.55584 10.7574H13.7558M6.55584 14.3574H10.1558M13.1557 18.2484L18.2468 13.1573L21.6409 16.5514L16.5498 21.6426H13.1557V18.2484Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function StudioOpenSourceIcon() {
  return (
    <svg
      className="w-6 h-6 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M21.5984 6.6C21.5984 8.58823 17.3004 10.2 11.9984 10.2C6.6965 10.2 2.39844 8.58823 2.39844 6.6M21.5984 6.6C21.5984 4.61177 17.3004 3 11.9984 3C6.6965 3 2.39844 4.61177 2.39844 6.6M21.5984 6.6V17.4C21.5984 19.3882 17.3004 21 11.9984 21C6.6965 21 2.39844 19.3882 2.39844 17.4V6.6M21.5984 12C21.5984 13.9882 17.3004 15.6 11.9984 15.6C6.6965 15.6 2.39844 13.9882 2.39844 12"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

const studioIcons = {
  about: StudioAboutIcon,
  blog: StudioBlogIcon,
  calculator: StudioCalculatorIcon,
  opensource: StudioOpenSourceIcon,
};
const STUDIO_ITEMS = STUDIO_LINKS.map((link) => ({ ...link, Icon: studioIcons[link.key] }));

export default function Header({ light = false, hideOnScroll = false }: { light?: boolean; hideOnScroll?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollHidden, setScrollHidden] = useState(false);
  const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<MenuKey | null>(null);
  // Log in / Sign up are only for visitors who aren't signed in.
  const [loggedIn, setLoggedIn] = useState(false);

  // Like halo-lab.com there is one menu: moving from Services to Industries swaps the panel in place
  // (no second tilt-in), and a short grace period on leaving stops the menu closing while the pointer
  // crosses the gap between two nav links.
  const prevMenu = useRef<MenuKey | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const switching =
    activeMenu !== null &&
    prevMenu.current !== null &&
    prevMenu.current !== activeMenu &&
    activeMenu !== "studio" &&
    prevMenu.current !== "studio";

  useEffect(() => {
    prevMenu.current = activeMenu;
  });
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function changeMenu(menu: MenuKey | null) {
    window.clearTimeout(closeTimer.current);
    if (menu === null) closeTimer.current = window.setTimeout(() => setActiveMenu(null), 120);
    else setActiveMenu(menu);
  }

  const penRef = useRef<HTMLDivElement>(null);
  const penAnim = useRef<AnimationItem | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const lightHeader = light && !scrolled;

  async function logOut() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    } catch {
      return;
    }
    setLoggedIn(false);
    closeMenus();
    if (window.location.pathname === "/contacts" || window.location.pathname === "/contacts/") window.location.reload();
  }

  function closeMenus() {
    window.clearTimeout(closeTimer.current);
    setActiveMenu(null);
    setMobileOpen(false);
    setMobileSubmenu(null);
  }

  useEffect(() => {
    let previousY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      if (!hideOnScroll) return;
      if (y > previousY || y <= 80 || previousY - y > 32) {
        setScrollHidden(y > window.innerHeight && y > previousY);
        previousY = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [hideOnScroll]);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => setLoggedIn(result?.ok === true && Boolean(result.account)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!penRef.current) return;
    const anim = lottie.loadAnimation({
      container: penRef.current,
      renderer: "svg",
      loop: true,
      autoplay: false,
      path: "/documents/icon-pen.json",
    });
    penAnim.current = anim;
    return () => anim.destroy();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenus();
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    const breakpoint = window.matchMedia("(min-width: 992px)");
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) closeMenus();
    };
    breakpoint.addEventListener("change", closeMenus);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      breakpoint.removeEventListener("change", closeMenus);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <>
      {/* Only the mobile menu dims the page; desktop dropdowns leave the page visible */}
      <div
        onClick={closeMenus}
        className={`fixed inset-0 z-40 bg-[#02021e]/40 backdrop-blur-[45px] transition-opacity duration-500 motion-reduce:transition-none ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      />

      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 motion-reduce:transition-none ${
          scrollHidden && !mobileOpen && !activeMenu ? "-translate-y-full focus-within:translate-y-0" : ""
        } ${
          scrolled && !mobileOpen
            ? "bg-[#02021e] border-b border-white/10 py-3"
            : "bg-transparent py-5 min-[992px]:pt-8"
        }`}
      >
        <div className="halo-container header-row relative flex items-stretch justify-between gap-4">
          {/* Zone 1: Halo Lab Brand Logo */}
          <a
            href="/"
            onClick={(e) => {
              if (window.location.pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
              closeMenus();
            }}
            className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-white rounded"
            aria-label="Halo Lab home"
          >
            <img
              src="/images/logo.svg"
              alt="Halo Lab"
              className={`h-7 w-auto object-contain min-[992px]:h-auto min-[992px]:w-[8.4rem] ${lightHeader ? "brightness-0" : ""}`}
            />
          </a>

          {/* Zone 2: Primary Desktop Navigation (992px+ matching Halo Lab) */}
          <nav
            aria-label="Main navigation"
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") changeMenu(null);
            }}
            onPointerOver={(event) => {
              // Hovering a plain nav link (Projects) closes an open menu, like halo-lab.com.
              const target = event.target as Element;
              if (event.pointerType !== "touch" && !target.closest("[data-nav-dropdown]") && target.closest("a")) changeMenu(null);
            }} className={`hidden min-[992px]:flex items-stretch gap-12 text-sm font-medium tracking-[.04em] ${lightHeader ? "header-nav-light text-white" : "text-white"}`}>
            <DesktopDropdown menu="services" activeMenu={activeMenu} onChange={changeMenu} instant={switching}>
              <ServicesMenu />
            </DesktopDropdown>
            <DesktopDropdown menu="industries" activeMenu={activeMenu} onChange={changeMenu} instant={switching}>
              <IndustriesMenu />
            </DesktopDropdown>

            <a
              href="/projects"
              className="inline-flex items-center py-1.5 uppercase hover:text-white/70 cursor-pointer"
            >
              <span className="halo-roll-link" data-roll="Projects">
                <span>Projects</span>
              </span>
            </a>

            <DesktopDropdown menu="studio" activeMenu={activeMenu} onChange={changeMenu}>
              {STUDIO_ITEMS.map(({ href, title, Icon }) => (
                <a
                  key={href}
                  href={href}
                  className="group w-full h-11 flex items-center justify-between py-2.5 rounded-lg text-base font-medium leading-none hover:text-[#3719ca] hover:translate-x-1 transition-all duration-200 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5"><Icon />{title}</span>
                  <ChevronRight className="size-4 opacity-0 group-hover:opacity-100" />
                </a>
              ))}
            </DesktopDropdown>
          </nav>

          {/* Zone 3: Contact Us Pill + Burger */}
          <div className="flex items-center gap-3 shrink-0">
            {!loggedIn && (
            <>
            <a
              href="/login"
              className={`hidden min-[992px]:inline-flex items-center h-10 px-3 text-sm font-medium uppercase tracking-[0.06em] hover:opacity-70 transition-opacity ${lightHeader ? "text-[#02021e]" : "text-white/85"}`}
            >
              Log in
            </a>
            <a
              href="/signup"
              className={`hidden min-[992px]:inline-flex items-center h-10 px-5 rounded-full border text-sm font-medium uppercase tracking-[0.06em] transition-colors ${lightHeader ? "border-[#02021e]/40 text-[#02021e] hover:bg-[#02021e] hover:text-white" : "border-white/40 text-white hover:bg-white hover:text-[#02021e]"}`}
            >
              Sign up
            </a>
            </>
            )}
            {loggedIn && (
              <button
                type="button"
                onClick={logOut}
                className={`hidden min-[992px]:inline-flex items-center h-10 px-5 rounded-full border text-sm font-medium uppercase tracking-[0.06em] cursor-pointer transition-colors ${lightHeader ? "border-[#02021e]/40 text-[#02021e] hover:bg-[#02021e] hover:text-white" : "border-white/40 text-white hover:bg-white hover:text-[#02021e]"}`}
              >
                Log out
              </button>
            )}
            <a
              href="/contacts"
              onMouseEnter={() => penAnim.current?.play()}
              onMouseLeave={() => penAnim.current?.stop()}
              className="group relative inline-flex items-center gap-3 h-10 pl-5 pr-1 rounded-full bg-[#090b24]/75 backdrop-blur-md text-[#f2f2f2] text-xs min-[992px]:text-sm font-medium uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap shrink-0 transition-all"
            >
              <span className="button__glow-ring" aria-hidden="true" />
              <span className="button__glow-halo" aria-hidden="true" />
              <span className="relative z-10">Contact us</span>
              <span className="relative z-10 w-8 h-8 rounded-full bg-white text-[#02021e] group-hover:bg-[#3827c7] group-hover:text-white flex items-center justify-center shrink-0 overflow-hidden transition-colors duration-300">
                <span
                  ref={penRef}
                  className="w-5 h-5 brightness-0 group-hover:invert transition-all duration-300"
                />
              </span>
            </a>

            <button
              type="button"
              onClick={() => {
                if (mobileOpen) {
                  setMobileOpen(false);
                  setMobileSubmenu(null);
                } else {
                  setMobileOpen(true);
                }
              }}
              className={`min-[992px]:hidden w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer ${lightHeader ? "text-[#02021e]" : "text-white"}`}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Floating White Card Menu (exact match to Halo Lab screenshots) */}
        {mobileOpen && (
          <div className="min-[992px]:hidden px-4 pt-2 pb-6">
            <div data-lenis-prevent className="rounded-xl bg-white text-[#02021e] shadow-[0_12px_36px_rgba(2,2,30,0.22)] p-6 sm:p-8 max-h-[calc(100dvh-6rem)] overflow-y-auto">
              {!mobileSubmenu ? (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setMobileSubmenu("services")}
                    className="w-full flex items-center justify-between py-3 text-[1.75rem] font-medium text-[#02021e] hover:text-[#3719ca] transition-colors cursor-pointer"
                  >
                    <span>Services</span>
                    <ChevronRight className="w-6 h-6 text-[#02021e]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileSubmenu("industries")}
                    className="w-full flex items-center justify-between py-3 text-[1.75rem] font-medium text-[#02021e] hover:text-[#3719ca] transition-colors cursor-pointer"
                  >
                    <span>Industries</span>
                    <ChevronRight className="w-6 h-6 text-[#02021e]" />
                  </button>

                  <a
                    href="/projects"
                    className="w-full flex items-center justify-between py-3 text-[1.75rem] font-medium text-[#02021e] hover:text-[#3719ca] transition-colors cursor-pointer"
                  >
                    <span>Projects</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setMobileSubmenu("studio")}
                    className="w-full flex items-center justify-between py-3 text-[1.75rem] font-medium text-[#02021e] hover:text-[#3719ca] transition-colors cursor-pointer"
                  >
                    <span>Studio</span>
                    <ChevronRight className="w-6 h-6 text-[#02021e]" />
                  </button>

                  {!loggedIn && (
                  <div className="flex gap-3 pt-5 mt-3 border-t border-[#02021e]/10">
                    <a href="/login" className="flex-1 text-center py-3 rounded-full border border-[#02021e]/20 text-base font-medium text-[#02021e]">Log in</a>
                    <a href="/signup" className="flex-1 text-center py-3 rounded-full bg-[#02021e] text-base font-medium text-white">Sign up</a>
                  </div>
                  )}
                  {loggedIn && (
                    <div className="pt-5 mt-3 border-t border-[#02021e]/10">
                      <button type="button" onClick={logOut} className="w-full text-center py-3 rounded-full border border-[#02021e]/20 text-base font-medium text-[#02021e] cursor-pointer">Log out</button>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {/* Exact Halo Lab Submenu Back Row: "Back" on left + "<" on right + bottom border */}
                  <button
                    type="button"
                    onClick={() => setMobileSubmenu(null)}
                    className="w-full flex items-center justify-between pb-5 mb-7 border-b border-[#02021e]/10 text-[1.75rem] font-medium text-[#02021e] cursor-pointer"
                  >
                    <span>Back</span>
                    <ChevronLeft className="w-6 h-6 text-[#02021e]" />
                  </button>

                  {mobileSubmenu === "services" && (
                    <div className="space-y-8">
                      <div>
                        <div className="text-xs uppercase tracking-[0.06em] text-[#02021e]/50 font-medium mb-4">
                          Core Departments
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {CORE_DEPARTMENTS.map((d) => (
                            <a
                              key={d.title}
                              href={d.href}
                              className="w-full text-left p-3 rounded-lg hover:bg-[#f5f5f7] flex flex-col gap-1.5 cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5">
                                <img src={d.icon} alt="" className="w-6 h-6 object-contain" />
                                <span className="text-lg font-semibold text-[#02021e]">
                                  {d.title}
                                </span>
                              </div>
                              <p className="text-xs text-[#02021e]/60 leading-relaxed">
                                {d.description}
                              </p>
                            </a>
                          ))}
                        </div>

                        <a
                          href={PRODUCT_DISCOVERY.href}
                          className="mt-4 w-full relative overflow-hidden rounded-xl bg-[#02021e] text-white p-4 flex items-center justify-between text-left cursor-pointer"
                        >
                          <img
                            src="/images/header/header-banner0bg.avif"
                            alt=""
                            className="absolute inset-0 w-full h-full object-cover opacity-75"
                          />
                          <div className="relative z-10">
                            <div className="flex items-center gap-2.5">
                              <span className="text-base font-semibold">{PRODUCT_DISCOVERY.title}</span>
                              <span className="text-xs text-[#fdc448]">1–2 weeks</span>
                            </div>
                            <p className="text-xs text-white/80 mt-0.5">
                              Turn an idea into a clear, validated product plan
                            </p>
                          </div>
                          <ArrowUpRight className="relative z-10 w-5 h-5 text-white shrink-0" />
                        </a>
                      </div>

                      <div className="pt-6 border-t border-[#02021e]/10 grid grid-cols-2 gap-6">
                        {SERVICE_GROUPS.map(({ title, links }) => (
                          <div key={title}>
                            <div className="text-xs uppercase tracking-[0.06em] text-[#02021e]/50 font-medium mb-3">{title}</div>
                            <ul className="space-y-2 text-sm font-medium text-[#02021e]">
                              {links.map((item) => (
                                <li key={item.href}>
                                  <a href={item.href} className="block hover:text-[#3719ca]">{item.title}</a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {mobileSubmenu === "industries" && (
                    <div>
                      <div className="text-xs uppercase tracking-[0.06em] text-[#02021e]/50 font-medium mb-5">
                        Core Industries
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-4">
                        <a
                          href={HEALTHCARE.href}
                          className="w-full text-left flex flex-col gap-2 cursor-pointer group"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src="/images/header/healthcare-ico.svg"
                              alt=""
                              className="w-6 h-6 shrink-0"
                            />
                            <span className="text-xl font-semibold text-[#02021e] group-hover:text-[#3719ca] transition-colors">
                              {HEALTHCARE.title}
                            </span>
                          </div>
                          <p className="text-sm text-[#02021e]/60 leading-relaxed">
                            Solutions that simplify clinical workflows and improve patient engagement
                          </p>
                        </a>

                        <div className="w-full text-left flex flex-col gap-2">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <img
                              src="/images/header/fintech-ico.svg"
                              alt=""
                              className="w-6 h-6 shrink-0"
                            />
                            <span className="text-xl font-semibold text-[#02021e]">Fintech</span>
                            <span className="inline-block bg-[#f5f5f7] border border-[#02021e]/10 text-[#02021e]/55 text-xs px-2.5 py-0.5 rounded">
                              Coming Soon
                            </span>
                          </div>
                          <p className="text-sm text-[#02021e]/60 leading-relaxed">
                            Financial products that simplify complex workflows and build customer trust
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {mobileSubmenu === "studio" && (
                    <div className="pt-2 space-y-1">
                      {STUDIO_ITEMS.map(({ href, title, Icon }) => (
                        <a
                          key={href}
                          href={href}
                          className="group w-full flex items-center justify-between py-3 px-1 rounded-lg text-base font-medium text-[#02021e] hover:text-[#3719ca] transition-colors cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Icon />
                            <span>{title}</span>
                          </span>
                          <ChevronRight className="w-5 h-5 text-[#02021e]/40 group-hover:text-[#3719ca] transition-colors" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
