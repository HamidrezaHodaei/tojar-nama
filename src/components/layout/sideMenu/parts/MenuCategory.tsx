import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useLayoutStore } from "@/store/layoutStore";
import { BREAKPOINTS } from "@/styles/breakpoints";

import { MenuCategoryProps } from "../types";

export const MenuCategory = ({ title }: MenuCategoryProps) => {
  const isSideMenuOpen = useLayoutStore((s) => s.isSideMenuOpen);
  const isDesktop = useMediaQuery(`(min-width: ${BREAKPOINTS.xl}px)`);

  const isCollapsed = !isSideMenuOpen && isDesktop;

  return (
    <div
      className={`ui-nav-title whitespace-nowrap overflow-hidden transition-opacity duration-200 ${
        isCollapsed ? "opacity-0" : "opacity-100"
      }`}
    >
      {isCollapsed ? <span aria-hidden="true">{"\u00A0"}</span> : title}
    </div>
  );
};
