"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronsUpDownIcon,
  FileStackIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  LayoutGridIcon,
  TagIcon,
  ShoppingCartIcon,
  ReceiptIcon,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

// Organized nav groups
const navOverview = [
  { title: "Dashboard", href: "/", icon: LayoutDashboardIcon },
]

const navTransaksi = [
  { title: "POS (Kasir)", href: "/pos", icon: ShoppingCartIcon },
  { title: "Riwayat Transaksi", href: "/transactions", icon: ReceiptIcon },
]

const navKatalog = [
  { title: "Produk", href: "/products", icon: PackageIcon },
  { title: "Kategori", href: "/categories", icon: LayoutGridIcon },
  { title: "Merek", href: "/brands", icon: TagIcon },
]

const navSistem = [
  { title: "Starter Page", href: "/starter", icon: FileStackIcon },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/login")
      router.refresh()
    } catch (err) {
      console.error("Logout failed:", err)
      router.push("/login")
    }
  }

  return (
    <Sidebar className="border-r border-sidebar-border/50">
      <SidebarHeader className="border-b border-sidebar-border/40 pb-3 pt-3 px-4 bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 px-1 select-none">
              <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary via-indigo-500 to-violet-600 text-primary-foreground shadow-md shadow-primary/20 ring-2 ring-primary/20 transition-all duration-300 hover:rotate-6">
                <ShoppingCartIcon className="size-5 stroke-[2]" />
              </div>
              <div className="flex flex-col gap-0.5 leading-none">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-foreground tracking-tight text-sm">Acme POS</span>
                  <span className="px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded-md uppercase tracking-wider">
                    PRO
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground font-medium">
                  Retail Workspace
                </span>
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="bg-sidebar/95 py-1.5 px-2 gap-1">
        {/* Overview (Dashboard) Group */}
        <SidebarGroup className="py-0.5">
          <SidebarMenu className="gap-0.5">
            {navOverview.map((item) => {
              const active = pathname === item.href
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={active}
                    render={<Link href={item.href} />}
                    className={cn(
                      "group/btn relative overflow-hidden transition-all duration-200 rounded-lg px-3 py-2.5 h-10 border-l-2 border-transparent",
                      active
                        ? "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent text-primary border-primary font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:translate-x-1 hover:bg-sidebar-accent/30"
                    )}
                  >
                    <item.icon className={cn(
                      "size-4 shrink-0 transition-transform duration-200 group-hover/btn:scale-110",
                      active ? "text-primary stroke-[2.2]" : "text-muted-foreground group-hover/btn:text-foreground"
                    )} />
                    <span className="truncate">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Transaksi Group */}
        <SidebarGroup className="py-0.5">
          <SidebarGroupLabel className="px-3 text-[10px] font-bold tracking-widest text-muted-foreground/60 uppercase select-none h-6">
            Transaksi
          </SidebarGroupLabel>
          <SidebarMenu className="gap-0.5 mt-0.5">
            {navTransaksi.map((item) => {
              const active = pathname === item.href
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={active}
                    render={<Link href={item.href} />}
                    className={cn(
                      "group/btn relative overflow-hidden transition-all duration-200 rounded-lg px-3 py-2.5 h-10 border-l-2 border-transparent",
                      active
                        ? "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent text-primary border-primary font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:translate-x-1 hover:bg-sidebar-accent/30"
                    )}
                  >
                    <item.icon className={cn(
                      "size-4 shrink-0 transition-transform duration-200 group-hover/btn:scale-110",
                      active ? "text-primary stroke-[2.2]" : "text-muted-foreground group-hover/btn:text-foreground"
                    )} />
                    <span className="truncate">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Katalog Barang Group */}
        <SidebarGroup className="py-0.5">
          <SidebarGroupLabel className="px-3 text-[10px] font-bold tracking-widest text-muted-foreground/60 uppercase select-none h-6">
            Katalog Barang
          </SidebarGroupLabel>
          <SidebarMenu className="gap-0.5 mt-0.5">
            {navKatalog.map((item) => {
              const active = pathname === item.href
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={active}
                    render={<Link href={item.href} />}
                    className={cn(
                      "group/btn relative overflow-hidden transition-all duration-200 rounded-lg px-3 py-2.5 h-10 border-l-2 border-transparent",
                      active
                        ? "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent text-primary border-primary font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:translate-x-1 hover:bg-sidebar-accent/30"
                    )}
                  >
                    <item.icon className={cn(
                      "size-4 shrink-0 transition-transform duration-200 group-hover/btn:scale-110",
                      active ? "text-primary stroke-[2.2]" : "text-muted-foreground group-hover/btn:text-foreground"
                    )} />
                    <span className="truncate">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Sistem Group */}
        <SidebarGroup className="py-0.5">
          <SidebarGroupLabel className="px-3 text-[10px] font-bold tracking-widest text-muted-foreground/60 uppercase select-none h-6">
            Sistem
          </SidebarGroupLabel>
          <SidebarMenu className="gap-0.5 mt-0.5">
            {navSistem.map((item) => {
              const active = pathname === item.href
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={active}
                    render={<Link href={item.href} />}
                    className={cn(
                      "group/btn relative overflow-hidden transition-all duration-200 rounded-lg px-3 py-2.5 h-10 border-l-2 border-transparent",
                      active
                        ? "bg-gradient-to-r from-primary/10 via-primary/5 to-transparent text-primary border-primary font-semibold shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:translate-x-1 hover:bg-sidebar-accent/30"
                    )}
                  >
                    <item.icon className={cn(
                      "size-4 shrink-0 transition-transform duration-200 group-hover/btn:scale-110",
                      active ? "text-primary stroke-[2.2]" : "text-muted-foreground group-hover/btn:text-foreground"
                    )} />
                    <span className="truncate">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/40 p-3 bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="w-full data-[state=open]:bg-sidebar-accent/50 transition-all rounded-xl p-2 h-12 flex items-center gap-3 border border-sidebar-border/20 shadow-2xs"
                  />
                }
              >
                <div className="relative">
                  <Avatar className="size-8 rounded-lg border border-sidebar-border/40 shadow-xs">
                    <AvatarFallback className="rounded-lg bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-bold text-xs select-none">
                      JD
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-sidebar" />
                </div>
                <div className="flex flex-col gap-0.5 text-left leading-none flex-1 min-w-0">
                  <span className="text-xs font-semibold text-foreground truncate">Jane Doe</span>
                  <span className="text-[10px] text-muted-foreground font-mono truncate">
                    admin@company.com
                  </span>
                </div>
                <ChevronsUpDownIcon className="size-3.5 text-muted-foreground/75 shrink-0" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="start"
                className="w-56 rounded-xl shadow-lg border border-sidebar-border"
              >
                <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal px-2.5 py-2 select-none">
                  <span className="text-xs font-bold text-foreground">Jane Doe</span>
                  <span className="text-[10px] text-muted-foreground font-mono">admin@company.com</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer rounded-lg mx-1 my-0.5 gap-2">
                  <LogOutIcon className="size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

