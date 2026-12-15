import { ReactNode, useRef } from "react";
import { ArrowUpRight, ChevronDown, ChevronRight } from "lucide-react";
import { CORE_DEPARTMENTS, HEALTHCARE, PRODUCT_DISCOVERY, SERVICE_GROUPS } from "../data/haloContent";

export type MenuKey = "services" | "industries" | "studio";

interface DropdownProps {
  menu: MenuKey;
  activeMenu: MenuKey | null;
  onChange: (menu: MenuKey | null) => void;
  children: ReactNode;
  /** Switching straight between two big menus: swap the panel with no fade or tilt. */
  instant?: boolean;
}

export function DesktopDropdown({ menu, activeMenu, onChange, children, instant = false }: DropdownProps) {
  const open = activeMenu === menu;
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelWidth = {
    services: "w-[min(76.5rem,calc(100vw-4rem))]",
    industries: "w-[min(66rem,calc(100vw-4rem))]",
    studio: "w-[14.75rem]",
  }[menu];

  return (
    <div
      data-nav-dropdown=""
      className={`flex items-stretch ${menu === "studio" ? "relative" : ""}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") onChange(menu);
      }}
      onPointerLeave={(event) => {
        // Crossing the gap to a neighbouring nav item keeps the menu open (the nav's own leave handler
        // closes it when the pointer really leaves), so Services -> Industries swaps without a flicker.
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.closest("nav")?.contains(next)) return;
        if (
          open &&
          event.pointerType !== "touch" &&
          !panel.current?.contains(document.activeElement)
        ) {
          onChange(null);
        }
      }}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) onChange(null);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          trigger.current?.focus();
          onChange(null);
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={`nav-${menu}`}
        className={`group flex items-center gap-1.5 uppercase cursor-pointer transition-colors duration-200 hover:text-red-600 ${open ? "text-red-600" : ""}`}
        onClick={(event) => {
          const mouseClick =
            event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType === "mouse";
          onChange(open && !mouseClick ? null : menu);
        }}
      >
        <span className="halo-roll-link" data-roll={menu}>
          <span>{menu}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-300 group-hover:translate-y-0.5 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={`nav-${menu}`}
        ref={panel}
        inert={!open}
        className={`desktop-menu ${menu === "studio" ? "is-small" : ""} ${open ? "is-open" : ""} ${instant ? "is-instant" : ""} absolute top-full left-1/2 -translate-x-1/2 pt-3.5 ${panelWidth} normal-case tracking-normal text-[#02021e]`}
      >
        <div
          data-lenis-prevent
          className={`desktop-menu-card max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-xl bg-white shadow-lg ${menu === "studio" ? "p-6" : "p-8"}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function ServicesMenu() {
  return (
    <div className="grid grid-cols-[36.5rem_minmax(0,1fr)] gap-14 text-left">
      <div>
        <h2 className="mb-1 px-6 text-xs font-normal uppercase text-[#02021e]/50">
          Core departments
        </h2>
        <div className="grid grid-cols-2 gap-x-2 gap-y-3">
          {CORE_DEPARTMENTS.map((dept) => (
            <a
              key={dept.title}
              href={dept.href}
              className="group rounded-lg p-6 text-left hover:bg-[#f5f5f7] cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-lg font-medium leading-none">
                <img src={dept.icon} alt="" className="size-6" />
                {dept.title}
              </span>
              <span className="mt-2.5 block max-w-[13rem] text-sm font-normal leading-snug text-[#02021e]/60">
                {dept.description}
              </span>
            </a>
          ))}
        </div>
        <a
          href={PRODUCT_DISCOVERY.href}
          className="mt-8 block w-full rounded-lg bg-cover bg-center bg-[url('/images/header/header-banner0bg.avif')] p-6 text-left cursor-pointer"
        >
          <span className="flex items-center gap-3 text-lg font-medium leading-none">
            {PRODUCT_DISCOVERY.title}
            <span className="rounded-sm bg-[#02021e] px-2 py-1 text-xs text-white">1–2 weeks</span>
            <ArrowUpRight className="ml-auto size-5" />
          </span>
          <span className="mt-1.5 block text-base font-normal text-[#02021e]/70">
            Turn an idea into a clear, validated product plan
          </span>
        </a>
      </div>
      <div className="grid grid-cols-2 gap-8 border-l border-[#02021e]/15 pl-14">
        {SERVICE_GROUPS.map(({ title, links }) => (
          <div key={title}>
            <h2 className="mb-5 text-xs font-normal uppercase text-[#02021e]/50">{title}</h2>
            <ul>
              {links.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="group flex w-full items-center justify-between whitespace-nowrap py-2 text-left text-base font-medium hover:text-[#3719ca] cursor-pointer"
                  >
                    {item.title}
                    <ChevronRight className="size-4 opacity-0 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IndustriesMenu() {
  return (
    <>
      <h2 className="pl-4 text-xs font-normal uppercase text-[#02021e]/50">Core industries</h2>
      <div className="mt-5 grid grid-cols-2 divide-x divide-[#02021e]/10">
        <a
          href={HEALTHCARE.href}
          className="group flex items-center justify-between gap-4 pl-4 pr-10 text-left cursor-pointer"
        >
          <span>
            <span className="flex items-center gap-2.5 text-lg font-medium group-hover:text-[#3719ca]">
              <img src="/images/header/healthcare-ico.svg" alt="" className="size-6" />
              {HEALTHCARE.title}
            </span>
            <span className="mt-2 block max-w-[13rem] text-sm font-normal leading-snug text-[#02021e]/60">
              Solutions that simplify clinical workflows and improve patient engagement
            </span>
          </span>
          <img
            src="/images/header/healthcare-poster.avif"
            alt=""
            className="h-[7.875rem] w-[11.5rem] rounded-lg object-cover"
          />
        </a>
        <div className="flex items-center justify-between gap-4 pl-10">
          <div>
            <div className="flex items-center gap-2.5 text-lg font-medium">
              <img src="/images/header/fintech-ico.svg" alt="" className="size-6" />
              Fintech
            </div>
            <p className="mt-2 max-w-[13rem] text-sm font-normal leading-snug text-[#02021e]/60">
              Financial products that simplify complex workflows and build customer trust
            </p>
          </div>
          <div className="relative grid h-[7.875rem] w-[11.5rem] shrink-0 place-items-center overflow-hidden rounded-lg bg-[#02021e]">
            <img
              src="/images/header/fintech-img.avif"
              alt=""
              className="absolute inset-0 size-full object-cover opacity-35"
            />
            <span className="relative rounded-sm bg-white px-2 py-1 text-xs font-normal">
              Coming Soon
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
