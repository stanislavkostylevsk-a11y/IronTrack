import { Dumbbell, Play, Download } from 'lucide-react';
import { WorkoutSession } from '../types/workout';
import { formatDuration } from '../utils/workoutMath';

export type TabKey = 'program' | 'active' | 'history' | 'analytics' | 'profile';

interface NavbarProps {
  currentTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  activeWorkout: WorkoutSession | null;
  onOpenInstallModal?: () => void;
  onStartBlankWorkout: () => void;
}

export function Navbar({
  currentTab,
  onSelectTab,
  activeWorkout,
  onOpenInstallModal,
  onStartBlankWorkout
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6 overflow-hidden">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onSelectTab('program')}
            className="flex items-center gap-2 text-left group"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-600/30 group-hover:scale-105 transition-transform shrink-0">
              <Dumbbell className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-base sm:text-lg font-black tracking-tight text-white whitespace-nowrap">
              Iron<span className="text-orange-500">Track</span>
            </span>
          </button>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-400">
          <button
            onClick={() => onSelectTab('program')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'program' ? 'text-orange-400 font-bold' : ''
            }`}
          >
            4-Недельный План
          </button>

          <button
            onClick={() => onSelectTab('history')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'history' ? 'text-orange-400 font-bold' : ''
            }`}
          >
            История
          </button>

          <button
            onClick={() => onSelectTab('analytics')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'analytics' ? 'text-orange-400 font-bold' : ''
            }`}
          >
            Аналитика и Графики
          </button>

          <button
            onClick={() => onSelectTab('profile')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'profile' ? 'text-orange-400 font-bold' : ''
            }`}
          >
            Профиль
          </button>
        </nav>

        {/* Zone 3: 1 primary action + Install App button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {onOpenInstallModal && (
            <button
              onClick={onOpenInstallModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 font-semibold text-xs transition active:scale-95 shrink-0"
              title="Установить приложение"
            >
              <Download className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span>Установить</span>
            </button>
          )}
          {activeWorkout ? (
            <button
              onClick={() => onSelectTab('active')}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-600/25 active:scale-95 transition whitespace-nowrap shrink-0 animate-pulse"
            >
              <div className="w-2 h-2 rounded-full bg-white shrink-0"></div>
              <span>{formatDuration(activeWorkout.durationSeconds || 0)}</span>
            </button>
          ) : (
            <button
              onClick={onStartBlankWorkout}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-600/25 active:scale-95 transition whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span className="hidden xs:inline">Начать</span>
              <span className="xs:hidden">+</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
