import { useEffect, useState, useCallback } from 'react';
import { Plus, Package, Trash2, ExternalLink, Check, Copy, AlertTriangle, ShieldCheck, RefreshCw, Sparkles, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Dependency } from '../lib/supabase';

const CATEGORIES = ['frontend', 'backend', 'devops', 'other'] as const;
const STATUSES = ['latest', 'update_available', 'security_patch', 'verified', 'new'] as const;

const statusConfig: Record<string, { label: string; class: string; icon: typeof Check }> = {
    latest: { label: 'Latest', class: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: Check },
    update_available: { label: 'Update', class: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: RefreshCw },
    security_patch: { label: 'Security', class: 'bg-red-500/10 text-red-400 border-red-500/20', icon: AlertTriangle },
    verified: { label: 'Verified', class: 'bg-sky-500/10 text-sky-400 border-sky-500/20', icon: ShieldCheck },
    new: { label: 'New', class: 'bg-violet-500/10 text-violet-400 border-violet-500/20', icon: Sparkles },
};

export function LibraryView({ search }: { search: string }) {
    const [deps, setDeps] = useState<Dependency[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [copied, setCopied] = useState<string | null>(null);
    const [showAdd, setShowAdd] = useState(false);

    const fetchDeps = useCallback(async () => {
        const { data } = await supabase.from('dependencies').select('*').order('created_at', { ascending: false });
        setDeps((data as Dependency[]) ?? []);
        setLoading(false);
    }, []);

    useEffect(() => { fetchDeps(); }, [fetchDeps]);

    async function addDep(d: Omit<Dependency, 'id' | 'created_at'>) {
        const { data } = await supabase.from('dependencies').insert(d).select().single();
        if (data) setDeps((prev) => [data as Dependency, ...prev]);
        setShowAdd(false);
    }

    async function deleteDep(id: string) {
        await supabase.from('dependencies').delete().eq('id', id);
        setDeps((prev) => prev.filter((d) => d.id !== id));
    }

    function copyCmd(cmd: string, id: string) {
        navigator.clipboard.writeText(cmd);
        setCopied(id);
        setTimeout(() => setCopied(null), 1500);
    }

    const filtered = deps.filter((d) => {
        const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.description.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === 'all' || d.category === filter;
        return matchSearch && matchFilter;
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-white tracking-tight">Library</h2>
                    <p className="text-sm text-zinc-500 mt-1">Track and manage your project dependencies</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-sm transition shadow-lg shadow-emerald-500/20"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} /> Add Dependency
                </button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 flex-wrap">
                <button
                    onClick={() => setFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filter === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                    All ({deps.length})
                </button>
                {CATEGORIES.map((c) => {
                    const count = deps.filter((d) => d.category === c).length;
                    return (
                        <button
                            key={c}
                            onClick={() => setFilter(c)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition capitalize ${filter === c ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            {c} ({count})
                        </button>
                    );
                })}
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-52 rounded-2xl bg-zinc-900/60 animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 py-16 text-center">
                    <Package className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                    <p className="text-sm text-zinc-600">No dependencies found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((dep) => {
                        const sc = statusConfig[dep.status];
                        const StatusIcon = sc.icon;
                        return (
                            <div
                                key={dep.id}
                                className="group rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 hover:border-zinc-700 transition-all duration-300 flex flex-col"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center">
                                            <Package className="w-5 h-5 text-zinc-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-white">{dep.name}</h3>
                                            <span className="text-xs text-zinc-500 font-mono">{dep.version}</span>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] px-2 py-1 rounded-md border font-medium flex items-center gap-1 ${sc.class}`}>
                                        <StatusIcon className="w-3 h-3" /> {sc.label}
                                    </span>
                                </div>

                                <p className="text-xs text-zinc-400 leading-relaxed mb-3 flex-1">{dep.description}</p>

                                <div className="flex items-center gap-1.5 mb-3">
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono uppercase">{dep.category}</span>
                                    {dep.link && (
                                        <a
                                            href={dep.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-sky-400 font-mono flex items-center gap-1 hover:bg-zinc-700 transition"
                                        >
                                            docs <ExternalLink className="w-2.5 h-2.5" />
                                        </a>
                                    )}
                                </div>

                                {dep.install_command && (
                                    <div className="flex items-center gap-2 bg-zinc-950/80 rounded-lg p-2 border border-zinc-800/60 mb-3">
                                        <code className="text-[11px] font-mono text-zinc-400 flex-1 truncate">$ {dep.install_command}</code>
                                        <button
                                            onClick={() => copyCmd(dep.install_command, dep.id)}
                                            className="text-zinc-600 hover:text-emerald-400 transition shrink-0"
                                        >
                                            {copied === dep.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                        </button>
                                    </div>
                                )}

                                <button
                                    onClick={() => deleteDep(dep.id)}
                                    className="text-xs text-zinc-600 hover:text-red-400 transition flex items-center gap-1 self-start opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="w-3 h-3" /> Remove
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {showAdd && <AddDepModal onClose={() => setShowAdd(false)} onAdd={addDep} />}
        </div>
    );
}

function AddDepModal({ onClose, onAdd }: { onClose: () => void; onAdd: (d: Omit<Dependency, 'id' | 'created_at'>) => void }) {
    const [form, setForm] = useState({
        name: '',
        version: '1.0.0',
        category: 'frontend' as Dependency['category'],
        install_command: '',
        description: '',
        link: '',
        status: 'latest' as Dependency['status'],
    });

    function submit() {
        if (!form.name.trim()) return;
        onAdd(form);
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-semibold text-white">Add Dependency</h3>
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-5 h-5" /></button>
                </div>

                <div className="space-y-4">
                    <Field label="Name">
                        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. React Router" className={inputCls} />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Version">
                            <input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="Category">
                            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Dependency['category'] })} className={inputCls}>
                                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </Field>
                    </div>
                    <Field label="Install command">
                        <input value={form.install_command} onChange={(e) => setForm({ ...form, install_command: e.target.value })} placeholder="npm install ..." className={inputCls} />
                    </Field>
                    <Field label="Description">
                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className={inputCls} />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Docs link">
                            <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." className={inputCls} />
                        </Field>
                        <Field label="Status">
                            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Dependency['status'] })} className={inputCls}>
                                {STATUSES.map((s) => <option key={s} value={s}>{statusConfig[s].label}</option>)}
                            </select>
                        </Field>
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 transition">Cancel</button>
                    <button onClick={submit} className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-sm transition">Add</button>
                </div>
            </div>
        </div>
    );
}

const inputCls = "w-full px-3 py-2 rounded-lg bg-zinc-950/80 border border-zinc-800 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-emerald-500/50 transition";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">{label}</label>
            {children}
        </div>
    );
}
