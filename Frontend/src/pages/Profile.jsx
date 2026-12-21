import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/api/users/profile");
        const profile = response.data.user;

        setFormData((prev) => ({
          ...prev,
          name: profile.name || "",
          email: profile.email || "",
        }));

        updateUser({
          id: profile.id,
          name: profile.name,
          email: profile.email,
          createdAt: profile.createdAt,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (formData.newPassword) {
      if (!formData.currentPassword) {
        setError("Enter your current password.");
        return;
      }

      if (formData.newPassword.length < 8) {
        setError("New password must contain at least 8 characters.");
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setError("New passwords do not match.");
        return;
      }
    } else if (formData.currentPassword || formData.confirmPassword) {
      setError("Enter a new password to change your password.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.put("/api/users/profile", {
        name: formData.name,
        email: formData.email,
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      updateUser(response.data.user);

      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));

      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setMessage("");
    setError("");
    navigate("/dashboard");
  };

  const initials = formData.name
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3.5 text-sm text-gray-800 outline-none transition duration-200 placeholder:text-gray-400 hover:border-green-300 focus:border-[#1B5E3B] focus:bg-white focus:ring-4 focus:ring-green-100";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F4F7F4]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-11 w-11 animate-spin rounded-full border-4 border-green-100 border-t-[#1B5E3B]" />
          <p className="font-semibold text-[#1B5E3B]">
            Preparing your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F4] px-4 py-6 md:px-8 md:py-9">
      <div className="mx-auto max-w-6xl">
        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#1B5E3B]">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              Account Management
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#123B2A] md:text-4xl">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-gray-500 md:text-base">
              Manage your personal details and keep your account secure.
            </p>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-green-300 hover:text-[#1B5E3B]"
          >
            <span>←</span>
            Back to Dashboard
          </button>
        </div>

        {/* Profile Hero */}
        <section className="relative mb-8 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123B2A] via-[#185239] to-[#28734A] p-7 text-white shadow-xl shadow-green-950/10 md:p-10">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-5 -top-16 h-60 w-60 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/2 h-52 w-52 rounded-full bg-white/[0.04] blur-2xl" />

          <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              {/* Avatar */}
              <div className="relative">
                <div className="flex h-28 w-28 items-center justify-center rounded-[30px] border-4 border-white/20 bg-gradient-to-br from-white to-green-100 text-4xl font-extrabold text-[#185239] shadow-xl md:h-32 md:w-32">
                  {initials || "U"}
                </div>

                <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full border-4 border-[#185239] bg-green-400 text-lg text-white">
                  ✓
                </span>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-green-200">
                  Welcome to your account
                </p>

                <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                  {formData.name || "Your Name"}
                </h2>

                <p className="mt-2 text-sm text-green-100/90 md:text-base">
                  {formData.email}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-green-50 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-green-300" />
                  Active SkillTrack Member
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md md:min-w-[190px]">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-200">
                Account Status
              </p>

              <p className="mt-2 text-2xl font-bold">
                <span className="mr-2 text-green-300">●</span>
                Active
              </p>

              <p className="mt-1 text-xs text-green-100/70">
                Your account is ready to use.
              </p>
            </div>
          </div>
        </section>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 animate-[fadeIn_0.3s_ease-out]">
            <span className="text-lg">!</span>
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 animate-[fadeIn_0.3s_ease-out]">
            <span className="text-lg">✓</span>
            <p>{message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-3">
            {/* Main Settings */}
            <div className="space-y-7 lg:col-span-2">
              {/* Personal Information */}
              <section className="rounded-[26px] border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md md:p-8">
                <div className="mb-7 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                    👤
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#123B2A] md:text-xl">
                      Personal Information
                    </h2>
                    <p className="mt-1 text-xs text-gray-500 md:text-sm">
                      Your basic account information.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Full Name</label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Enter your full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email Address</label>

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter your email address"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {/* Password Section */}
              <section className="rounded-[26px] border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md md:p-8">
                <div className="mb-7 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                    🔐
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#123B2A] md:text-xl">
                      Security Settings
                    </h2>

                    <p className="mt-1 text-xs text-gray-500 md:text-sm">
                      Keep your SkillTrack account protected.
                    </p>
                  </div>
                </div>

                <div className="mb-6 rounded-xl border border-green-100 bg-green-50/70 p-4">
                  <p className="text-sm font-semibold text-[#1B5E3B]">
                    Password protection
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-gray-600">
                    You can change your password at any time. Leave these fields
                    empty if you want to keep your current password.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>Current Password</label>

                    <input
                      type="password"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      autoComplete="current-password"
                      placeholder="Enter your current password"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className={labelClass}>New Password</label>

                      <input
                        type="password"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        placeholder="Minimum 8 characters"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Confirm New Password</label>

                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        placeholder="Confirm your password"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>ℹ</span>
                    Password must contain at least 8 characters.
                  </div>
                </div>
              </section>
            </div>

            {/* Right Sidebar */}
            <aside className="space-y-6">
              {/* Account Overview */}
              <section className="rounded-[26px] border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="mb-5 text-lg font-bold text-[#123B2A]">
                  Account Overview
                </h3>

                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-lg">
                      📧
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">Registered Email</p>
                      <p className="mt-1 break-all text-sm font-semibold text-gray-700">
                        {formData.email || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-lg">
                      📅
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Member Since</p>

                      <p className="mt-1 text-sm font-semibold text-gray-700">
                        {user?.createdAt
                          ? new Date(user.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "long",
                                year: "numeric",
                              },
                            )
                          : "SkillTrack Member"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-lg">
                      🛡️
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Account Security</p>
                      <p className="mt-1 text-sm font-semibold text-green-700">
                        Protected Account
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Profile Tips */}
              <section className="overflow-hidden rounded-[26px] bg-gradient-to-br from-[#123B2A] to-[#216342] p-6 text-white shadow-lg">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                  ✨
                </div>

                <h3 className="text-lg font-bold">Keep Growing!</h3>

                <p className="mt-3 text-sm leading-relaxed text-green-100">
                  Keep your account information up to date and continue building
                  your learning journey with SkillTrack.
                </p>

                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-3/4 rounded-full bg-green-300" />
                </div>

                <p className="mt-2 text-xs text-green-100/70">
                  Your learning journey starts here.
                </p>
              </section>
            </aside>
          </div>

          {/* Bottom Actions */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl border border-gray-200 bg-white px-7 py-3.5 text-sm font-semibold text-gray-600 transition hover:border-gray-300 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1B5E3B] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#123B2A] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <span>✓</span>
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
