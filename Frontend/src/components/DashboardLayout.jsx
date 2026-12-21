import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", icon: "⌂", path: "/dashboard" },
    { name: "Learning Goals", icon: "◎", path: "/goals" },
    { name: "Task Manager", icon: "☑", path: "/tasks" },
    { name: "Resources", icon: "▤", path: "/resources" },
    { name: "Projects", icon: "▣", path: "/projects" },
    { name: "Analytics", icon: "▥", path: "/analytics" },
    { name: "My Profile", icon: "👤", path: "/profile" },
  ];

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl font-bold text-green-900 shadow-sm">
          S
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            SkillTrack
          </h1>
          <p className="text-xs text-green-200">Learning Workspace</p>
        </div>
      </div>

      {/* Navigation */}
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-green-300">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 ${
                isActive
                  ? "bg-white font-semibold text-green-900 shadow-sm"
                  : "text-green-100 hover:bg-green-800 hover:text-white"
              }`
            }
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center text-lg">
              {item.icon}
            </span>

            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Learning Reminder */}
      <div className="mt-6 rounded-2xl border border-green-700 bg-green-800/80 p-4">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-green-700 text-xl">
          💡
        </div>

        <h3 className="text-sm font-semibold text-white">Keep Learning!</h3>

        <p className="mt-2 text-xs leading-5 text-green-100">
          Small daily progress creates big results. Stay consistent and achieve
          your goals.
        </p>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-green-100 transition-all duration-200 hover:bg-red-500/20 hover:text-white"
      >
        <span className="text-lg">↪</span>
        Logout
      </button>

      {/* User Profile */}
      <div className="mt-4 flex items-center gap-3 border-t border-green-700 px-2 pt-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-700 font-bold text-white">
          {(user?.name || "U").charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {user?.name || "Learner"}
          </p>

          <p className="text-xs text-green-200">Student Account</p>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F4F7F4] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:overflow-y-auto lg:bg-[#123B2A] lg:px-5 lg:py-7">
        {sidebarContent}
      </aside>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[60] flex w-[280px] max-w-[85vw] flex-col overflow-y-auto bg-[#123B2A] px-5 py-6 shadow-2xl transition-transform duration-300 lg:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="mb-5 flex justify-end">
          <button
            onClick={closeMobileMenu}
            className="rounded-lg p-2 text-white hover:bg-green-800"
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        {sidebarContent}
      </aside>

      {/* Main Section */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-64">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-green-100 bg-white px-4 shadow-sm sm:px-6 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl text-green-900 transition hover:bg-green-50"
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              ☰
            </button>

            <div>
              <h1 className="text-lg font-bold text-[#123B2A]">SkillTrack</h1>
              <p className="text-[10px] text-gray-500">Learning Workspace</p>
            </div>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 font-bold text-green-900">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
        </header>

        {/* Page Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
