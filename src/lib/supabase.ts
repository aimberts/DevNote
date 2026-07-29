import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Note = {
    id: string;
    title: string;
    content: string;
    tags: string[];
    pinned: boolean;
    created_at: string;
    updated_at: string;
};

export type Dependency = {
    id: string;
    name: string;
    version: string;
    category: 'frontend' | 'backend' | 'devops' | 'other';
    install_command: string;
    description: string;
    link: string;
    status: 'latest' | 'update_available' | 'security_patch' | 'verified' | 'new';
    created_at: string;
};

export type Snippet = {
    id: string;
    title: string;
    code: string;
    language: string;
    tags: string[];
    created_at: string;
    updated_at: string;
};

export type Reminder = {
    id: string;
    title: string;
    description: string;
    due_date: string | null;
    priority: 'low' | 'medium' | 'high';
    completed: boolean;
    created_at: string;
};
