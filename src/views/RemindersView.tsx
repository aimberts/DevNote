import { useEffect, useState, useCallback } from 'react';
import { Plus, Bell, Trash2, Check, Calendar, Flag, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Reminder } from '../lib/supabase';

const PRIORITIES = ['low', 'medium', 'high'] as const;

const priorityConfig: Record<string, { dot: string; label: string; text: string; bg: string; border: string }> = {
    high: { dot: 'bg-red-400', label: 'High', text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
    medium: { dot: 'bg-amber-400', label: 'Medium', text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
    low: { dot: 'bg-zinc-500', label: 'Low', text: 'text-zinc-400', bg: 'bg-zinc-500/10', border: 'border-zinc-600/30' },
};

export function RemindersView({ search }: { search: string }) {
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');

    const fetchReminders = useCallback(async () => {
        const { data } = await supabase.from('reminders').select('*').order('completed', { ascending: true }).order('due_date', { ascending: true, nullsFirst: false });
        setReminders((data as Reminder[]) ?? []);
        setLoading(false);
    }, []);

    useEffect(() => { fetchReminders(); }, [fetchReminders]);

    async function addReminder(r: Omit<Reminder, 'id' | 'created_at' | 'completed'>) {
        const { data } = await supabase.from('reminders').insert({ ...r, completed: false }).select().single();
        if (data) setReminders((prev) => [data as Reminder, ...prev]);
        setShowAdd(false);
    }

    async function toggleComplete(id: string, completed: boolean) {
        setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, completed: !completed } : r)));
        await supabase.from('reminders').update({ completed: !completed }).eq('id', id);
    }

    async function deleteReminder(id: string) {
        await supabase.from('reminders').delete().eq('id', id);
        setReminders((prev) => prev.filter((r) => r.id !== id));
    }

    const filtered = reminders.filter((r) => {
        const matchSearch = !search || r.title.toLowerCase().includes(search.toLowerCase()) || r.description.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === 'all' || (filter === 'pending' && !r.completed) || (filter === 'completed' && r.completed);
        return matchSearch && matchFilter;
    });

    const counts = {
        all: reminders.length,
        pending: reminders.filter((r) => !r.completed).length,
        completed: reminders.filter((r) => r.completed).length,
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="h-8 w-48 rounded-lg bg-zinc-900 animate-pulse" />
                {[...Array(5)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-zinc-900/60 animate-pulse" />)}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-white tracking-tight">Reminders</h2>
                    <p className="text-sm text-zinc-500 mt-1">Stay on top of your dev tasks and deadlines</p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-sm transition shadow-lg shadow-amber-500/20"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} /> New Reminder
                </button>
            </div>

            {/* Filter tabs */}
            <div className="flex items-center gap-2">
                {(['pending', 'completed', 'all'] as const).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition capitalize ${filter === f ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                        {f} ({counts[f]})
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 py-16 text-center">
                    <Bell className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                    <p className="text-sm text-zinc-600">No reminders here</p>
                </div>
            ) : (
                <div className="space-y-2.5">
                    {filtered.map((r) => {
                        const pc = priorityConfig[r.priority];
                        const overdue = r.due_date && !r.completed && new Date(r.due_date) < new Date(new Date().toDateString());
                        return (
                            <div
                                key={r.id}
                                className={`group flex items-center gap-4 rounded-xl border bg-zinc-900/40 px-4 py-3.5 transition-all ${r.completed ? 'border-zinc-800/50 opacity-60' : `${pc.border} hover:bg-zinc-800/30`}`}
                            >
                                <button
                                    onClick={() => toggleComplete(r.id, r.completed)}
                                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${r.completed ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-600 hover:border-emerald-400'
                                        }`}
                                >
                                    {r.completed && <Check className="w-3.5 h-3.5 text-zinc-950" strokeWidth={3} />}
                                </button>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h4 className={`text-sm font-medium truncate ${r.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>{r.title}</h4>
                                        {overdue && (
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 font-medium shrink-0">OVERDUE</span>
                                        )}
                                    </div>
                                    {r.description && (
                                        <p className={`text-xs mt-0.5 truncate ${r.completed ? 'text-zinc-700' : 'text-zinc-500'}`}>{r.description}</p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <span className={`flex items-center gap-1 text-[11px] font-medium ${pc.text}`}>
                                        <Flag className="w-3 h-3" />
                                    </span>
                                    {r.due_date && (
                                        <span className={`flex items-center gap-1 text-[11px] font-mono ${overdue ? 'text-red-400' : 'text-zinc-500'}`}>
                                            <Calendar className="w-3 h-3" />
                                            {new Date(r.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </span>
                                    )}
                                    <button
                                        onClick={() => deleteReminder(r.id)}
                                        className="p-1 rounded text-zinc-600 hover:text-red-400 transition opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {showAdd && <AddReminderModal onClose={() => setShowAdd(false)} onAdd={addReminder} />}
        </div>
    );
}

function AddReminderModal({ onClose, onAdd }: { onClose: () => void; onAdd: (r: Omit<Reminder, 'id' | 'created_at' | 'completed'>) => void }) {
    const [form, setForm] = useState({
        title: '',
        description: '',
        due_date: '',
        priority: 'medium' as Reminder['priority'],
    });

    function submit() {
        if (!form.title.trim()) return;
        onAdd({
            title: form.title,
            description: form.description,
            due_date: form.due_date || null,
            priority: form.priority,
        });
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-semibold text-white">New Reminder</h3>
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="w-5 h-5" /></button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Title</label>
                        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Update dependencies" className={inputCls} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Description</label>
                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Due date</label>
                            <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className={inputCls} />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Priority</label>
                            <div className="flex gap-1.5">
                                {PRIORITIES.map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setForm({ ...form, priority: p })}
                                        className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition border ${form.priority === p ? `${priorityConfig[p].bg} ${priorityConfig[p].text} ${priorityConfig[p].border}` : 'border-zinc-800 text-zinc-500 hover:text-zinc-300'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 transition">Cancel</button>
                    <button onClick={submit} className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-medium text-sm transition">Add</button>
                </div>
            </div>
        </div>
    );
}

const inputCls = "w-full px-3 py-2 rounded-lg bg-zinc-950/80 border border-zinc-800 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-amber-500/50 transition";
