"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchCurrentUserProfile, updateUserProfile, changeUserPassword } from "@/lib/api";
import {
  User,
  Mail,
  Phone,
  Globe,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  KeyRound,
  Calendar,
  Sparkles,
  Shield,
} from "lucide-react";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Input,
  PasswordInput,
  useToast,
} from "@/components/ui";

export default function ProfilePage() {
  const { user } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Profile Form State
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [seniorMode, setSeniorMode] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);
  const [pwdError, setPwdError] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await fetchCurrentUserProfile();
      setProfile(data);
      if (data.profile) {
        setFullName(data.profile.full_name || "");
        setPhoneNumber(data.profile.phone_number || "");
        setPreferredLanguage(data.profile.preferred_language || "en");
        setSeniorMode(Boolean(data.profile.senior_mode));
      }
    } catch {
      // User may be guest
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);
    setProfileSaving(true);

    try {
      const updated = await updateUserProfile({
        full_name: fullName,
        phone_number: phoneNumber,
        preferred_language: preferredLanguage,
        senior_mode: seniorMode,
      });
      setProfile(updated);
      setProfileSuccess("Profile updated successfully!");
      toastSuccess("Profile details updated.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update profile.";
      setProfileError(msg);
      toastError(msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSuccess(null);
    setPwdError(null);

    if (newPassword.length < 8) {
      setPwdError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError("New passwords do not match.");
      return;
    }

    setPwdSaving(true);
    try {
      await changeUserPassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setPwdSuccess("Password changed successfully.");
      toastSuccess("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to change password.";
      setPwdError(msg);
      toastError(msg);
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="ACCOUNT"
        categoryIcon={<User className="w-3.5 h-3.5 text-emerald-400" />}
        title="My Profile & Security"
        description="Manage your account identity, security credentials, and preferred accessibility preferences."
        breadcrumbs={[
          { label: "Account" },
          { label: "Profile" },
        ]}
      />

      {/* Profile Overview Card */}
      <Card className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-emerald-500/20 shrink-0">
            {fullName ? fullName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {fullName || user?.full_name || "Verified Citizen"}
              </h2>
              <Badge variant="success" size="sm">
                {profile?.role || user?.role || "CITIZEN"}
              </Badge>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {profile?.email || user?.email || "citizen@suraksha.local"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Protected Account
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch md:self-auto">
          <div className="p-3 bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 rounded-xl text-center flex-1 md:flex-initial">
            <span className="block text-[10px] text-slate-400 font-semibold uppercase">Language</span>
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono">
              {preferredLanguage === "kn" ? "ಕನ್ನಡ (KN)" : preferredLanguage === "hi" ? "हिन्दी (HI)" : "English (EN)"}
            </span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 rounded-xl text-center flex-1 md:flex-initial">
            <span className="block text-[10px] text-slate-400 font-semibold uppercase">Senior Mode</span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {seniorMode ? "ACTIVE" : "STANDARD"}
            </span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Personal Details Form */}
        <Card className="p-6 space-y-5">
          <CardHeader className="p-0">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-500" />
              <span>Personal Information</span>
            </CardTitle>
            <CardDescription>
              Update your citizen display name and contact preferences.
            </CardDescription>
          </CardHeader>

          {profileSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs">
              {profileSuccess}
            </div>
          )}
          {profileError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
              {profileError}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name"
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white font-mono outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Preferred Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="profileSenior"
                checked={seniorMode}
                onChange={(e) => setSeniorMode(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
              <label htmlFor="profileSenior" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                Enable Senior Citizen Large-Text Mode
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={profileSaving}
              className="w-full"
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Profile Changes
            </Button>
          </form>
        </Card>

        {/* Password Management Form */}
        <Card className="p-6 space-y-5">
          <CardHeader className="p-0">
            <CardTitle className="text-base flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-500" />
              <span>Password &amp; Security</span>
            </CardTitle>
            <CardDescription>
              Update your account master password. Must be at least 8 characters.
            </CardDescription>
          </CardHeader>

          {pwdSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs">
              {pwdSuccess}
            </div>
          )}
          {pwdError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
              {pwdError}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Current Password
              </label>
              <PasswordInput
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                New Password
              </label>
              <PasswordInput
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Confirm New Password
              </label>
              <PasswordInput
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
              />
            </div>

            <Button
              type="submit"
              variant="outline"
              loading={pwdSaving}
              disabled={!currentPassword || !newPassword || !confirmPassword}
              className="w-full"
              leftIcon={<Lock className="w-4 h-4" />}
            >
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
