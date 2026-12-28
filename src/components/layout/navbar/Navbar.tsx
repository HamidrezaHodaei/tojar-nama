"use client";

import { Building2, LayoutDashboard } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { useEffect, useMemo, useRef } from "react";

import { LogoutModal } from "@/components/auth/LogoutModal";
import { useLayoutStore } from "@/store/layoutStore";
import { BREAKPOINTS } from "@/styles/breakpoints";

import { CONTENT_MAX_WIDTH } from "../Layout";
import { Logo } from "../sideMenu/parts/Logo";
import { SideMenuMobile } from "../sideMenu/SideMenuMobile";
import { useNavbar } from "./hooks/useNavbar";
import { useNavbarModals } from "./hooks/useNavbarModals";
import { AboutModal } from "./parts/AboutModal";
import { ChangelogModal } from "./parts/ChangelogModal";
import { ContributingModal } from "./parts/ContributingModal";
import { FloatingMenuButton } from "./parts/FloatingMenuButton";
import { ThemeButton } from "./parts/ThemeButton";
import { UserMenuButton } from "./parts/UserMenuButton";

export const Navbar = () => {
  const t = useTranslations("navbar");
  const pathname = usePathname();
  const setIsLoggingOut = useLayoutStore((state) => state.setIsLoggingOut);
  const setIsLoggingIn = useLayoutStore((state) => state.setIsLoggingIn);
  const fixedNavbar = useLayoutStore((state) => state.fixedNavbar);
  const navbarRef = useRef<HTMLElement>(null);

  /** Clears login/logout transition flags on mount so stale state from a previous page doesn't persist. */
  useEffect(() => {
    setIsLoggingOut(false);
    setIsLoggingIn(false);
  }, [setIsLoggingOut, setIsLoggingIn]);

  /** Slides the navbar off-screen on scroll when not in fixed mode. Uses manual translateY because CSS sticky doesn't support hiding the navbar above the viewport. */
  useEffect(() => {
    if (fixedNavbar || typeof window === "undefined") return;

    const isDesktop = () => window.innerWidth >= BREAKPOINTS.xl;

    const handleScroll = () => {
      if (!navbarRef.current || !isDesktop()) return;
      navbarRef.current.style.transform = `translateY(-${Math.max(0, window.scrollY)}px)`;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    const navbarNode = navbarRef.current;
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (navbarNode) {
        navbarNode.style.transform = "";
      }
    };
  }, [fixedNavbar]);

  const {
    theme,
    currentLanguage,
    isMobileMenuOpen,
    toggleMobileMenu,
    isSideMenuOpen,
    closeMobileMenu,
    session,
    userIconBtnRef,
    themeDropdown,
    userDropdown,
    languageDropdown,
    selectTheme,
    searchDropdown,
    notificationsDropdown,
    navbarDropdowns,
  } = useNavbar();

  const {
    isLogoutModalOpen,
    isAboutModalOpen,
    isContributingModalOpen,
    isChangelogModalOpen,
    closeLogoutModal,
    closeAboutModal,
    closeContributingModal,
    closeChangelogModal,
    showLogoutModal,
    showAboutModal,
    showContributingModal,
    showChangelogModal,
  } = useNavbarModals();

  const modalActions = useMemo(
    () => ({
      showLogout: showLogoutModal,
      showAbout: showAboutModal,
      showChangelog: showChangelogModal,
      showContributing: showContributingModal,
    }),
    [
      showLogoutModal,
      showAboutModal,
      showChangelogModal,
      showContributingModal,
    ],
  );

  return (
    <>
      <header
        ref={navbarRef}
        className="ui-topbar w-full flex items-center z-30 fixed h-18 bg-primaryBg 3xl:h-20 border-b border-solid border-mainBorder"
        style={{ willChange: fixedNavbar ? "auto" : "transform" }}
      >
        {/* Placeholder for maintaining consistent spacing with page wrapper */}
        <div
          className={`hidden xl:block xl:w-57.5 1xl:min-w-62.5 3xl:min-w-67.5 h-12 transition-all duration-200 ease-in-out ${
            !isSideMenuOpen && "xl:!max-w-12 !w-12 xl:!min-w-18"
          }`}
        ></div>
        <div
          className={`px-6 xsm:pe-8 md:px-6 md:pe-8 xl:ps-3 xl:pe-2 2xl:px-4 z-40 w-full flex justify-between xl:mx-auto items-center gap-4 xl:gap-7 ${CONTENT_MAX_WIDTH}`}
        >
          <div className="flex items-center gap-4">
            <nav aria-label="بخش‌های اصلی" className="hidden md:flex items-center gap-1.5">
              {([["/", "داشبورد", LayoutDashboard], ["/m/companies", "شرکت‌ها", Building2]] as const).map(([href, name, Icon]) => {
                const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`ui-btn ui-tab xl:!hidden ${active ? "is-active" : ""}`}>
                    <Icon aria-hidden className="size-5" />
                    {name}
                  </Link>
                );
              })}
              <span className="hidden xl:block text-lg font-extrabold">شناسنامه و ارزیابی کسب‌وکارها</span>
            </nav>
            <div className="order-first flex xsm:ps-2 xl:hidden">
              <Logo compact />
            </div>
          </div>
          <div className="ui-actions flex items-center gap-2 z-[99]">
            <div className="hidden xl:flex" dir="ltr">
              <ThemeButton
                theme={theme}
                selectTheme={selectTheme}
                userDropdown={userDropdown}
                languageDropdown={languageDropdown}
                notificationsDropdown={notificationsDropdown}
                t={t}
              />
            </div>
            <div className="flex items-center ms-auto">
              <UserMenuButton
                userIconBtnRef={userIconBtnRef}
                closeMobileMenu={closeMobileMenu}
                userDropdown={userDropdown}
                navbarDropdowns={navbarDropdowns}
                modalActions={modalActions}
                session={session}
                theme={theme}
                currentLanguage={currentLanguage}
                selectTheme={selectTheme}
                t={t}
              />
            </div>
          </div>
        </div>
      </header>
      <SideMenuMobile isMobileMenuOpen={isMobileMenuOpen} />
      <FloatingMenuButton
        isMobileMenuOpen={isMobileMenuOpen}
        toggleMobileMenu={() => {
          toggleMobileMenu();
        }}
      />
      {isLogoutModalOpen && (
        <LogoutModal
          closeModal={closeLogoutModal}
          returnFocusRef={userIconBtnRef}
        />
      )}
      {isAboutModalOpen && (
        <AboutModal
          closeModal={closeAboutModal}
          returnFocusRef={userIconBtnRef}
        />
      )}
      {isContributingModalOpen && (
        <ContributingModal
          closeModal={closeContributingModal}
          returnFocusRef={userIconBtnRef}
        />
      )}
      {isChangelogModalOpen && (
        <ChangelogModal
          closeModal={closeChangelogModal}
          returnFocusRef={userIconBtnRef}
        />
      )}
    </>
  );
};
