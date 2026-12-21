import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await API.post("/api/users/login", formData);

      // Update authentication state
      login(response.data.token, response.data.user);

      setMessage("Login successful!");

      // Navigate immediately
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed. Please try again.",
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

            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-green-300">
              Welcome Back
            </p>

            <h2 className="max-w-sm text-3xl font-bold leading-tight md:text-4xl">
              Your learning journey continues here.
            </h2>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-100">
              Stay focused, manage your goals, and make progress every day. Your
              next achievement starts with one step.
            </p>
          </div>

          <div className="relative z-10 mt-14 border-t border-green-700 pt-6">
            <p className="text-sm text-green-200">
              Learn consistently. Grow confidently.
            </p>
          </div>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-8 md:p-12">
          <div className="w-full max-w-sm">
            <div className="mb-9">
              <h2 className="text-3xl font-bold text-slate-800">Sign In</h2>

              <p className="mt-2 text-sm text-slate-500">
                Enter your account details to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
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
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-xl border border-[#DCE8DE] bg-[#FAFCFA] px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#1B5E3B] py-3.5 text-sm font-semibold text-white shadow-md shadow-green-900/10 transition hover:bg-[#123B2A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Message */}
            {message && (
              <p
                className={`mt-5 rounded-xl p-3 text-center text-sm ${
                  message === "Login successful!"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {message}
              </p>
            )}

            <div className="my-7 border-t border-slate-100" />

            {/* Register Link */}
            <p className="text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#1B5E3B] hover:text-[#123B2A]"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
