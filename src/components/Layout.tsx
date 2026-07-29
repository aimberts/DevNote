import { useEffect, useState } from 'react';
import { Home, FileText, Package, Code2, Bell, Search, Command, Pin } from 'lucide-react';
import type { ReactNode } from 'react';

export type View = 'home' | 'editor' | 'library' | 'snippets' | 'reminders';

type NavItem = {
    id: View;
    label: string;
    icon: typeof Home;
    hint: string;
};

const NAV: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home, hint: 'Overview' },
    { id: 'editor', label: 'Editor', icon: FileText, hint: 'Notes' },
    { id: 'library', label: 'Library', icon: Package, hint: 'Dependencies' },
    { id: 'snippets', label: 'Snippets', icon: Code2, hint: 'Code' },
    { id: 'reminders', label: 'Reminders', icon: Bell, hint: 'Tasks' },
];

type LayoutProps = {
    current: View;
    onNavigate: (view: View) => void;
    search: string;
    onSearch: (value: string) => void;
    children: ReactNode;
    pendingCount: number;
};

export function Layout({ current, onNavigate, search, onSearch, children, pendingCount }: LayoutProps) {
    const [time, setTime] = useState(() => new Date());

    useEffect(() => {
        const t = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-200 flex">
            {/* Sidebar */}
            <aside className="w-64 shrink-0 border-r border-zinc-800/80 bg-zinc-900/40 backdrop-blur-xl flex flex-col">
                <div className="px-5 pt-6 pb-5 border-b border-zinc-800/60">
                    <div className="flex items-center gap-2.5">
                        <div className="relative">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Command className="w-5 h-5 text-zinc-950" strokeWidth={2.5} />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-[15px] font-semibold text-white tracking-tight">DevNotes</h1>
                            <p className="text-[11px] text-zinc-500 font-medium">Admin Panel</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1">
                    {NAV.map((item) => {
                        const Icon = item.icon;
                        const active = current === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative ${active
                                        ? 'bg-emerald-500/10 text-emerald-400'
                                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'
                                    }`}
                            >
                                {active && (
                                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-emerald-400" />
                                )}
                                <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                                <span className="flex-1 text-left">{item.label}</span>
                                {item.id === 'reminders' && pendingCount > 0 && (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                                        {pendingCount}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div className="px-4 py-4 border-t border-zinc-800/60">
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Connected</span>
                        <span className="ml-auto font-mono text-zinc-600">
                            {time.toLocaleTimeString('en-US', { hour12: false })}
                        </span>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-16 shrink-0 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl flex items-center px-6 gap-4 sticky top-0 z-10">
                    <div className="flex items-center gap-2 text-sm">
                        <Pin className="w-4 h-4 text-emerald-400" />
                        <span className="text-zinc-500">Workspace</span>
                        <span className="text-zinc-600">/</span>
                        <span className="text-zinc-200 font-medium capitalize">{current}</span>
                    </div>

                    <div className="ml-auto relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            placeholder="Search notes, snippets..."
                            className="w-full h-9 pl-9 pr-12 rounded-lg bg-zinc-900/80 border border-zinc-800 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition"
                        />
                        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-600 px-1.5 py-0.5 rounded border border-zinc-800 bg-zinc-900">
                            ⌘K
                        </kbd>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-auto">
                    <div className="p-8 max-w-7xl mx-auto">{children}</div>
                </main>
            </div>
        </div>
    );
}
