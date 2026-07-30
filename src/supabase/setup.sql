/*
# DevNotes — Initial Schema

Creates the four core tables for the DevNotes admin panel.

## Tables

### notes
Full markdown notes created in the Editor view.
- id (uuid PK)
- title (text)
- content (text — markdown body)
- tags (text[] — array of tag strings)
- pinned (boolean)
- created_at, updated_at (timestamps)

### dependencies
Package/tool cards shown in the Library view.
- id (uuid PK)
- name (text)
- version (text)
- category (text — 'frontend' | 'backend' | 'devops' | 'other')
- install_command (text — e.g. "npm install react")
- description (text)
- link (text — documentation or registry URL)
- status (text — 'latest' | 'update_available' | 'security_patch' | 'verified' | 'new')
- created_at (timestamp)

### snippets
Reusable code snippets.
- id (uuid PK)
- title (text)
- code (text — raw source code)
- language (text — e.g. "typescript", "bash")
- tags (text[])
- created_at, updated_at (timestamps)

### reminders
Developer reminders / task items.
- id (uuid PK)
- title (text)
- description (text)
- due_date (date, nullable)
- priority (text — 'low' | 'medium' | 'high')
- completed (boolean)
- created_at (timestamp)

## Security
RLS enabled on all tables. Single-tenant (no auth), so anon + authenticated roles both get full CRUD.
*/

-- ─── notes ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL DEFAULT 'Untitled Note',
  content     text NOT NULL DEFAULT '',
  tags        text[] NOT NULL DEFAULT '{}',
  pinned      boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_notes" ON notes;
CREATE POLICY "anon_select_notes" ON notes FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_notes" ON notes;
CREATE POLICY "anon_insert_notes" ON notes FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_notes" ON notes;
CREATE POLICY "anon_update_notes" ON notes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_notes" ON notes;
CREATE POLICY "anon_delete_notes" ON notes FOR DELETE TO anon, authenticated USING (true);

-- ─── dependencies ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dependencies (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  version         text NOT NULL DEFAULT '1.0.0',
  category        text NOT NULL DEFAULT 'other' CHECK (category IN ('frontend','backend','devops','other')),
  install_command text NOT NULL DEFAULT '',
  description     text NOT NULL DEFAULT '',
  link            text NOT NULL DEFAULT '',
  status          text NOT NULL DEFAULT 'latest' CHECK (status IN ('latest','update_available','security_patch','verified','new')),
  created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE dependencies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_deps" ON dependencies;
CREATE POLICY "anon_select_deps" ON dependencies FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_deps" ON dependencies;
CREATE POLICY "anon_insert_deps" ON dependencies FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_deps" ON dependencies;
CREATE POLICY "anon_update_deps" ON dependencies FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_deps" ON dependencies;
CREATE POLICY "anon_delete_deps" ON dependencies FOR DELETE TO anon, authenticated USING (true);

-- ─── snippets ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS snippets (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  code        text NOT NULL DEFAULT '',
  language    text NOT NULL DEFAULT 'typescript',
  tags        text[] NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE snippets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_snippets" ON snippets;
CREATE POLICY "anon_select_snippets" ON snippets FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_snippets" ON snippets;
CREATE POLICY "anon_insert_snippets" ON snippets FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_snippets" ON snippets;
CREATE POLICY "anon_update_snippets" ON snippets FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_snippets" ON snippets;
CREATE POLICY "anon_delete_snippets" ON snippets FOR DELETE TO anon, authenticated USING (true);

-- ─── reminders ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reminders (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  description text NOT NULL DEFAULT '',
  due_date    date,
  priority    text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  completed   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_reminders" ON reminders;
CREATE POLICY "anon_select_reminders" ON reminders FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_reminders" ON reminders;
CREATE POLICY "anon_insert_reminders" ON reminders FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_reminders" ON reminders;
CREATE POLICY "anon_update_reminders" ON reminders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_reminders" ON reminders;
CREATE POLICY "anon_delete_reminders" ON reminders FOR DELETE TO anon, authenticated USING (true);

-- ─── seed dependencies ────────────────────────────────────────────────────────
INSERT INTO dependencies (name, version, category, install_command, description, link, status)
VALUES
  ('React Router',  'v6.22.3', 'frontend', 'npm install react-router-dom',          'Declarative routing for React apps',           'https://reactrouter.com',       'update_available'),
  ('Tailwind CSS',  'v3.4.1',  'frontend', 'npm install -D tailwindcss',            'Utility-first CSS framework',                  'https://tailwindcss.com',       'latest'),
  ('Next.js',       'v14.1.0', 'frontend', 'npx create-next-app@latest',            'React framework for production',               'https://nextjs.org',            'latest'),
  ('Prisma ORM',    'v5.10.0', 'backend',  'npx prisma generate',                   'Next-generation Node.js ORM',                  'https://prisma.io',             'verified'),
  ('Express',       'v4.18.3', 'backend',  'npm install express',                   'Fast, unopinionated web framework',            'https://expressjs.com',         'latest'),
  ('Redis Stack',   'v7.2.0',  'backend',  'redis-server --daemonize yes',          'In-memory data structure store',               'https://redis.io',              'security_patch'),
  ('Docker Engine', 'v24.0.7', 'devops',   'docker pull engine:latest',             'Container platform for building apps',         'https://docker.com',            'update_available'),
  ('K8s Core',      'v1.29.1', 'devops',   'kubectl apply -f cluster.yaml',         'Container orchestration system',               'https://kubernetes.io',         'new'),
  ('GitHub Actions','v3.0.0',  'devops',   'gh workflow run ci.yml',                'Automate your build, test, and deploy',        'https://github.com/features/actions', 'latest')
ON CONFLICT DO NOTHING;

-- ─── seed snippets ────────────────────────────────────────────────────────────
INSERT INTO snippets (title, code, language, tags)
VALUES
  ('useDebounce Hook', 'import { useState, useEffect } from ''react'';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}', 'typescript', ARRAY['react','hooks','utility']),
  ('Fetch with Retry', 'async function fetchWithRetry(url: string, retries = 3): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch (e) {
      if (i === retries - 1) throw e;
    }
  }
  throw new Error(''Max retries reached'');
}', 'typescript', ARRAY['fetch','async','utility']),
  ('Docker Compose Base', 'version: "3.9"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
    depends_on:
      - db
  db:
    image: postgres:15
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:', 'yaml', ARRAY['docker','devops','compose'])
ON CONFLICT DO NOTHING;

-- ─── seed reminders ───────────────────────────────────────────────────────────
INSERT INTO reminders (title, description, priority, due_date)
VALUES
  ('Update Node.js to LTS',     'Upgrade all services to Node 20 LTS before EOL.',     'high',   CURRENT_DATE + 7),
  ('Review Dependabot PRs',     'Check and merge pending security updates on GitHub.',  'medium', CURRENT_DATE + 2),
  ('Rotate API keys',           'Quarterly rotation for all production API keys.',      'high',   CURRENT_DATE + 14),
  ('Write ADR for auth system', 'Document the decision to use Supabase Auth.',          'low',    NULL)
ON CONFLICT DO NOTHING;
