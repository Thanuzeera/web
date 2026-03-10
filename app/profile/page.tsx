"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    User, Settings, Lock, Trash2, LogOut,
    CheckCircle, Activity, ChevronLeft, Eye, EyeOff, Shield
} from "lucide-react";
import Link from "next/link";

const GOAL_OPTIONS = [
    "Weight Loss", "Muscle Gain", "Endurance", "Flexibility",
    "Better Sleep", "Mental Health", "General Fitness", "Marathon Training"
];

type Tab = "view" | "edit" | "password" | "danger";

function ProfileContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState<Tab>((searchParams.get("tab") as Tab) || "view");
    const [user, setUser] = useState<any>(null);

    // Edit profile state
    const [bio, setBio] = useState("");
    const [goals, setGoals] = useState<string[]>([]);
    const [editLoading, setEditLoading] = useState(false);
    const [editMsg, setEditMsg] = useState({ type: "", text: "" });

    // Password state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [pwLoading, setPwLoading] = useState(false);
    const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

    // Delete state
    const [deleteConfirm, setDeleteConfirm] = useState("");
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteMsg, setDeleteMsg] = useState({ type: "", text: "" });

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (!stored) { router.push("/login"); return; }
        const parsed = JSON.parse(stored);
        setUser(parsed);
        setBio(parsed.bio || "");
        setGoals(parsed.fitnessGoals || []);
    }, [router]);

    useEffect(() => {
        const tab = searchParams.get("tab") as Tab;
        if (tab) setActiveTab(tab);
    }, [searchParams]);

    const toggleGoal = (goal: string) =>
        setGoals(prev => prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setEditLoading(true);
        setEditMsg({ type: "", text: "" });
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:8080/api/users/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ bio, fitnessGoals: goals }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to update profile");
            const updated = { ...user, bio, fitnessGoals: goals };
            localStorage.setItem("user", JSON.stringify(updated));
            setUser(updated);
            window.dispatchEvent(new Event("storage"));
            setEditMsg({ type: "success", text: "Profile updated successfully!" });
        } catch (err: any) {
            setEditMsg({ type: "error", text: err.message });
        } finally {
            setEditLoading(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setPwMsg({ type: "error", text: "New passwords do not match" });
            return;
        }
        setPwLoading(true);
        setPwMsg({ type: "", text: "" });
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:8080/api/users/change-password", {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ currentPassword, newPassword }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to change password");
            setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
            setPwMsg({ type: "success", text: "Password changed successfully!" });
        } catch (err: any) {
            setPwMsg({ type: "error", text: err.message });
        } finally {
            setPwLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirm !== user?.username) {
            setDeleteMsg({ type: "error", text: "Username does not match" });
            return;
        }
        setDeleteLoading(true);
        setDeleteMsg({ type: "", text: "" });
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:8080/api/users/profile", {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to delete account");
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            router.push("/register");
        } catch (err: any) {
            setDeleteMsg({ type: "error", text: err.message });
            setDeleteLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    };

    if (!user) return null;

    const tabs: { id: Tab; label: string; icon: any; color: string }[] = [
        { id: "view", label: "View Profile", icon: User, color: "text-cyan-400" },
        { id: "edit", label: "Edit Profile", icon: Settings, color: "text-indigo-400" },
        { id: "password", label: "Change Password", icon: Lock, color: "text-amber-400" },
        { id: "danger", label: "Danger Zone", icon: Shield, color: "text-rose-400" },
    ];

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-950 px-4 py-10">
            <div className="mx-auto w-full max-w-2xl space-y-6">

                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
                        <ChevronLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">Account Settings</h1>
                        <p className="text-sm text-slate-400 mt-1">Manage your profile and account preferences</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 rounded-xl bg-slate-900 border border-slate-800 p-1">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-2 text-xs font-medium transition-all ${activeTab === tab.id
                                    ? "bg-slate-800 text-white shadow"
                                    : "text-slate-500 hover:text-slate-300"
                                    }`}
                            >
                                <Icon className={`h-3.5 w-3.5 ${activeTab === tab.id ? tab.color : ""}`} />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Tab Content */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">

                    {/* VIEW PROFILE */}
                    {activeTab === "view" && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white">@{user.username}</h2>
                                    <p className="text-slate-400 text-sm mt-0.5">{user.email}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Bio</p>
                                    <p className="text-slate-300 text-sm leading-relaxed bg-slate-800/50 rounded-xl px-4 py-3 border border-slate-700/50">
                                        {user.bio || <span className="text-slate-500 italic">No bio yet. Add one in Edit Profile!</span>}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Fitness Goals</p>
                                    {user.fitnessGoals?.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {user.fitnessGoals.map((g: string) => (
                                                <span key={g} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium">
                                                    <CheckCircle className="w-3 h-3" /> {g}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-slate-500 italic text-sm">No goals set yet.</p>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={() => setActiveTab("edit")}
                                className="w-full rounded-xl bg-cyan-500 py-3 text-sm font-semibold text-white hover:bg-cyan-400 transition-colors shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                            >
                                Edit Profile
                            </button>
                        </div>
                    )}

                    {/* EDIT PROFILE */}
                    {activeTab === "edit" && (
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <h2 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                                <Settings className="h-5 w-5 text-indigo-400" /> Edit Profile
                            </h2>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-slate-300">Username</label>
                                <div className="px-4 py-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-500 font-mono text-sm">
                                    @{user.username}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-slate-300">Bio</label>
                                <textarea
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    rows={4}
                                    className="mt-1 block w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors"
                                    placeholder="Tell the community about your fitness journey..."
                                    maxLength={250}
                                />
                                <p className="text-xs text-slate-500 text-right">{bio.length}/250</p>
                            </div>

                            <div className="space-y-3">
                                <label className="block text-sm font-medium text-slate-300 flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-cyan-400" /> Fitness Goals
                                </label>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {GOAL_OPTIONS.map((goal) => {
                                        const selected = goals.includes(goal);
                                        return (
                                            <button
                                                key={goal}
                                                type="button"
                                                onClick={() => toggleGoal(goal)}
                                                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${selected
                                                    ? "border-cyan-500 bg-cyan-500/10 text-cyan-300"
                                                    : "border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-600"
                                                    }`}
                                            >
                                                {goal}
                                                {selected && <CheckCircle className="h-3.5 w-3.5 text-cyan-500 shrink-0" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {editMsg.text && (
                                <div className={`rounded-xl p-3 border text-sm text-center ${editMsg.type === "success"
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                    : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                    }`}>
                                    {editMsg.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={editLoading}
                                className="w-full rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white hover:bg-indigo-400 transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                            >
                                {editLoading ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    )}

                    {/* CHANGE PASSWORD */}
                    {activeTab === "password" && (
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <h2 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                                <Lock className="h-5 w-5 text-amber-400" /> Change Password
                            </h2>

                            {[
                                { label: "Current Password", val: currentPassword, set: setCurrentPassword, show: showCurrent, toggle: () => setShowCurrent(v => !v) },
                                { label: "New Password", val: newPassword, set: setNewPassword, show: showNew, toggle: () => setShowNew(v => !v) },
                                { label: "Confirm New Password", val: confirmPassword, set: setConfirmPassword, show: showNew, toggle: () => setShowNew(v => !v) },
                            ].map(({ label, val, set, show, toggle }) => (
                                <div key={label} className="space-y-1">
                                    <label className="block text-sm font-medium text-slate-300">{label}</label>
                                    <div className="relative">
                                        <input
                                            type={show ? "text" : "password"}
                                            value={val}
                                            onChange={(e) => set(e.target.value)}
                                            required
                                            className="block w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 pr-12 text-white placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-colors"
                                            placeholder="••••••••"
                                        />
                                        <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300">
                                            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {pwMsg.text && (
                                <div className={`rounded-xl p-3 border text-sm text-center ${pwMsg.type === "success"
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                    : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                    }`}>
                                    {pwMsg.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={pwLoading}
                                className="w-full rounded-xl bg-amber-500 py-3 text-sm font-semibold text-white hover:bg-amber-400 transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                            >
                                {pwLoading ? "Updating..." : "Update Password"}
                            </button>
                        </form>
                    )}

                    {/* DANGER ZONE */}
                    {activeTab === "danger" && (
                        <div className="space-y-8">
                            <h2 className="text-xl font-semibold text-slate-200 flex items-center gap-2">
                                <Shield className="h-5 w-5 text-rose-400" /> Danger Zone
                            </h2>

                            {/* Logout */}
                            <div className="rounded-xl border border-slate-700 p-5 space-y-3">
                                <div className="flex items-center gap-3">
                                    <LogOut className="h-5 w-5 text-slate-400" />
                                    <div>
                                        <p className="font-medium text-slate-200">Logout</p>
                                        <p className="text-xs text-slate-400">Sign out of your account on this device</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full rounded-xl border border-slate-600 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                                >
                                    Logout
                                </button>
                            </div>

                            {/* Delete Account */}
                            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-5 space-y-4">
                                <div className="flex items-start gap-3">
                                    <Trash2 className="h-5 w-5 text-rose-400 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="font-medium text-rose-300">Delete Account</p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            This will permanently delete your account and all your data. This action cannot be undone.
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-300">
                                        Type <span className="font-mono text-rose-400">{user.username}</span> to confirm
                                    </label>
                                    <input
                                        type="text"
                                        value={deleteConfirm}
                                        onChange={(e) => setDeleteConfirm(e.target.value)}
                                        className="block w-full rounded-xl border border-rose-500/30 bg-slate-950 px-4 py-3 text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 transition-colors"
                                        placeholder={user.username}
                                    />
                                </div>

                                {deleteMsg.text && (
                                    <div className="rounded-xl p-3 border bg-rose-500/10 border-rose-500/20 text-rose-400 text-sm text-center">
                                        {deleteMsg.text}
                                    </div>
                                )}

                                <button
                                    onClick={handleDeleteAccount}
                                    disabled={deleteLoading || deleteConfirm !== user.username}
                                    className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {deleteLoading ? "Deleting..." : "Delete My Account"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><Activity className="w-8 h-8 animate-spin text-cyan-500" /></div>}>
            <ProfileContent />
        </Suspense>
    );
}
