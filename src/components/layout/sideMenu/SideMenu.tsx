import { useTranslations } from "next-intl";

import { ArrowLeftIcon } from "@/assets/icons/ArrowLeftIcon";
import { ArrowRightIcon } from "@/assets/icons/ArrowRightIcon";
import { menuConfig } from "@/config/navigationConfig";
import { useLayoutStore } from "@/store/layoutStore";

import { Logo } from "./parts/Logo";
import { MenuCategory } from "./parts/MenuCategory";
import { MenuItem } from "./parts/MenuItem";
import { MenuItemWithSubmenu } from "./parts/MenuItemWithSubmenu";

export const SideMenu = () => {
  const isSideMenuOpen = useLayoutStore((s) => s.isSideMenuOpen);
  const toggleSideMenu = useLayoutStore((s) => s.toggleSideMenu);
  const t = useTranslations("sideMenu");

  return (
    <nav
      aria-label="Side navigation"
      className={`mt-0 3xl:mt-0 hidden xl:flex flex-col h-screen xl:w-57.5 xl:min-w-57.5 1xl:min-w-62.5 3xl:min-w-67.5 pt-0 2xl:pt-0 transition-all duration-200 ease-in-out ${
        !isSideMenuOpen && "xl:!max-w-12 !w-12 xl:!min-w-18 pe-0"
      }
      `}
    >
      <div
        className={`ps-3 pt-0 1xl:pt-0 z-[40] 2xl:pt-0 3xl:pt-0 fixed xl:w-57.5 xl:min-w-57.5 1xl:min-w-62.5 3xl:min-w-67.5 bg-navigationBg h-dvh border-e border-mainBorder transition-all duration-200 ease-in-out flex flex-col ${
          !isSideMenuOpen &&
          "xl:!max-w-12 xl:!w-12 xl:!min-w-18 !ps-0 pe-[0.1rem]"
        }
          `}
      >
        <div
          className="flex shrink-0 items-center justify-center py-4"
        >
          <Logo />
        </div>
        <div
          className={`flex-1 overflow-y-auto overflow-x-hidden pb-4 transition-[padding] duration-200 ease-in-out ${isSideMenuOpen ? "pe-3" : "pe-0"}`}
        >
          {menuConfig.map((entry) => {
            switch (entry.type) {
              case "category":
                return (
                  <MenuCategory
                    key={entry.titleKey}
                    title={t(entry.titleKey)}
                  />
                );
              case "item":
                return (
                  <MenuItem
                    key={entry.path}
                    title={t(entry.titleKey)}
                    icon={<entry.Icon />}
                    path={entry.path}
                  />
                );
              case "submenu":
                return (
                  <MenuItemWithSubmenu
                    key={entry.titleKey}
                    title={t(entry.titleKey)}
                    icon={<entry.Icon />}
                    submenuItems={entry.submenuItems.map((si) => ({
                      title: t(si.titleKey),
                      path: si.path,
                      newTab: si.newTab,
                    }))}
                  />
                );
            }
          })}
        </div>
        <div
          onClick={toggleSideMenu}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleSideMenu();
            }
          }}
          tabIndex={0}
          role="button"
          aria-label={isSideMenuOpen ? "Collapse menu" : "Expand menu"}
          className="-me-3 1xl:-me-4 border-mainBorder hover:border-mainBorderHover border absolute h-6 w-6 1xl:w-7 1xl:h-7 bg-primaryBg rounded-full top-6 end-0 text-grayIcon text-secondaryText flex justify-center items-center cursor-pointer 1xl:-translate-y-[0.2rem] 3xl:translate-y-0"
        >
          {isSideMenuOpen ? <ArrowLeftIcon /> : <ArrowRightIcon />}
        </div>
      </div>
    </nav>
  );
};
