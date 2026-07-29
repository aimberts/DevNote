import { useEffect, useState, useCallback } from 'react';
import { Plus, Code2, Trash2, Copy, Check, X, Search as SearchIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Snippet } from '../lib/supabase';

const LANGUAGES = ['typescript', 'javascript', 'python', 'bash', 'yaml', 'json', 'sql', 'rust', 'go', 'css', 'html'];

export function SnippetsView({ search }: { search: string }) {
    const [snippets, setSnippets] = useState<Snippet[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [showAdd, setShowAdd] = useState(false);

    const fetchSnippets = useCallback(async () => {
        const { data } = await supabase.from('snippets').select('*').order('updated_at', { ascending: false });
        const list = (data as Snippet[]) ?? [];
        setSnippets(list);
        if (list.length && !activeId) setActiveId(list[0].id);
        setLoading(false);
    }, [activeId]);

    useEffect(() => { fetchSnippets(); }, [fetchSnippets]);

    const active = snippets.find((s) => s.id === activeId) ?? null;

    const filtered = search
        ? snippets.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()) || s.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())) || s.language.toLowerCase().includes(search.toLowerCase()))
        : snippets;

    async function addSnippet(s: Omit<Snippet, 'id' | 'created_at' | 'updated_at'>) {
        const { data } = await supabase.from('snippets').insert(s).select().single();
        if (data) {
            const sn = data as Snippet;
            setSnippets((prev) => [sn, ...prev]);
            setActiveId(sn.id);
        }
        setShowAdd(false);
    }

    async function updateField(id: string, field: keyof Snippet, value: string | string[]) {
        setSnippets((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value, updated_at: new Date().toISOString() } : s)));
        await supabase.from('snippets').update({ [field]: value, updated_at: new Date().toISOString() }).eq('id', id);
    }

    async function deleteSnippet(id: string) {
        await supabase.from('snippets').delete().eq('id', id);
        setSnippets((prev) => prev.filter((s) => s.id !== id));
        if (activeId === id) {
            const next = snippets.find((s) => s.id !== id);
            setActiveId(next?.id ?? null);
        }
    }

    function copyCode() {
        if (!active) return;
        navigator.clipboard.writeText(active.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    if (loading) {
        return (
            <div className="grid grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
                <div className="col-span-4 rounded-2xl bg-zinc-900/60 animate-pulse" />
                <div className="col-span-8 rounded-2xl bg-zinc-900/60 animate-pulse" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-white tracking-tight">Snippets</h2>
                    <p className="text-sm text-zinc-500 mt-1">Your reusable code library</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-medium text-sm transition shadow-lg shadow-violet-500/20"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} /> New Snippet
                </button>
            </div>

            <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
                {/* List */}
                <div className="col-span-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden flex flex-col">
                    <div className="px-4 py-3 border-b border-zinc-800/60 flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Snippets</span>
                        <span className="text-xs text-zinc-600">{filtered.length}</span>
                    </div>
                    <div className="flex-1 overflow-auto divide-y divide-zinc-800/40">
                        {filtered.length === 0 ? (
                            <div className="p-8 text-center">
                                <Code2 className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                                <p className="text-sm text-zinc-600">No snippets found</p>
                            </div>
                        ) : (
                            filtered.map((sn) => (
                                <button
                                    key={sn.id}
                                    onClick={() => setActiveId(sn.id)}
                                    className={`w-full text-left px-4 py-3 transition ${activeId === sn.id ? 'bg-violet-500/10 border-l-2 border-violet-400' : 'hover:bg-zinc-800/30 border-l-2 border-transparent'}`}
                                >
                                    <div className="flex items-center gap-2">
                                        <Code2 className={`w-3.5 h-3.5 shrink-0 ${activeId === sn.id ? 'text-violet-400' : 'text-zinc-600'}`} />
                                        <h4 className={`text-sm font-medium truncate flex-1 ${activeId === sn.id ? 'text-white' : 'text-zinc-300'}`}>{sn.title}</h4>
                                    </div>
                                    <div className="flex items-center gap-2 mt-1.5">
                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">{sn.language}</span>
                                        {sn.tags.slice(0, 2).map((t) => (
                                            <span key={t} className="text-[10px] text-zinc-600 font-mono">#{t}</span>
                                        ))}
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Detail */}
                <div className="col-span-8 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden flex flex-col">
                    {active ? (
                        <>
                            <div className="px-5 py-3 border-b border-zinc-800/60 flex items-center gap-3">
                                <input
                                    value={active.title}
                                    onChange={(e) => updateField(active.id, 'title', e.target.value)}
                                    className="flex-1 bg-transparent text-base font-semibold text-white focus:outline-none"
                                />
                                <select
                                    value={active.language}
                                    onChange={(e) => updateField(active.id, 'language', e.target.value)}
                                    className="text-xs px-2 py-1 rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700 focus:outline-none font-mono"
                                >
                                    {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                                </select>
                                <button
                                    onClick={copyCode}
                                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition"
                                >
                                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                    {copied ? 'Copied' : 'Copy'}
                                </button>
                                <button
                                    onClick={() => deleteSnippet(active.id)}
                                    className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="px-5 py-2.5 border-b border-zinc-800/60 flex items-center gap-2 flex-wrap">
                                {active.tags.map((tag) => (
                                    <span key={tag} className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-400 font-mono">
                                        {tag}
                                        <button onClick={() => updateField(active.id, 'tags', active.tags.filter((t) => t !== tag))} className="hover:text-violet-300">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                                <SnippetTagInput onAdd={(t) => updateField(active.id, 'tags', [...active.tags, t])} />
                            </div>

                            <textarea
                                value={active.code}
                                onChange={(e) => updateField(active.id, 'code', e.target.value)}
                                placeholder="// Paste or write your code here..."
                                spellCheck={false}
                                className="flex-1 px-5 py-4 bg-zinc-950/40 text-sm font-mono text-zinc-300 leading-relaxed resize-none focus:outline-none placeholder:text-zinc-700"
                            />
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 flex items-center justify-center mb-4">
                                <Code2 className="w-8 h-8 text-zinc-600" />
                            </div>
                            <h3 className="text-lg font-medium text-zinc-300">No snippet selected</h3>
                            <button
                                onClick={() => setShowAdd(true)}
                                className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-medium text-sm transition"
                            >
                                <Plus className="w-4 h-4" strokeWidth={2.5} /> New Snippet
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {showAdd && <AddSnippetModal onClose={() => setShowAdd(false)} onAdd={addSnippet} />}
        </div>
    );
}

function SnippetTagInput({ onAdd }: { onAdd: (t: string) => void }) {
    const [v, setV] = useState('');
    return (
        <input
            value={v}
            onChange={(e) => setV(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const t = v.trim().toLowerCase();
                    if (t) onAdd(t);
                    setV('');
                }
            }}
            placeholder="add tag..."
            className="text-[11px] bg-transparent text-zinc-400 focus:outline-none placeholder:text-zinc-700 font-mono w-20"
        />
    );
}

function AddSnippetModal({ onClose, onAdd }: { onClose: () => void; onAdd: (s: Omit<Snippet, 'id' | 'created_at' | 'updated_at'>) => void }) {
    const [form, setForm] = useState({ title: '', code: '', language: 'typescript', tags: [] as string[] });
    const [tagInput, setTagInput] = useState('');

    function submit() {
        if (!form.title.trim() || !form.code.trim()) return;
        onAdd(form);
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-semibold text-white">New Snippet</h3>
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-5 h-5" /></button>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2">
                            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Title</label>
                            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. useDebounce Hook" className={inputCls} />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Language</label>
                            <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className={inputCls}>
                                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Tags</label>
                        <div className="flex items-center gap-2 flex-wrap px-3 py-2 rounded-lg bg-zinc-950/80 border border-zinc-800">
                            {form.tags.map((t) => (
                                <span key={t} className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-400 font-mono">
                                    {t}
                                    <button onClick={() => setForm({ ...form, tags: form.tags.filter((x) => x !== t) })}><X className="w-3 h-3" /></button>
                                </span>
                            ))}
                            <input
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const t = tagInput.trim().toLowerCase();
                                        if (t && !form.tags.includes(t)) setForm({ ...form, tags: [...form.tags, t] });
                                        setTagInput('');
                                    }
                                }}
                                placeholder="add tag + Enter"
                                className="text-[11px] bg-transparent text-zinc-400 focus:outline-none placeholder:text-zinc-700 font-mono flex-1 min-w-24"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Code</label>
                        <textarea
                            value={form.code}
                            onChange={(e) => setForm({ ...form, code: e.target.value })}
                            rows={10}
                            spellCheck={false}
                            placeholder="// Write your code here..."
                            className="w-full px-3 py-2 rounded-lg bg-zinc-950/80 border border-zinc-800 text-sm font-mono text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-violet-500/50 transition resize-none"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 transition">Cancel</button>
                    <button onClick={submit} className="px-4 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white font-medium text-sm transition">Create</button>
                </div>
            </div>
        </div>
    );
}

const inputCls = "w-full px-3 py-2 rounded-lg bg-zinc-950/80 border border-zinc-800 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-violet-500/50 transition";
