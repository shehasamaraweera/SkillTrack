import { NavLink, Outlet, useNavigate } from "react-router-dom";

const DashboardLayout = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const navItems = [
    { name: "Dashboard", icon: "⌂", path: "/dashboard" },
    { name: "Learning Goals", icon: "◎", path: "/goals" },
    { name: "Task Manager", icon: "☑", path: "/tasks", disabled: true },
    { name: "Resources", icon: "▤", path: "/resources", disabled: true },
    { name: "Projects", icon: "▣", path: "/projects", disabled: true },
    { name: "Analytics", icon: "▥", path: "/analytics", disabled: true },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar flex flex-col">
        {/* Logo */}
        <div className="mb-10 flex items-center gap-3 px-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl font-bold text-green-900 shadow-sm">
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
        <p className="mb-4 px-4 text-xs font-semibold uppercase tracking-widest text-green-300">
          Workspace
        </p>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) =>
            item.disabled ? (
              <div
                key={item.name}
                title="Coming soon"
                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-200/50"
              >
                <span className="flex h-7 w-7 items-center justify-center text-lg">
                  {item.icon}
                </span>

                <span>{item.name}</span>

                <span className="ml-auto rounded-md bg-green-800 px-2 py-1 text-[9px] font-medium text-green-200">
                  Soon
                </span>
              </div>
            ) : (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-white font-semibold text-green-900 shadow-sm"
                      : "text-green-100 hover:bg-green-800 hover:text-white"
                  }`
                }
              >
                <span className="flex h-7 w-7 items-center justify-center text-lg">
                  {item.icon}
                </span>

                <span>{item.name}</span>
              </NavLink>
            ),
          )}
        </nav>

        {/* Learning Reminder */}
        <div className="mt-8 rounded-2xl border border-green-700 bg-green-800/80 p-4">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-green-700 text-xl">
            💡
          </div>

          <h3 className="text-sm font-semibold text-white">Keep Learning!</h3>

          <p className="mt-2 text-xs leading-5 text-green-100">
            Small daily progress creates big results. Stay consistent and
            achieve your goals.
          </p>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mt-6 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-green-100 transition-all duration-200 hover:bg-red-500/20 hover:text-white"
        >
          <span className="text-lg">↪</span>
          Logout
        </button>

        {/* User Profile */}
        <div className="mt-4 flex items-center gap-3 border-t border-green-700 px-3 pt-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-700 font-bold text-white">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user.name || "Learner"}
            </p>

            <p className="text-xs text-green-200">Student Account</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-content">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
