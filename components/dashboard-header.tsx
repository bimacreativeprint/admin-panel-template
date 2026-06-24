"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { BellIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/pos": "Point of Sale (Kasir)",
  "/transactions": "Riwayat Transaksi",
  "/products": "Daftar Produk",
  "/categories": "Kategori",
  "/brands": "Merek",
  "/starter": "Starter Page",
}

export function DashboardHeader() {
  const pathname = usePathname()
  const title = titles[pathname] ?? "Dashboard"
  const isHome = pathname === "/"

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      
      <Breadcrumb>
        <BreadcrumbList>
          {!isHome ? (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/" />}>Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          ) : (
            <BreadcrumbItem>
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Notifications" className="rounded-xl">
          <BellIcon className="size-4" />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  )
}

