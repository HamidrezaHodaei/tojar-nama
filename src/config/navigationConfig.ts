import { Building2, Eye, Tags, LayoutDashboard } from "lucide-react";
import type { MenuConfigEntry } from "../components/layout/sideMenu/types";

/**
 * Central navigation config used by SideMenu, SideMenuMobile and search input.
 */
export const menuConfig: MenuConfigEntry[] = [
  { type: "category", titleKey: "overview" },
  { type: "item", titleKey: "dashboard", path: "/", Icon: LayoutDashboard },
  { type: "category", titleKey: "files" },
  { type: "item", titleKey: "companies", path: "/m/companies", Icon: Building2 },
  { type: "item", titleKey: "preview", path: "/m/preview", Icon: Eye },
  { type: "item", titleKey: "industries", path: "/m/industries", Icon: Tags },
];
