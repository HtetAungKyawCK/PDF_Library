import { useState, FormEvent } from 'react';
import { db, isSupabaseConfigured } from '../db';
import { UserProfile } from '../types';
import { LogIn, User, Mail, Shield, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'reader' | 'seller'>('reader');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !name) {
      setError('အီးမေးလ်နှင့် အမည်ကို ဖြည့်စွက်ပေးပါ');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const user = await db.login(email, name, role);
      onAuthSuccess(user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'လော့ဂ်အင်ဝင်ခြင်း မအောင်မြင်ပါ');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-md overflow-hidden bg-white rounded-2xl shadow-2xl border border-gray-100"
          id="auth-modal-card"
        >
          {/* Header */}
          <div className="relative p-6 text-white bg-linear-to-r from-emerald-600 to-teal-700">
            <h3 className="text-xl font-bold font-sans tracking-tight">
              အကောင့်ဝင်ရန် / အကောင့်ဖွင့်ရန်
            </h3>
            <p className="mt-1 text-sm text-teal-100 font-sans">
              PDF စာအုပ်စင်ဝဘ်ဆိုက်မှ ကြိုဆိုပါသည်
            </p>
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 text-teal-100 rounded-full hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close"
              id="auth-close-btn"
            >
              ✕
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-100">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                အီးမေးလ်လိပ်စာ
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-800 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                  required
                  id="auth-email-input"
                />
              </div>
            </div>

            {/* Name Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                သင့်အမည် (သို့) ကလောင်အမည်
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ဥပမာ - မောင်မောင်"
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-800 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow"
                  required
                  id="auth-name-input"
                />
              </div>
            </div>

            {/* Role Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                အသုံးပြုသူအမျိုးအစား
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('reader')}
                  className={`flex items-center justify-center gap-2 p-3 border rounded-xl text-sm font-medium transition-all ${
                    role === 'reader'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-500/20'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                  id="auth-role-reader"
                >
                  <User className="w-4 h-4" />
                  စာဖတ်သူ (Reader)
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`flex items-center justify-center gap-2 p-3 border rounded-xl text-sm font-medium transition-all ${
                    role === 'seller'
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-500/20'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                  id="auth-role-seller"
                >
                  <Shield className="w-4 h-4" />
                  စာအုပ်ရောင်းသူ (Seller)
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-gray-400 leading-normal">
                {role === 'reader'
                  ? '* စာဖတ်သူအကောင့်သည် စာအုပ်များ ဖတ်ရှုခြင်း၊ ငှားရမ်းခြင်းနှင့် ဝယ်ယူခြင်းများ ပြုလုပ်နိုင်ပါသည်။'
                  : '* စာအုပ်ရောင်းသူအကောင့်သည် စာအုပ်များကို ငှားရန်/ရောင်းရန် တင်သွင်းနိုင်ပြီး ဝင်ငွေမှတ်တမ်းများ ကြည့်ရှုနိုင်ပါသည်။'}
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
              id="auth-submit-btn"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>ဆက်လက်လုပ်ဆောင်မည်</span>
                </>
              )}
            </button>

            {isSupabaseConfigured && (
              <div className="pt-2 text-center">
                <span className="text-[11px] text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-full">
                  ⚡ Supabase Auth တိုက်ရိုက်ချိတ်ဆက်ထားပါသည်
                </span>
              </div>
            )}
            {!isSupabaseConfigured && (
              <div className="pt-2 text-center">
                <span className="text-[11px] text-amber-600 font-medium bg-amber-50 px-2.5 py-1 rounded-full">
                  💾 Local LocalStorage Demo ဖြင့် လည်ပတ်နေပါသည်
                </span>
              </div>
            )}
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
