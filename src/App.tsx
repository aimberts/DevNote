import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import type { View } from './components/Layout';
import { HomeView } from './views/HomeView';
import { EditorView } from './views/EditorView';
import { LibraryView } from './views/LibraryView';
import { SnippetsView } from './views/SnippetsView';
import { RemindersView } from './views/RemindersView';
import { supabase } from './lib/supabase';

function App() {
  const [view, setView] = useState<View>('home');
  const [search, setSearch] = useState('');
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    supabase
      .from('reminders')
      .select('*', { count: 'exact', head: true })
      .eq('completed', false)
      .then(({ count }) => setPendingCount(count ?? 0));
  }, [view]);

  return (
    <Layout current={view} onNavigate={setView} search={search} onSearch={setSearch} pendingCount={pendingCount}>
      {view === 'home' && <HomeView onNavigate={setView} search={search} />}
      {view === 'editor' && <EditorView search={search} />}
      {view === 'library' && <LibraryView search={search} />}
      {view === 'snippets' && <SnippetsView search={search} />}
      {view === 'reminders' && <RemindersView search={search} />}
    </Layout>
  );
}

export default App;
