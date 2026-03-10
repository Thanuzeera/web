"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { User, Settings, Lock, LogOut, Trash2, ChevronDown } from "lucide-react";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<any>(null);
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const isAuthPage = pathname === "/login" || pathname === "/register";

    useEffect(() => {
        const syncUser = () => {
            const stored = localStorage.getItem("user");
            setUser(stored ? JSON.parse(stored) : null);
        };
        syncUser();
        window.addEventListener("storage", syncUser);
        return () => window.removeEventListener("storage", syncUser);
    }, [pathname]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setOpen(false);
        router.push("/login");
    };

    return (
        <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center font-bold text-slate-900 text-sm">
                        FP
                    </div>
                    <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                        FitPulse
                    </span>
                </Link>

                {!isAuthPage && user && (
                    <div className="relative" ref={menuRef}>
                        <button
                            id="user-menu-btn"
                            onClick={() => setOpen(!open)}
                            className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 bg-slate-800 border border-slate-700 hover:border-cyan-500/50 transition-all"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 flex items-center justify-center font-bold text-white text-sm shadow-inner">
                                {user.username?.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-slate-200 hidden sm:block">
                                {user.username}
                            </span>
                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                        </button>

                        {open && (
                            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl py-1 overflow-hidden">
                                {/* User info header */}
                                <div className="px-4 py-3 border-b border-slate-800">
                                    <p className="text-sm font-semibold text-white">{user.username}</p>
                                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                                </div>

                                <div className="py-1">
                                    <Link
                                        href="/profile"
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                                    >
                                        <User className="w-4 h-4 text-cyan-400" />
                                        View Profile
                                    </Link>
                                    <Link
                                        href="/profile?tab=edit"
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                                    >
                                        <Settings className="w-4 h-4 text-indigo-400" />
                                        Update Profile
                                    </Link>
                                    <Link
                                        href="/profile?tab=password"
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                                    >
                                        <Lock className="w-4 h-4 text-amber-400" />
                                        Change Password
                                    </Link>
                                </div>

                                <div className="border-t border-slate-800 py-1">
                                    <Link
                                        href="/profile?tab=danger"
                                        onClick={() => setOpen(false)}
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete Account
                                    </Link>
                                    <button
                                        id="logout-btn"
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                                    >
                                        <LogOut className="w-4 h-4 text-slate-400" />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}
