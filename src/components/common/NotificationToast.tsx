import React, { useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const NotificationToast: React.FC = () => {
  const { latestLiveToast, dismissLiveToast } = useStore();

  useEffect(() => {
    if (latestLiveToast) {
      const timer = setTimeout(() => {
        dismissLiveToast();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [latestLiveToast, dismissLiveToast]);

  if (!latestLiveToast) return null;

  return (
    <div className="fixed top-20 right-4 z-50 max-w-sm w-full animate-slide-up select-none pointer-events-auto">
      <div className="p-4 rounded-3xl bg-slate-900/95 border-2 border-emerald-500/80 shadow-2xl shadow-emerald-950/80 backdrop-blur-xl flex items-start gap-3">
        <div className="p-2.5 rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 shrink-0 animate-bounce">
          <Sparkles size={18} className="stroke-[2.5]" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
              Live Store Alert
            </span>
            <button
              onClick={dismissLiveToast}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X size={14} />
            </button>
          </div>

          <h4 className="font-bold text-white text-xs sm:text-sm truncate mt-0.5">
            {latestLiveToast.title}
          </h4>
          <p className="text-xs text-slate-300 mt-0.5 leading-snug">
            {latestLiveToast.message}
          </p>
        </div>
      </div>
    </div>
  );
};
