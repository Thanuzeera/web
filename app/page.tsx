"use client";

import { Activity, Flame, Heart, HeartPulse, PlayCircle, Send, User as UserIcon, Plus, X, Youtube } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const CATEGORIES = ["HIIT", "Strength", "Yoga", "Cardio", "Flexibility", "Other"] as const;
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

const DIFFICULTY_COLORS: Record<string, string> = {
    Beginner: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    Intermediate: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    Advanced: "text-rose-400 bg-rose-500/10 border-rose-500/20",
};

const CATEGORY_COLORS: Record<string, string> = {
    HIIT: "text-orange-400",
    Strength: "text-blue-400",
    Yoga: "text-purple-400",
    Cardio: "text-green-400",
    Flexibility: "text-pink-400",
    Other: "text-slate-400",
};

/** Extract YouTube video ID from a URL or raw ID string */
function extractYouTubeId(input: string): string {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    ];
    for (const pat of patterns) {
        const match = input.match(pat);
        if (match) return match[1];
    }
    // Assume it's already a raw ID if 11 chars
    if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) return input.trim();
    return input.trim();
}

export default function Dashboard() {
    const router = useRouter();
    const [activeVideo, setActiveVideo] = useState<string | null>(null);
    const [posts, setPosts] = useState<any[]>([]);
    const [workouts, setWorkouts] = useState<any[]>([]);
    const [newPostContent, setNewPostContent] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    // Upload form
    const [showUploadForm, setShowUploadForm] = useState(false);
    const [ytUrl, setYtUrl] = useState("");
    const [wtTitle, setWtTitle] = useState("");
    const [wtDesc, setWtDesc] = useState("");
    const [wtCategory, setWtCategory] = useState<string>(CATEGORIES[0]);
    const [wtDifficulty, setWtDifficulty] = useState<string>(DIFFICULTIES[0]);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [uploadMsg, setUploadMsg] = useState({ type: "", text: "" });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");
        if (!storedUser || !token) { router.push("/login"); return; }
        setUser(JSON.parse(storedUser));
        fetchFeed(token);
        fetchWorkouts(token);
    }, [router]);

    const fetchFeed = async (token: string) => {
        try {
            const res = await fetch("http://localhost:8080/api/feed", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setPosts(data.data);
        } catch (err) {
            console.error("Failed to fetch feed", err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchWorkouts = async (token: string) => {
        try {
            const res = await fetch("http://localhost:8080/api/workouts", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setWorkouts(data.data);
        } catch (err) {
            console.error("Failed to fetch workouts", err);
        }
    };

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim()) return;
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://localhost:8080/api/posts", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ content: newPostContent }),
            });
            if (res.ok) { setNewPostContent(""); fetchFeed(token!); }
        } catch (err) {
            console.error("Failed to create post", err);
        }
    };

    const handleUploadWorkout = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploadMsg({ type: "", text: "" });
        const videoId = extractYouTubeId(ytUrl);
        if (!videoId) {
            setUploadMsg({ type: "error", text: "Please enter a valid YouTube URL or video ID." });
            return;
        }
        setUploadLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:8080/api/workouts", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({
                    title: wtTitle,
                    description: wtDesc,
                    youtubeVideoId: videoId,
                    category: wtCategory,
                    difficultyLevel: wtDifficulty,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to upload");
            setUploadMsg({ type: "success", text: "Masterclass submitted! 🎉" });
            setYtUrl(""); setWtTitle(""); setWtDesc("");
            setWtCategory(CATEGORIES[0]); setWtDifficulty(DIFFICULTIES[0]);
            fetchWorkouts(token!);
            setTimeout(() => { setShowUploadForm(false); setUploadMsg({ type: "", text: "" }); }, 2000);
        } catch (err: any) {
            setUploadMsg({ type: "error", text: err.message });
        } finally {
            setUploadLoading(false);
        }
    };

    if (isLoading || !user) {
        return <div className="flex h-screen items-center justify-center"><Activity className="w-8 h-8 animate-spin text-cyan-500" /></div>;
    }

    return (
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* ── Left Column: Social Feed ── */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Activity className="w-6 h-6 text-cyan-400" /> Community Feed
                        </h2>
                    </div>

                    {/* Create Post Widget */}
                    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl">
                        <form onSubmit={handleCreatePost} className="flex gap-4">
                            <div className="w-10 h-10 shrink-0 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 border border-slate-700">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 flex gap-2">
                                <input
                                    type="text"
                                    value={newPostContent}
                                    onChange={(e) => setNewPostContent(e.target.value)}
                                    placeholder="Share your fitness update..."
                                    className="flex-1 bg-slate-800/50 rounded-xl px-4 text-sm text-white placeholder-slate-400 border border-slate-700 focus:outline-none focus:border-cyan-500 transition-colors"
                                />
                                <button
                                    type="submit"
                                    disabled={!newPostContent.trim()}
                                    className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-white p-3 rounded-xl transition-colors shadow-[0_0_10px_rgba(6,182,212,0.3)]"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </form>
                    </div>

                    {posts.length === 0 ? (
                        <div className="text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800/50">
                            <h3 className="text-slate-400">No posts yet. Start following people or share an update!</h3>
                        </div>
                    ) : (
                        posts.map((post) => (
                            <div key={post._id} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 hover:border-slate-700 transition-colors shadow-lg">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-500 flex items-center justify-center font-bold text-white shadow-inner">
                                            {post.userId?.username?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-slate-200">{post.userId?.username}</h3>
                                            <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</p>
                                        </div>
                                    </div>
                                </div>

                                <p className="mt-4 text-slate-300 leading-relaxed text-[15px]">{post.content}</p>

                                {post.health_snapshot && Object.keys(post.health_snapshot).length > 0 && (
                                    <div className="mt-4 bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 flex flex-wrap gap-4 items-center">
                                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-2">Health Snapshot</div>
                                        {post.health_snapshot.steps && (
                                            <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                                                <Activity className="w-4 h-4" />
                                                <span className="font-semibold text-sm">{post.health_snapshot.steps.toLocaleString()}</span>
                                                <span className="text-xs opacity-70">steps</span>
                                            </div>
                                        )}
                                        {post.health_snapshot.calories && (
                                            <div className="flex items-center gap-1.5 text-orange-400 bg-orange-500/10 px-3 py-1.5 rounded-lg border border-orange-500/20">
                                                <Flame className="w-4 h-4" />
                                                <span className="font-semibold text-sm">{post.health_snapshot.calories}</span>
                                                <span className="text-xs opacity-70">kcal</span>
                                            </div>
                                        )}
                                        {post.health_snapshot.heartRateAvg && (
                                            <div className="flex items-center gap-1.5 text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20">
                                                <HeartPulse className="w-4 h-4" />
                                                <span className="font-semibold text-sm">{post.health_snapshot.heartRateAvg}</span>
                                                <span className="text-xs opacity-70">bpm</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* ── Right Column: Masterclasses ── */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <PlayCircle className="w-6 h-6 text-indigo-400" /> Masterclasses
                        </h2>
                        <button
                            onClick={() => { setShowUploadForm(v => !v); setUploadMsg({ type: "", text: "" }); }}
                            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                        >
                            {showUploadForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            {showUploadForm ? "Cancel" : "Add Video"}
                        </button>
                    </div>

                    {/* ── Upload Form ── */}
                    {showUploadForm && (
                        <div className="bg-slate-900 rounded-2xl border border-indigo-500/30 p-5 space-y-4 shadow-xl">
                            <div className="flex items-center gap-2 mb-1">
                                <Youtube className="w-5 h-5 text-red-400" />
                                <h3 className="font-semibold text-slate-200 text-sm">Submit a Masterclass</h3>
                            </div>

                            <form onSubmit={handleUploadWorkout} className="space-y-3">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">YouTube URL or Video ID *</label>
                                    <input
                                        type="text"
                                        value={ytUrl}
                                        onChange={e => setYtUrl(e.target.value)}
                                        required
                                        placeholder="https://youtube.com/watch?v=... or dQw4w9WgXcQ"
                                        className="w-full bg-slate-800/60 rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Title *</label>
                                    <input
                                        type="text"
                                        value={wtTitle}
                                        onChange={e => setWtTitle(e.target.value)}
                                        required
                                        placeholder="e.g. 20-Min Full Body HIIT"
                                        className="w-full bg-slate-800/60 rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Description</label>
                                    <textarea
                                        value={wtDesc}
                                        onChange={e => setWtDesc(e.target.value)}
                                        rows={2}
                                        placeholder="Brief description of the workout..."
                                        className="w-full bg-slate-800/60 rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs text-slate-400 mb-1">Category *</label>
                                        <select
                                            value={wtCategory}
                                            onChange={e => setWtCategory(e.target.value)}
                                            className="w-full bg-slate-800/60 rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        >
                                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-slate-400 mb-1">Difficulty *</label>
                                        <select
                                            value={wtDifficulty}
                                            onChange={e => setWtDifficulty(e.target.value)}
                                            className="w-full bg-slate-800/60 rounded-xl border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        >
                                            {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {uploadMsg.text && (
                                    <div className={`rounded-xl px-3 py-2 text-xs text-center border ${uploadMsg.type === "success"
                                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                        : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                        }`}>
                                        {uploadMsg.text}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={uploadLoading}
                                    className="w-full bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                                >
                                    {uploadLoading ? "Submitting..." : "Submit Masterclass"}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* ── Workout Cards ── */}
                    <div className="space-y-4">
                        {workouts.length === 0 && !showUploadForm && (
                            <div className="text-center py-10 bg-slate-900/50 rounded-2xl border border-slate-800/50">
                                <PlayCircle className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                                <p className="text-slate-500 text-sm">No masterclasses yet.</p>
                                <p className="text-slate-600 text-xs mt-1">Be the first to add one!</p>
                            </div>
                        )}
                        {workouts.map((w) => (
                            <div key={w._id} className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-indigo-500/50 transition-all shadow-xl">
                                {activeVideo === w.youtubeVideoId ? (
                                    <div className="aspect-video w-full bg-black">
                                        <iframe
                                            width="100%"
                                            height="100%"
                                            src={`https://www.youtube.com/embed/${w.youtubeVideoId}?autoplay=1`}
                                            title={w.title}
                                            frameBorder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    </div>
                                ) : (
                                    <div className="cursor-pointer" onClick={() => setActiveVideo(w.youtubeVideoId)}>
                                        {/* Thumbnail via YouTube's image API */}
                                        <div className="aspect-video w-full relative bg-slate-800">
                                            <img
                                                src={`https://img.youtube.com/vi/${w.youtubeVideoId}/hqdefault.jpg`}
                                                alt={w.title}
                                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="w-14 h-14 rounded-full bg-indigo-500/90 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)] group-hover:scale-110 transition-transform backdrop-blur-sm">
                                                    <PlayCircle className="w-7 h-7 text-white ml-1" />
                                                </div>
                                            </div>
                                            <div className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-md border tracking-wide uppercase ${DIFFICULTY_COLORS[w.difficultyLevel] || "text-slate-300 bg-slate-800 border-slate-700"}`}>
                                                {w.difficultyLevel}
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <div className={`text-xs font-bold mb-1.5 tracking-wider uppercase ${CATEGORY_COLORS[w.category] || "text-slate-400"}`}>
                                                {w.category}
                                            </div>
                                            <h3 className="font-bold text-slate-100 leading-tight group-hover:text-indigo-300 transition-colors">
                                                {w.title}
                                            </h3>
                                            {w.description && (
                                                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{w.description}</p>
                                            )}
                                            {w.uploaderId && (
                                                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
                                                    <UserIcon className="w-3 h-3" />
                                                    {w.uploaderId.username ?? "FitPulse Coach"}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </main>
    );
}
