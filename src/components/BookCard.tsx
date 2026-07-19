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
      className="group flex flex-col bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer"
      id={`book-card-${book.id}`}
    >
      {/* Cover Image & Badge */}
      <div className="relative aspect-3/4 bg-gray-50 overflow-hidden">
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
            <span className="flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 px-2 py-0.5 rounded-full shadow-xs">
              <ShoppingBag className="w-3.5 h-3.5" />
              ဝယ်ယူပြီး
            </span>
          ) : isActiveRent ? (
            <span className="flex items-center gap-1 text-[11px] font-bold text-white bg-blue-600 px-2 py-0.5 rounded-full shadow-xs">
              <Calendar className="w-3.5 h-3.5" />
              ငှားရမ်းထား (ကျန် {rentDaysLeft} ရက်)
            </span>
          ) : book.price === 0 && book.rent_price === 0 ? (
            <span className="text-[11px] font-bold text-white bg-teal-500 px-2 py-0.5 rounded-full shadow-xs">
              အခမဲ့ဖတ်ရန်
            </span>
          ) : null}

          <span className="w-fit text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
            {book.category}
          </span>
        </div>

        {/* Floating actions / Page count info on hover */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
          <span className="flex items-center gap-1.5 text-xs font-bold text-white bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-xs">
            <Eye className="w-4 h-4" />
            စာအုပ်အကျဥ်း ကြည့်မည်
          </span>
        </div>
      </div>

      {/* Book details block */}
      <div className="p-4 flex flex-col flex-1 min-w-0">
        <span className="text-xs text-gray-400 font-medium truncate mb-1">
          {book.author}
        </span>
        <h4 className="text-sm font-bold text-gray-800 line-clamp-2 leading-snug flex-1 group-hover:text-emerald-700 transition-colors">
          {book.title}
        </h4>

        {/* Rating and Pages */}
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-gray-50">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-xs font-semibold text-gray-600">{book.rating}</span>
            <span className="text-[10px] text-gray-400">({book.total_reviews})</span>
          </div>
          <div className="text-[10px] text-gray-400 font-mono">
            {book.pages} မျက်နှာ
          </div>
        </div>

        {/* Pricing tag */}
        <div className="mt-3 flex items-baseline justify-between">
          <div className="space-y-0.5">
            {book.is_for_sale && book.price > 0 && (
              <div className="text-xs text-gray-500">
                ဝယ်ယူရန်: <span className="font-bold text-emerald-600 font-mono">{book.price.toLocaleString()}</span> ကျပ်
              </div>
            )}
            {book.is_for_rent && book.rent_price > 0 && (
              <div className="text-[11px] text-gray-500">
                ငှားရမ်းရန်: <span className="font-bold text-blue-600 font-mono">{book.rent_price.toLocaleString()}</span> ကျပ်/ရက်
              </div>
            )}
            {book.price === 0 && book.rent_price === 0 && (
              <div className="text-xs font-bold text-teal-600 font-sans">
                အခမဲ့ဖတ်ရှုနိုင်သည်
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
