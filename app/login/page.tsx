import Link from "next/link"
import { LayoutDashboardIcon, ShieldCheckIcon, ZapIcon } from "lucide-react"

import { LoginForm } from "@/components/login-form"

export default function LoginPage() {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      {/* Brand / marketing panel */}
      <section className="relative hidden flex-col justify-between bg-sidebar p-10 lg:flex">
        <div className="flex items-center gap-2 text-sidebar-foreground">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LayoutDashboardIcon className="size-5" />
          </div>
          <span className="text-lg font-semibold">Acme Admin</span>
        </div>

        <div className="flex flex-col gap-6">
          <h1 className="text-balance text-3xl font-semibold leading-tight text-sidebar-foreground">
            Manage your entire business from one beautiful dashboard.
          </h1>
          <ul className="flex flex-col gap-4 text-sidebar-foreground/80">
            <li className="flex items-center gap-3">
              <ZapIcon className="size-5 text-primary" />
              <span>Real-time analytics and reporting</span>
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheckIcon className="size-5 text-primary" />
              <span>Secure role-based access control</span>
            </li>
            <li className="flex items-center gap-3">
              <LayoutDashboardIcon className="size-5 text-primary" />
              <span>Fully customizable components</span>
            </li>
          </ul>
        </div>

        <p className="text-sm text-sidebar-foreground/60">
          &copy; {new Date().getFullYear()} Acme Inc. All rights reserved.
        </p>
      </section>

      {/* Form panel */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LayoutDashboardIcon className="size-5" />
            </div>
            <span className="text-lg font-semibold">Acme Admin</span>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-semibold tracking-tight">
              Welcome back
            </h2>
            <p className="text-sm text-muted-foreground">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <LoginForm />

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="#"
              className="font-medium text-primary hover:underline"
            >
              Contact sales
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
