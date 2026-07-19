import { useState, useEffect } from 'react';
import { Book } from '../types';
import { 
  ArrowLeft, ChevronLeft, ChevronRight, Bookmark, 
  Settings, Moon, Sun, BookOpen, Search, ZoomIn, ZoomOut 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PDFReaderProps {
  book: Book;
  onClose: () => void;
}

interface ChapterPage {
  title: string;
  content: string[];
}

export default function PDFReader({ book, onClose }: PDFReaderProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [theme, setTheme] = useState<'light' | 'sepia' | 'dark'>('sepia');
  const [fontSize, setFontSize] = useState<number>(16); // px
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Load custom content chapters based on book category/title
  const [pages, setPages] = useState<ChapterPage[]>([]);

  useEffect(() => {
    // Generate realistic, rich multi-page chapter summaries for the books
    const generatedPages: ChapterPage[] = [
      {
        title: 'နိဒါန်းနှင့် စာအုပ်အကျဥ်းချုပ်',
        content: [
          `ဤစာအုပ်သည် "${book.title}" ၏ အခမဲ့လေ့လာဖတ်ရှုနိုင်သော တရားဝင် ဒီဂျစ်တယ်မူကွဲ ဖြစ်ပါသည်။`,
          `ရေးသားသူ - ${book.author}`,
          'ဒီဂျစ်တယ်စာအုပ်စင် စနစ်မှတစ်ဆင့် ဤစာအုပ်ကို မည်သည့်နေရာ၊ မည်သည့်အချိန်တွင်မဆို အလွယ်တကူ ဖတ်ရှုလေ့လာနိုင်ရန် စီစဉ်တင်ဆက်ထားခြင်းဖြစ်ပါသည်။ စာအုပ်ဖတ်ရှုခြင်းသည် လူငယ်များ၏ တီထွင်ဖန်တီးမှု၊ တွေးခေါ်မြော်မြင်မှုနှင့် ဗဟုသုတများကို တိုးပွားစေပါသည်။',
          'နောက်စာမျက်နှာများတွင် အခန်းလိုက်အကျဉ်းချုပ်များနှင့် စိတ်ဝင်စားဖွယ်ရာ သင်ခန်းစာများကို ဆက်လက်ဖတ်ရှုနိုင်ပါသည်။'
        ]
      },
      {
        title: 'အခန်း (၁) - အခြေခံသဘောတရားများ',
        content: [
          'မည်သည့်ပညာရပ် သို့မဟုတ် လုပ်ငန်းကိုမဆို စတင်လုပ်ဆောင်ရာတွင် အခြေခံအုတ်မြစ်ခိုင်မာရန် အရေးကြီးဆုံးဖြစ်ပါသည်။ အခြေခံအချက်များကို သေချာနားမလည်ဘဲ ရှေ့ဆက်ပါက အခက်အခဲများနှင့် ကြုံတွေ့ရတတ်ပါသည်။',
          'အဓိကသိရှိထားရမည့် အခြေခံစည်းမျဉ်း (၃) ရပ်မှာ-',
          '၁။ စိတ်ရှည်သည်းခံမှု ရှိခြင်း (Patience & Persistence)',
          '၂။ နေ့စဉ်ပုံမှန် လေ့ကျင့်အားထုတ်ခြင်း (Daily Practice)',
          '၃။ နားမလည်သောအချက်များကို မေးမြန်းစုံစမ်းခြင်း (Inquiry & Mentorship)',
          'ဤအခြေခံစည်းမျဉ်းများကို လက်တွေ့ကျင့်သုံးခြင်းဖြင့် သင်၏လေ့လာသင်ယူမှုခရီးစဉ်ကို အရှိန်အဟုန်မြှင့်တင်နိုင်မည်ဖြစ်ပါသည်။'
        ]
      },
      {
        title: 'အခန်း (၂) - လက်တွေ့အသုံးချနည်းလမ်းများ',
        content: [
          'သီအိုရီများကို သိရှိရုံမျှဖြင့် မလုံလောက်ဘဲ လက်တွေ့အသုံးချနိုင်မှသာ စာအုပ်၏တန်ဖိုးကို အပြည့်အဝရရှိနိုင်မည် ဖြစ်သည်။',
          'ပရောဂျက်တစ်ခု သို့မဟုတ် စိတ်ကူးတစ်ခုကို စတင်ရန် စနစ်တကျ အဆင့်ဆင့်လုပ်ဆောင်ခြင်း-',
          'ပထမအဆင့်အနေဖြင့် မိမိလုပ်ဆောင်လိုသောအရာကို သေးငယ်သည့် အစိတ်အပိုင်းများ (Micro-tasks) အဖြစ် ခွဲခြမ်းစိတ်ဖြာပါ။ ၎င်းနောက် နေ့စဉ်လုပ်ဆောင်မည့် လုပ်ငန်းစဉ်များအဖြစ် သတ်မှတ်ပါ။',
          'ဒုတိယအဆင့်အနေဖြင့် အမှားများကို စောစီးစွာ ရှာဖွေပြင်ဆင်ပါ။ အမှားများသည် သင်ယူမှု၏ အကောင်းဆုံးသော လမ်းညွှန်များဖြစ်ကြသည်။'
        ]
      },
      {
        title: 'အခန်း (၃) - အောင်မြင်မှုအတွက် လျှို့ဝှက်ချက်များ',
        content: [
          'စဥ်ဆက်မပြတ် တိုးတက်ပြောင်းလဲနေသော ယနေ့ခေတ်ကြီးတွင် သင်ယူမှုကို ဘယ်တော့မှ မရပ်တန့်ရန် လိုအပ်သည်။',
          'အောင်မြင်သူများ၏ ဘုံတူညီသောအချက်မှာ သူတို့သည် စာအုပ်များကို စဉ်ဆက်မပြတ် ဖတ်ရှုလေ့လာကြပြီး ရရှိလာသော အသိပညာများကို လက်တွေ့ဘဝတွင် ပေါင်းစပ်အသုံးချကြခြင်းပင်ဖြစ်သည်။',
          'စာအုပ်မှရရှိသော ဗဟုသုတများကို မိမိတစ်ဦးတည်း သိရှိရုံမက အခြားသူများကို ပြန်လည်မျှဝေပေးခြင်းဖြင့် သင်၏နားလည်မှုကို ပိုမိုနက်ရှိုင်းစေပါသည်။'
        ]
      },
      {
        title: 'အခန်း (၄) - စာရေးသူ၏ နောက်ဆုံးကောက်ချက်',
        content: [
          `စာဖတ်သူအပေါင်း စိတ်၏ချမ်းသာခြင်း၊ ကိုယ်၏ကျန်းမာခြင်းတို့နှင့် ပြည့်စုံပြီး ဤ "${book.title}" စာအုပ်မှ ရရှိသော အသိပညာများဖြင့် မိမိဘဝကို ပိုမိုကောင်းမွန်အောင် ထုဆစ်နိုင်ပါစေကြောင်း ဆုမွန်ကောင်းတောင်းအပ်ပါသည်။`,
          'စာအုပ်ကို အဆုံးထိ ဖတ်ရှုပေးသည့်အတွက် အထူးပင် ကျေးဇူးတင်ရှိပါသည်။ စာအုပ်စင်ဝဘ်ဆိုက်တွင် အခြားသော စာအုပ်ကောင်းများကိုလည်း ဆက်လက်ရှာဖွေဖတ်ရှုနိုင်ပါသည်။'
        ]
      }
    ];

    setPages(generatedPages);

    // Load saved bookmarks from localStorage
    const saved = localStorage.getItem(`bookmarks_${book.id}`);
    if (saved) {
      setBookmarks(JSON.parse(saved));
    }
  }, [book]);

  // Sync bookmark state with page
  useEffect(() => {
    setIsBookmarked(bookmarks.includes(currentPage));
  }, [currentPage, bookmarks]);

  const toggleBookmark = () => {
    let updated;
    if (bookmarks.includes(currentPage)) {
      updated = bookmarks.filter(p => p !== currentPage);
    } else {
      updated = [...bookmarks, currentPage].sort((a, b) => a - b);
    }
    setBookmarks(updated);
    localStorage.setItem(`bookmarks_${book.id}`, JSON.stringify(updated));
  };

  const handleNextPage = () => {
    if (currentPage < pages.length) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  // Setup theme-specific styles
  const getThemeClass = () => {
    switch (theme) {
      case 'sepia':
        return 'bg-amber-50/70 text-amber-950 border-amber-200';
      case 'dark':
        return 'bg-slate-900 text-slate-100 border-slate-800';
      case 'light':
      default:
        return 'bg-white text-gray-800 border-gray-100';
    }
  };

  const currentPageData = pages[currentPage - 1];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100 font-sans select-none">
      {/* Top Controls Bar */}
      <div className="h-14 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
            id="reader-back-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm font-bold truncate max-w-[200px] sm:max-w-xs">{book.title}</h1>
            <span className="text-[10px] text-slate-400 font-mono">အမျိုးအစား - {book.category}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Bookmark Button */}
          <button
            onClick={toggleBookmark}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isBookmarked ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
            title="စာမျက်နှာ မှတ်သားမည်"
            id="reader-bookmark-btn"
          >
            <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-amber-400' : ''}`} />
          </button>

          {/* Settings Trigger */}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 text-slate-400 hover:text-slate-200 rounded-lg cursor-pointer"
            id="reader-settings-btn"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Reader stage wrapper */}
      <div className="flex-1 overflow-hidden relative flex flex-col md:flex-row">
        {/* Left Drawer for Bookmarks/TOC */}
        <div className="hidden md:block w-64 bg-slate-900/60 border-r border-slate-800/80 p-4 space-y-4 text-xs">
          <div>
            <h4 className="font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              မာတိကာဇယား ({pages.length} ရွက်)
            </h4>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {pages.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`w-full text-left p-2 rounded-lg transition-colors ${
                    currentPage === idx + 1
                      ? 'bg-emerald-600/20 text-emerald-300 font-semibold'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                  id={`toc-page-${idx + 1}`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-slate-800" />

          <div>
            <h4 className="font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-amber-400" />
              မှတ်သားထားသော စာမျက်နှာများ
            </h4>
            {bookmarks.length === 0 ? (
              <p className="text-slate-500 italic pl-1">အမှတ်အသားမရှိသေးပါ</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {bookmarks.map(pNum => (
                  <button
                    key={pNum}
                    onClick={() => setCurrentPage(pNum)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-md font-mono"
                    id={`bookmark-link-${pNum}`}
                  >
                    P. {pNum}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Floating Settings Tooltip */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-4 top-4 z-40 p-4 bg-slate-900 border border-slate-800 rounded-xl shadow-xl space-y-4 w-64"
              id="reader-settings-panel"
            >
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">စာလုံးအပြင်အဆင်</h5>
              {/* Font Size controls */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">စာလုံးအရွယ်အစား:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFontSize(f => Math.max(12, f - 2))}
                    className="p-1 bg-slate-800 rounded hover:bg-slate-700 text-xs font-mono"
                    id="font-decrease-btn"
                  >
                    A-
                  </button>
                  <span className="text-xs text-slate-200 font-mono">{fontSize}px</span>
                  <button
                    onClick={() => setFontSize(f => Math.min(24, f + 2))}
                    className="p-1 bg-slate-800 rounded hover:bg-slate-700 text-xs font-mono"
                    id="font-increase-btn"
                  >
                    A+
                  </button>
                </div>
              </div>

              <hr className="border-slate-800" />

              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">နောက်ခံအပြင်အဆင်</h5>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setTheme('light')}
                  className={`py-1 rounded text-xs font-semibold border ${
                    theme === 'light' ? 'bg-white text-gray-800 border-white' : 'bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                  id="theme-light-btn"
                >
                  အဖြူ
                </button>
                <button
                  onClick={() => setTheme('sepia')}
                  className={`py-1 rounded text-xs font-semibold border ${
                    theme === 'sepia' ? 'bg-amber-50 text-amber-950 border-amber-200' : 'bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                  id="theme-sepia-btn"
                >
                  နွေးထွေး
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`py-1 rounded text-xs font-semibold border ${
                    theme === 'dark' ? 'bg-slate-900 text-slate-100 border-slate-700' : 'bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                  id="theme-dark-btn"
                >
                  မှောင်
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Core Reading Layout */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-center justify-center">
          <div
            className={`w-full max-w-2xl min-h-[60vh] p-6 md:p-10 rounded-2xl border shadow-md transition-all duration-300 flex flex-col justify-between ${getThemeClass()}`}
            style={{ fontSize: `${fontSize}px` }}
            id="reader-text-canvas"
          >
            {currentPageData ? (
              <div className="space-y-6">
                <div className="border-b pb-3 flex justify-between items-center opacity-60 text-xs">
                  <span className="font-bold uppercase tracking-wider">{currentPageData.title}</span>
                  <span className="font-mono">P. {currentPage}</span>
                </div>

                <div className="space-y-4 leading-relaxed font-sans text-justify">
                  {currentPageData.content.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-gray-400">
                စာမျက်နှာများကို စနစ်တကျ မဆွဲနိုင်ပါ။
              </div>
            )}

            {/* Page footer locator */}
            <div className="mt-12 pt-4 border-t text-center opacity-60 text-xs font-mono">
              - စာမျက်နှာ {currentPage} / {pages.length} -
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation controls */}
      <div className="h-14 px-6 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
        <button
          onClick={handlePrevPage}
          disabled={currentPage === 1}
          className="flex items-center gap-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          id="reader-prev-btn"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>နောက်သို့</span>
        </button>

        {/* Mobile Page indicator */}
        <span className="text-xs font-mono text-slate-400">
          စာရွက် {currentPage} / {pages.length}
        </span>

        <button
          onClick={handleNextPage}
          disabled={currentPage === pages.length}
          className="flex items-center gap-1 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          id="reader-next-btn"
        >
          <span>ရှေ့သို့</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
