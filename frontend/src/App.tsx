import { useState } from "react";
import { DashboardView } from "./components/DashBoardView.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import { Header } from "./components/Header.tsx";
import { Sidebar } from "./components/SideBar.tsx";
import type { NavItem, NavSection } from "./types/navigation";

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "live-lecture", label: "Live Lecture" },
  { id: "lecture-history", label: "Lecture History" },
  { id: "mind-maps", label: "Mind Maps" },
  { id: "settings", label: "Settings" },
];

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeTitle =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? "Dashboard";

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-slate-50 text-slate-900">
        <Sidebar
          items={NAV_ITEMS}
          activeSection={activeSection}
          onSelect={setActiveSection}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            title={activeTitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
            <DashboardView
              activeSection={activeSection}
              onNavigate={setActiveSection}
            />
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;