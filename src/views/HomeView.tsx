import { useEffect, useState } from 'react';
import { FileText, Package, Code2, Bell, TrendingUp, AlertTriangle, ArrowRight, Pin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Note, Snippet, Dependency, Reminder } from '../lib/supabase';
import type { View } from '../components/Layout';

type Stats = {
    notes: number;
    deps: number;
    snippets: number;
    reminders: number;
};

export function HomeView({ onNavigate, search }: { onNavigate: (v: View) => void; search: string }) {
    const [stats, setStats] = useState<Stats>({ notes: 0, deps: 0, snippets: 0, reminders: 0 });
    const [recentNotes, setRecentNotes] = useState<Note[]>([]);
    const [recentSnippets, setRecentSnippets] = useState<Snippet[]>([]);
    const [pending, setPending] = useState<Reminder[]>([]);
    const [patches, setPatches] = useState<Dependency[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            const [n, d, s, r, rn, rs, pg, pt] = await Promise.all([
                supabase.from('notes').select('*', { count: 'exact', head: true }),
                supabase.from('dependencies').select('*', { count: 'exact', head: true }),
                supabase.from('snippets').select('*', { count: 'exact', head: true }),
                supabase.from('reminders').select('*', { count: 'exact', head: true }).eq('completed', false),
                supabase.from('notes').select('*').order('updated_at', { ascending: false }).limit(4),
                supabase.from('snippets').select('*').order('updated_at', { ascending: false }).limit(3),
                supabase.from('reminders').select('*').eq('completed', false).order('due_date', { ascending: true, nullsFirst: false }).limit(5),
                supabase.from('dependencies').select('*').in('status', ['update_available', 'security_patch']).limit(5),
            ]);

            setStats({
                notes: n.count ?? 0,
                deps: d.count ?? 0,
                snippets: s.count ?? 0,
                reminders: r.count ?? 0,
            });
            setRecentNotes((rn.data as Note[]) ?? []);
            setRecentSnippets((rs.data as Snippet[]) ?? []);
            setPending((pg.data as Reminder[]) ?? []);
            setPatches((pt.data as Dependency[]) ?? []);
            setLoading(false);
        })();
    }, []);

    const cards = [
        { label: 'Notes', value: stats.notes, icon: FileText, color: 'emerald', view: 'editor' as View },
        { label: 'Dependencies', value: stats.deps, icon: Package, color: 'sky', view: 'library' as View },
        { label: 'Snippets', value: stats.snippets, icon: Code2, color: 'violet', view: 'snippets' as View },
        { label: 'Pending Reminders', value: stats.reminders, icon: Bell, color: 'amber', view: 'reminders' as View },
    ];

    const colorMap: Record<string, string> = {
        emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400 border-emerald-500/20',
        sky: 'from-sky-500/20 to-sky-500/5 text-sky-400 border-sky-500/20',
        violet: 'from-violet-500/20 to-violet-500/5 text-violet-400 border-violet-500/20',
        amber: 'from-amber-500/20 to-amber-500/5 text-amber-400 border-amber-500/20',
    };

    const filteredNotes = search
        ? recentNotes.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()) || n.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
        : recentNotes;

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-8 w-48 rounded-lg bg-zinc-900 animate-pulse" />
                <div className="grid grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-28 rounded-2xl bg-zinc-900/60 animate-pulse" />
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="h-64 rounded-2xl bg-zinc-900/60 animate-pulse" />
                    <div className="h-64 rounded-2xl bg-zinc-900/60 animate-pulse" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-semibold text-white tracking-tight">Dashboard</h2>
                <p className="text-sm text-zinc-500 mt-1">Your development workspace at a glance</p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <button
                            key={c.label}
                            onClick={() => onNavigate(c.view)}
                            className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 text-left transition-all duration-300 hover:scale-[1.02] ${colorMap[c.color]}`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{c.label}</p>
                                    <p className="text-3xl font-bold text-white mt-2">{c.value}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-zinc-900/60 flex items-center justify-center">
                                    <Icon className="w-5 h-5" strokeWidth={2} />
                                </div>
                            </div>
                            <ArrowRight className="w-4 h-4 mt-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </button>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent notes */}
                <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/60">
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-emerald-400" />
                            <h3 className="text-sm font-semibold text-white">Recent Notes</h3>
                        </div>
                        <button onClick={() => onNavigate('editor')} className="text-xs text-zinc-500 hover:text-emerald-400 transition flex items-center gap-1">
                            View all <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="divide-y divide-zinc-800/40">
                        {filteredNotes.length === 0 ? (
                            <EmptyRow message="No notes yet" />
                        ) : (
                            filteredNotes.map((note) => (
                                <div key={note.id} className="px-5 py-3.5 hover:bg-zinc-800/30 transition cursor-pointer group">
                                    <div className="flex items-center gap-2">
                                        {note.pinned && <Pin className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400/20" />}
                                        <h4 className="text-sm font-medium text-zinc-200 group-hover:text-white transition truncate flex-1">{note.title}</h4>
                                        <span className="text-[11px] text-zinc-600 font-mono shrink-0">
                                            {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>
                                    {note.tags.length > 0 && (
                                        <div className="flex gap-1.5 mt-1.5 flex-wrap">
                                            {note.tags.slice(0, 4).map((tag) => (
                                                <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 font-mono">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Pending reminders + patches */}
                <section className="space-y-6">
                    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/60">
                            <div className="flex items-center gap-2">
                                <Bell className="w-4 h-4 text-amber-400" />
                                <h3 className="text-sm font-semibold text-white">Upcoming</h3>
                            </div>
                            <button onClick={() => onNavigate('reminders')} className="text-xs text-zinc-500 hover:text-amber-400 transition flex items-center gap-1">
                                All <ArrowRight className="w-3 h-3" />
                            </button>
                        </div>
                        <div className="divide-y divide-zinc-800/40">
                            {pending.length === 0 ? (
                                <EmptyRow message="All clear" />
                            ) : (
                                pending.map((r) => (
                                    <div key={r.id} className="px-5 py-3 flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full shrink-0 ${r.priority === 'high' ? 'bg-red-400' : r.priority === 'medium' ? 'bg-amber-400' : 'bg-zinc-500'}`} />
                                        <span className="text-sm text-zinc-300 flex-1 truncate">{r.title}</span>
                                        {r.due_date && (
                                            <span className="text-[11px] text-zinc-600 font-mono">
                                                {new Date(r.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/60">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-orange-400" />
                                <h3 className="text-sm font-semibold text-white">Patches Needed</h3>
                            </div>
                            <button onClick={() => onNavigate('library')} className="text-xs text-zinc-500 hover:text-orange-400 transition flex items-center gap-1">
                                Library <ArrowRight className="w-3 h-3" />
                            </button>
                        </div>
                        <div className="divide-y divide-zinc-800/40">
                            {patches.length === 0 ? (
                                <EmptyRow message="Everything is up to date" />
                            ) : (
                                patches.map((d) => (
                                    <div key={d.id} className="px-5 py-3 flex items-center gap-3">
                                        <Package className="w-4 h-4 text-zinc-500 shrink-0" />
                                        <span className="text-sm text-zinc-300 flex-1 truncate font-mono">{d.name}</span>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${d.status === 'security_patch' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'
                                            }`}>
                                            {d.status === 'security_patch' ? 'SECURITY' : 'UPDATE'}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </section>
            </div>

            {/* Recent snippets */}
            <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/60">
                    <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-violet-400" />
                        <h3 className="text-sm font-semibold text-white">Recent Snippets</h3>
                    </div>
                    <button onClick={() => onNavigate('snippets')} className="text-xs text-zinc-500 hover:text-violet-400 transition flex items-center gap-1">
                        View all <ArrowRight className="w-3 h-3" />
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-0 divide-x divide-zinc-800/40">
                    {recentSnippets.length === 0 ? (
                        <div className="col-span-3"><EmptyRow message="No snippets yet" /></div>
                    ) : (
                        recentSnippets.map((sn) => (
                            <div key={sn.id} className="p-5 hover:bg-zinc-800/20 transition cursor-pointer group">
                                <div className="flex items-center gap-2 mb-2">
                                    <Code2 className="w-3.5 h-3.5 text-violet-400" />
                                    <h4 className="text-sm font-medium text-zinc-200 group-hover:text-white transition truncate">{sn.title}</h4>
                                </div>
                                <pre className="text-[11px] font-mono text-zinc-500 bg-zinc-950/60 rounded-lg p-3 overflow-hidden max-h-24 leading-relaxed">
                                    {sn.code.slice(0, 180)}
                                    {sn.code.length > 180 ? '...' : ''}
                                </pre>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 font-mono">{sn.language}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}

function EmptyRow({ message }: { message: string }) {
    return (
        <div className="px-5 py-8 text-center">
            <p className="text-sm text-zinc-600">{message}</p>
        </div>
    );
}
