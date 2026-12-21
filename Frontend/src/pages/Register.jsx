import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const normalizedEmail = formData.email.trim().toLowerCase();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await API.post("/api/users", {
        ...formData,
        email: normalizedEmail,
      });

      navigate("/login", { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7F4] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        {/* Branding Section */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#123B2A] p-8 text-white md:p-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

          <div className="relative z-10">
            {/* Logo */}
            <div className="mb-12 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl font-bold text-[#123B2A]">
                S
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  SkillTrack
                </h1>

                <p className="text-xs text-green-200">Learning Workspace</p>
              </div>
            </div>

            {/* Welcome Content */}
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-green-300">
              Start Your Journey
            </p>

            <h2 className="max-w-sm text-3xl font-bold leading-tight md:text-4xl">
              Build better habits. Achieve bigger goals.
            </h2>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-100">
              Create your personal learning workspace, organize your goals,
              manage your tasks, and track your progress.
            </p>

            {/* Benefits */}
            <div className="mt-9 space-y-4">
              {[
                "Organize your learning goals",
                "Track your daily progress",
                "Manage your learning journey",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-700 text-xs text-white">
                    ✓
                  </span>

                  <p className="text-sm text-green-100">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 mt-12 border-t border-green-700 pt-6">
            <p className="text-sm text-green-200">
              Your goals. Your progress. Your journey.
            </p>
          </div>
        </div>

        {/* Registration Form */}
        <div className="flex items-center justify-center p-8 md:p-12">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-800">
                Create Account
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Join SkillTrack and start your learning journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-xl border border-[#DCE8DE] bg-[#FAFCFA] px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-[#DCE8DE] bg-[#FAFCFA] px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-[#DCE8DE] bg-[#FAFCFA] px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-100"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Password must contain at least 8 characters.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#1B5E3B] py-3.5 text-sm font-semibold text-white shadow-md shadow-green-900/10 transition hover:bg-[#123B2A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            {/* Message */}
            {message && (
              <p className="mt-5 rounded-xl bg-red-50 p-3 text-center text-sm text-red-600">
                {message}
              </p>
            )}

            <div className="my-7 border-t border-slate-100" />

            {/* Login Link */}
            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#1B5E3B] hover:text-[#123B2A]"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
