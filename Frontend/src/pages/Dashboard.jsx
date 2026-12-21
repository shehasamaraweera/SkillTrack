import { Link } from "react-router-dom";

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const stats = [
    { title: "Active Goals", value: "05", icon: "🎯", note: "+2 this week" },
    {
      title: "Completed Tasks",
      value: "12",
      icon: "✓",
      note: "Great progress",
    },
    { title: "Learning Hours", value: "24", icon: "◷", note: "This month" },
    { title: "Current Streak", value: "07", icon: "🔥", note: "Days in a row" },
  ];

  const progress = [
    { title: "Web Development", value: 80 },
    { title: "Programming", value: 60 },
    { title: "Database Management", value: 45 },
  ];

  const tasks = [
    {
      title: "Complete React Tutorial",
      category: "Web Development",
      status: "Pending",
    },
    {
      title: "Practice JavaScript",
      category: "Programming",
      status: "Completed",
    },
    {
      title: "Learn MongoDB",
      category: "Database",
      status: "Pending",
    },
  ];

  return (
    <div className="w-full">
      {/* Header */}
      <header className="mb-9 flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="mb-2 text-sm font-semibold tracking-wide text-green-700">
            YOUR LEARNING SPACE
          </p>

          <h2 className="text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
            Welcome back, {user.name || "Learner"}!
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Here is an overview of your learning progress.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-green-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-800">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              {user.name || "User"}
            </p>
            <p className="text-xs text-slate-400">Student</p>
          </div>
        </div>
      </header>

      {/* Overview */}
      <section className="mb-8">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-slate-800">Overview</h3>
          <p className="mt-1 text-sm text-slate-500">
            Your learning activity at a glance
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.title} className="stat-card">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-xl text-green-700">
                  {stat.icon}
                </div>
              </div>

              <h3 className="text-3xl font-bold tracking-tight text-slate-800">
                {stat.value}
                {stat.title === "Current Streak" && (
                  <span className="ml-2 text-base font-medium text-slate-400">
                    days
                  </span>
                )}
              </h3>

              <p className="mt-2 text-xs font-medium text-green-700">
                {stat.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Learning Progress and Recent Tasks */}
      <section className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Learning Progress */}
        <div className="page-card">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Learning Progress
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Track your learning journey
              </p>
            </div>

            <span className="rounded-xl bg-green-50 px-3 py-2 text-sm font-bold text-green-700">
              65%
            </span>
          </div>

          <div className="mb-8 rounded-2xl bg-green-50 p-5">
            <div className="mb-3 flex justify-between text-sm">
              <span className="font-semibold text-slate-700">
                Overall completion
              </span>

              <span className="font-bold text-green-700">65%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-green-100">
              <div className="h-full w-[65%] rounded-full bg-green-700" />
            </div>

            <p className="mt-3 text-xs text-slate-500">
              You are making good progress. Keep going!
            </p>
          </div>

          <div className="space-y-6">
            {progress.map((item) => (
              <div key={item.title}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-600">
                    {item.title}
                  </span>

                  <span className="font-semibold text-green-800">
                    {item.value}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-green-100">
                  <div
                    className="h-full rounded-full bg-green-700 transition-all"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/goals"
            className="mt-7 inline-flex text-sm font-semibold text-green-700 hover:text-green-900"
          >
            Manage your learning goals →
          </Link>
        </div>

        {/* Recent Tasks */}
        <div className="page-card">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800">Recent Tasks</h3>

            <p className="mt-1 text-sm text-slate-400">
              Your latest activities
            </p>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.title}
                className="flex items-center justify-between gap-3 rounded-xl border border-green-100 p-4 transition hover:bg-green-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-800">
                    ✓
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-700">
                      {task.title}
                    </h4>

                    <p className="mt-1 text-xs text-slate-400">
                      {task.category}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    task.status === "Completed"
                      ? "bg-green-100 text-green-800"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {task.status}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-green-50 p-4">
            <p className="text-sm font-semibold text-green-900">
              Stay organized!
            </p>

            <p className="mt-1 text-xs text-green-700">
              Complete your pending tasks to stay on track.
            </p>
          </div>
        </div>
      </section>

      {/* Motivation */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-green-900 to-green-700 p-7 text-white md:p-9">
        <div className="max-w-xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-green-200">
            Your daily reminder
          </p>

          <h3 className="text-2xl font-bold md:text-3xl">
            Keep Moving Forward!
          </h3>

          <p className="mt-3 text-sm leading-6 text-green-100">
            Every small step brings you closer to your goals. Stay consistent,
            keep learning, and celebrate your progress.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-8 text-center text-xs text-slate-400">
        © 2026 SkillTrack. Keep learning, keep growing.
      </footer>
    </div>
  );
};

export default Dashboard;
