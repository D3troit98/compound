import * as React from "react"
import { Link, NavLink, Outlet } from "react-router-dom"
import { Calculator, Flag, Library, LineChart, Menu, Target } from "lucide-react"

import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/app/theme-toggle"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const navItems = [
  { to: "/goals", label: "Goals", icon: Flag },
  { to: "/calculator", label: "Calculator", icon: Calculator },
  { to: "/compare", label: "Compare", icon: Target },
  { to: "/projections", label: "Projections", icon: LineChart },
  { to: "/library", label: "Library", icon: Library },
]

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-1">
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              isActive && "bg-muted text-foreground"
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </div>
  )
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-50 border-b bg-background/70 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2 font-medium">
            <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
              ₦
            </span>
            <span className="leading-none">Compound</span>
          </Link>

          <div className="hidden flex-1 items-center justify-center sm:flex">
            <NavItems />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:block">
              <Button asChild size="sm">
                <Link to="/calculator">Open</Link>
              </Button>
            </div>
            <ThemeToggle />
            <div className="sm:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" aria-label="Open menu">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  <Separator className="my-4" />
                  <NavItems onNavigate={() => setMobileOpen(false)} />
                  <Separator className="my-4" />
                  <Button asChild className="w-full">
                    <Link to="/calculator" onClick={() => setMobileOpen(false)}>
                      Open Calculator
                    </Link>
                  </Button>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground">
          <span>Built with Vite, Tailwind, shadcn/ui.</span>
          <span className="hidden sm:inline">Press "d" to toggle theme.</span>
        </div>
      </footer>
    </div>
  )
}
