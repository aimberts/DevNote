import { useEffect, useState, useCallback } from 'react';
import { Plus, Pin, Trash2, FileText, X, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Note } from '../lib/supabase';

export function EditorView({ search }: { search: string }) {
    const [notes, setNotes] = useState<Note[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const active = notes.find((n) => n.id === activeId) ?? null;

    const fetchNotes = useCallback(async () => {
        const { data } = await supabase.from('notes').select('*').order('pinned', { ascending: false }).order('updated_at', { ascending: false });
        const list = (data as Note[]) ?? [];
        setNotes(list);
        if (list.length && !activeId) setActiveId(list[0].id);
        setLoading(false);
    }, [activeId]);

    useEffect(() => { fetchNotes(); }, [fetchNotes]);

    const filtered = search
        ? notes.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()) || n.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
        : notes;

    async function createNote() {
        const { data } = await supabase.from('notes').insert({ title: 'Untitled Note', content: '', tags: [] }).select().single();
        if (data) {
            const note = data as Note;
            setNotes((prev) => [note, ...prev]);
            setActiveId(note.id);
        }
    }

    async function updateField(id: string, field: keyof Note, value: string | boolean | string[]) {
        setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, [field]: value, updated_at: new Date().toISOString() } : n)));
        setSaving(true);
        await supabase.from('notes').update({ [field]: value, updated_at: new Date().toISOString() }).eq('id', id);
        setSaving(false);
    }

    async function togglePin(id: string, pinned: boolean) {
        updateField(id, 'pinned', !pinned);
    }

    async function deleteNote(id: string) {
        await supabase.from('notes').delete().eq('id', id);
        setNotes((prev) => prev.filter((n) => n.id !== id));
        if (activeId === id) {
            const next = notes.find((n) => n.id !== id);
            setActiveId(next?.id ?? null);
        }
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
                    <h2 className="text-2xl font-semibold text-white tracking-tight">Editor</h2>
                    <p className="text-sm text-zinc-500 mt-1">Create and manage your development notes</p>
                </div>
                <button
                    onClick={createNote}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-sm transition shadow-lg shadow-emerald-500/20"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} /> New Note
                </button>
            </div>

            <div className="grid grid-cols-12 gap-6 h-[calc(100vh-12rem)]">
                {/* Notes list */}
                <div className="col-span-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden flex flex-col">
                    <div className="px-4 py-3 border-b border-zinc-800/60 flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">All Notes</span>
                        <span className="text-xs text-zinc-600">{filtered.length}</span>
                    </div>
                    <div className="flex-1 overflow-auto divide-y divide-zinc-800/40">
                        {filtered.length === 0 ? (
                            <div className="p-8 text-center">
                                <FileText className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                                <p className="text-sm text-zinc-600">No notes found</p>
                                <button onClick={createNote} className="mt-3 text-xs text-emerald-400 hover:text-emerald-300">Create your first note</button>
                            </div>
                        ) : (
                            filtered.map((note) => (
                                <button
                                    key={note.id}
                                    onClick={() => setActiveId(note.id)}
                                    className={`w-full text-left px-4 py-3 transition group ${activeId === note.id ? 'bg-emerald-500/10 border-l-2 border-emerald-400' : 'hover:bg-zinc-800/30 border-l-2 border-transparent'}`}
                                >
                                    <div className="flex items-center gap-2">
                                        {note.pinned && <Pin className="w-3 h-3 text-emerald-400 fill-emerald-400/30 shrink-0" />}
                                        <h4 className={`text-sm font-medium truncate flex-1 ${activeId === note.id ? 'text-white' : 'text-zinc-300'}`}>{note.title}</h4>
                                    </div>
                                    <p className="text-xs text-zinc-600 mt-1 truncate font-mono">
                                        {note.content.slice(0, 60) || 'Empty note'}
                                    </p>
                                    <span className="text-[10px] text-zinc-700 mt-1 block">
                                        {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Editor pane */}
                <div className="col-span-8 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 overflow-hidden flex flex-col">
                    {active ? (
                        <>
                            <div className="px-5 py-3 border-b border-zinc-800/60 flex items-center gap-3">
                                <input
                                    value={active.title}
                                    onChange={(e) => updateField(active.id, 'title', e.target.value)}
                                    className="flex-1 bg-transparent text-base font-semibold text-white focus:outline-none placeholder:text-zinc-700"
                                    placeholder="Note title..."
                                />
                                <button
                                    onClick={() => togglePin(active.id, active.pinned)}
                                    className={`p-1.5 rounded-lg transition ${active.pinned ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800'}`}
                                    title="Pin note"
                                >
                                    <Pin className={`w-4 h-4 ${active.pinned ? 'fill-emerald-400/30' : ''}`} />
                                </button>
                                <button
                                    onClick={() => deleteNote(active.id)}
                                    className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition"
                                    title="Delete note"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                                <span className={`text-[11px] font-mono px-2 py-1 rounded transition ${saving ? 'text-amber-400 bg-amber-500/10' : 'text-emerald-400 bg-emerald-500/10'}`}>
                                    {saving ? 'Saving...' : 'Saved'}
                                </span>
                            </div>

                            <div className="px-5 py-3 border-b border-zinc-800/60">
                                <TagInput tags={active.tags} onChange={(tags) => updateField(active.id, 'tags', tags)} />
                            </div>

                            <textarea
                                value={active.content}
                                onChange={(e) => updateField(active.id, 'content', e.target.value)}
                                placeholder="Start writing your note... Markdown is supported."
                                className="flex-1 px-5 py-4 bg-transparent text-sm text-zinc-300 font-mono leading-relaxed resize-none focus:outline-none placeholder:text-zinc-700"
                            />
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 flex items-center justify-center mb-4">
                                <FileText className="w-8 h-8 text-zinc-600" />
                            </div>
                            <h3 className="text-lg font-medium text-zinc-300">No note selected</h3>
                            <p className="text-sm text-zinc-600 mt-1">Select a note from the list or create a new one</p>
                            <button
                                onClick={createNote}
                                className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-medium text-sm transition"
                            >
                                <Plus className="w-4 h-4" strokeWidth={2.5} /> New Note
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function TagInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
    const [input, setInput] = useState('');

    function addTag() {
        const t = input.trim().toLowerCase();
        if (t && !tags.includes(t)) onChange([...tags, t]);
        setInput('');
    }

    return (
        <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-zinc-600 uppercase tracking-wider font-semibold">Tags</span>
            {tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-mono">
                    {tag}
                    <button onClick={() => onChange(tags.filter((t) => t !== tag))} className="hover:text-emerald-300">
                        <X className="w-3 h-3" />
                    </button>
                </span>
            ))}
            <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                placeholder="add tag..."
                className="text-[11px] bg-transparent text-zinc-400 focus:outline-none placeholder:text-zinc-700 font-mono w-20"
            />
        </div>
    );
}

