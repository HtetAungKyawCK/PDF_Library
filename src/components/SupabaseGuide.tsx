import { useState } from 'react';
import { Copy, Check, Server, Database, Code, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface SupabaseGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SupabaseGuide({ isOpen, onClose }: SupabaseGuideProps) {
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const sqlSchema = `-- 1. CREATE PROFILES TABLE
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  name text,
  role text check (role in ('reader', 'seller', 'admin')) default 'reader',
  balance numeric default 30000,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. CREATE BOOKS TABLE
create table public.books (
  id text not null primary key,
  title text not null,
  author text not null,
  description text,
  cover_url text,
  pdf_url text,
  category text,
  price numeric default 0,
  rent_price numeric default 0,
  is_for_sale boolean default false,
  is_for_rent boolean default false,
  pages integer default 100,
  owner_id uuid references auth.users on delete cascade,
  owner_name text,
  rating numeric default 5.0,
  total_reviews integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CREATE TRANSACTIONS TABLE
create table public.transactions (
  id text not null primary key,
  user_id uuid references auth.users on delete cascade,
  book_id text references public.books on delete cascade,
  type text check (type in ('buy', 'rent')) not null,
  amount numeric not null,
  rent_days integer,
  rent_expires_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. CREATE REVIEWS TABLE
create table public.reviews (
  id text not null primary key,
  book_id text references public.books on delete cascade,
  user_id uuid references auth.users on delete cascade,
  user_name text,
  rating integer check (rating >= 1 and rating <= 5) not null,
  comment text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS) for tables or add policies
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.transactions enable row level security;
alter table public.reviews enable row level security;

-- Simple All Access Select Policies (for demo simplified)
create policy "Allow public read access to books" on public.books for select using (true);
create policy "Allow public read access to reviews" on public.reviews for select using (true);
create policy "Allow owners to insert books" on public.books for insert with check (auth.uid() = owner_id);
create policy "Allow users to manage transactions" on public.transactions for all using (auth.uid() = user_id);
create policy "Allow users to read profiles" on public.profiles for select using (true);
create policy "Allow users to update profiles" on public.profiles for update using (auth.uid() = id);
`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800"
        id="supabase-guide-panel"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Supabase Database Setup Guide</h3>
              <p className="text-xs text-slate-400">စာအုပ်စင်အတွက် Supabase SQL ဇယားများ တည်ဆောက်ခြင်း</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
            id="guide-close-btn"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm leading-relaxed">
          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 flex gap-3">
            <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-semibold text-emerald-400">လက်ရှိ စနစ်လည်ပတ်မှု</h4>
              <p className="text-slate-300 text-xs">
                လက်ရှိတွင် Supabase Keys များ ချိတ်ဆက်မထားသေးပါက Web App သည် browser ၏ <span className="font-mono text-emerald-300">LocalStorage</span> ကို အခြေခံ၍ သရုပ်ပြသပေးနေပါသည်။ စာအုပ်ဝယ်ယူခြင်း၊ ငှားခြင်း၊ ဖတ်ခြင်း၊ ရောင်းချခြင်းအားလုံးကို စမ်းသပ်နိုင်ပါသည်။
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-slate-200 flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              အဆင့် (၁) - Environment Variables သတ်မှတ်ခြင်း
            </h4>
            <p className="text-slate-400 text-xs">
              သင့် Supabase Project ၏ API keys များကို Settings Panel သို့မဟုတ် <span className="font-mono text-emerald-400 bg-slate-800 px-1 rounded">.env.example</span> အတိုင်း environment variable များထဲတွင် ထည့်သွင်းပေးပါ-
            </p>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850 font-mono text-xs text-emerald-300 relative group">
              <button
                onClick={() => handleCopy('VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"\nVITE_SUPABASE_ANON_KEY="your-anon-key"', 'env')}
                className="absolute right-2 top-2 p-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition-colors cursor-pointer"
                id="copy-env-btn"
              >
                {copied === 'env' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <pre className="overflow-x-auto">VITE_SUPABASE_URL="your-project-url"{"\n"}VITE_SUPABASE_ANON_KEY="your-anon-key"</pre>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-slate-200 flex items-center gap-2">
              <Code className="w-4 h-4 text-emerald-400" />
              အဆင့် (၂) - Supabase SQL Editor တွင် Run ရန် ကုဒ်များ
            </h4>
            <p className="text-slate-400 text-xs">
              Supabase dashboard မှ SQL Editor သို့သွားပြီး အောက်ပါ SQL ကုဒ်ကို Run ပေးပါ။ ထိုအခါ လိုအပ်သော Profiles, Books, Transactions နှင့် Reviews Tables များအလိုအလျောက် ဖန်တီးပေးသွားမည် ဖြစ်ပါသည်။
            </p>
            <div className="relative group">
              <button
                onClick={() => handleCopy(sqlSchema, 'sql')}
                className="absolute right-3 top-3 p-1.5 bg-slate-800 hover:bg-slate-700 rounded-md text-slate-300 transition-colors cursor-pointer z-10 flex items-center gap-1 text-xs"
                id="copy-sql-btn"
              >
                {copied === 'sql' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy SQL</span>
                  </>
                )}
              </button>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 font-mono text-xs text-slate-300 overflow-x-auto max-h-64 scrollbar-thin">
                <pre>{sqlSchema}</pre>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 text-center shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-sm transition-all shadow-md cursor-pointer"
            id="guide-got-it-btn"
          >
            နားလည်ပါပြီ
          </button>
        </div>
      </motion.div>
    </div>
  );
}
