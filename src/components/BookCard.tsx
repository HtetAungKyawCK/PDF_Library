import { Book } from '../types';
import { Star, Eye, Calendar, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';

interface BookCardProps {
  key?: string | number;
  book: Book;
  onSelect: (book: Book) => void;
  isOwned: boolean;
  isActiveRent: boolean;
  rentDaysLeft?: number;
}

export default function BookCard({ book, onSelect, isOwned, isActiveRent, rentDaysLeft }: BookCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={() => onSelect(book)}
      className="group flex flex-col bg-slate-900 rounded-3xl border border-slate-800/80 hover:border-slate-700 hover:shadow-lg hover:shadow-black/40 transition-all duration-300 overflow-hidden cursor-pointer"
      id={`book-card-${book.id}`}
    >
      {/* Cover Image & Badge */}
      <div className="relative aspect-3/4 bg-slate-950 overflow-hidden border-b border-slate-800/60">
        <img
          src={book.cover_url}
          alt={book.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* State badges (Owned / Rented / Free) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {isOwned ? (
            <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-white bg-indigo-600 px-2.5 py-1 rounded-full shadow-md shadow-indigo-500/20">
              <ShoppingBag className="w-3 h-3" />
              ဝယ်ယူပြီး
            </span>
          ) : isActiveRent ? (
            <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-white bg-indigo-500 px-2.5 py-1 rounded-full shadow-md shadow-indigo-500/20">
              <Calendar className="w-3 h-3" />
              ကျန် {rentDaysLeft} ရက်
            </span>
          ) : book.price === 0 && book.rent_price === 0 ? (
            <span className="text-[10px] uppercase font-bold text-white bg-emerald-600 px-2.5 py-1 rounded-full shadow-md shadow-emerald-500/10">
              အခမဲ့ဖတ်ရန်
            </span>
          ) : null}

          <span className="w-fit text-[10px] font-bold text-indigo-400 bg-indigo-950/60 border border-indigo-900/30 px-2.5 py-1 rounded-full">
            {book.category}
          </span>
        </div>

        {/* Floating actions / Page count info on hover */}
        <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 backdrop-blur-xs">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white bg-indigo-600/90 shadow-lg shadow-indigo-500/20 px-3.5 py-2 rounded-xl">
            <Eye className="w-4 h-4" />
            စာအုပ်အကျဥ်း ကြည့်မည်
          </span>
        </div>
      </div>

      {/* Book details block */}
      <div className="p-5 flex flex-col flex-1 min-w-0">
        <span className="text-[11px] text-slate-500 font-semibold tracking-wider truncate mb-1">
          {book.author}
        </span>
        <h4 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug flex-1 group-hover:text-indigo-400 transition-colors">
          {book.title}
        </h4>

        {/* Rating and Pages */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="text-xs font-bold text-slate-300">{book.rating}</span>
            <span className="text-[10px] text-slate-500">({book.total_reviews})</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            {book.pages} မျက်နှာ
          </div>
        </div>

        {/* Pricing tag */}
        <div className="mt-4 flex items-baseline justify-between">
          <div className="space-y-0.5">
            {book.is_for_sale && book.price > 0 && (
              <div className="text-[11px] text-slate-400">
                ဝယ်ယူရန်: <span className="font-extrabold text-indigo-400 font-mono text-xs">{book.price.toLocaleString()}</span> ကျပ်
              </div>
            )}
            {book.is_for_rent && book.rent_price > 0 && (
              <div className="text-[11px] text-slate-400">
                ငှားရမ်းရန်: <span className="font-extrabold text-indigo-400 font-mono text-xs">{book.rent_price.toLocaleString()}</span> ကျပ်/ရက်
              </div>
            )}
            {book.price === 0 && book.rent_price === 0 && (
              <div className="text-[11px] font-bold text-emerald-400">
                အခမဲ့ဖတ်ရှုနိုင်သည်
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
