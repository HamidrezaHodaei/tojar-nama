import { LogoIcon } from "@/assets/icons/LogoIcon";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Link } from "@/i18n/navigation";
import { useLayoutStore } from "@/store/layoutStore";
import { BREAKPOINTS } from "@/styles/breakpoints";

export const Logo = ({ compact = false }: { compact?: boolean }) => {
  const isSideMenuOpen = useLayoutStore((s) => s.isSideMenuOpen);
  const isDesktop = useMediaQuery(`(min-width: ${BREAKPOINTS.xl}px)`);

  const isCollapsed = !isSideMenuOpen && isDesktop;

  return (
    <Link
      href="/"
      tabIndex={0}
      ref={(el: HTMLAnchorElement | null) => {
        if (el) el.setAttribute("tabindex", "0");
      }}
      aria-label="تجارنما، صفحه اصلی"
      className={`flex items-center justify-center ${compact ? "" : "w-full"}`}
    >
      <LogoIcon size={compact ? 48 : isCollapsed ? 40 : 104} />
    </Link>
  );
};
