"use client";

import {
  Bot,
  Calendar,
  CircleDot,
  FolderGit2,
  GitPullRequest,
  Layers,
  LayoutDashboard,
  Newspaper,
  Plus,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoIcon } from "@/components/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavUser } from "./nav-user";

const MAIN_SITE = (
  process.env.NEXT_PUBLIC_RATTLESKIN_URL ?? "https://rattle.skin"
).replace(/\/+$/, "");

const navItems = [
  {
    external: false,
    icon: LayoutDashboard,
    title: "Dashboard",
    url: "/dashboard",
  },
  { external: false, icon: Bot, title: "AI Chat", url: "/dashboard/chat" },
  {
    external: false,
    icon: Calendar,
    title: "Meetings",
    url: "/dashboard/events",
  },
  {
    external: false,
    icon: Plus,
    title: "Create Meeting",
    url: "/dashboard/events/new",
  },
  {
    external: true,
    icon: GitPullRequest,
    title: "Pull Requests",
    url: `${MAIN_SITE}/?kind=pr#queue`,
  },
  {
    external: true,
    icon: CircleDot,
    title: "Issues",
    url: `${MAIN_SITE}/?kind=issue#queue`,
  },
  {
    external: true,
    icon: FolderGit2,
    title: "Watched Repos",
    url: `${MAIN_SITE}/#repos`,
  },
  {
    external: true,
    icon: Layers,
    title: "Projects",
    url: `${MAIN_SITE}/#projects`,
  },
  {
    external: false,
    icon: Newspaper,
    title: "Daily Digest",
    url: "/dashboard/digest",
  },
  { external: false, icon: User, title: "Profile", url: "/dashboard/profile" },
  {
    external: false,
    icon: Settings,
    title: "Settings",
    url: "/dashboard/settings",
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg border border-primary/40 bg-primary/10">
                  <LogoIcon className="size-5" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-mono font-semibold">
                    rattleskin
                  </span>
                  <span className="truncate font-mono text-muted-foreground text-xs">
                    rattle.skin
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      !item.external &&
                      (item.url === "/dashboard"
                        ? pathname === item.url
                        : pathname.startsWith(item.url))
                    }
                    tooltip={item.title}
                  >
                    {item.external ? (
                      <a href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </a>
                    ) : (
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
