import { Calendar, History, Dumbbell, BarChart3, User } from 'lucide-react';
import { TabKey } from './Navbar';
import { WorkoutSession } from '../types/workout';

interface MobileBottomNavProps {
  currentTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  activeWorkout: WorkoutSession | null;
}

export function MobileBottomNav({
  currentTab,
  onSelectTab,
  activeWorkout
}: MobileBottomNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-800/80 backdrop-blur-md pb-safe">
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {/* Tab 1: План */}
        <button
          onClick={() => onSelectTab('program')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-colors ${
            currentTab === 'program' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">План</span>
        </button>

        {/* Tab 2: История */}
        <button
          onClick={() => onSelectTab('history')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-colors ${
            currentTab === 'history' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">История</span>
        </button>

        {/* Tab 3: Center Action: Тренировка */}
        <button
          onClick={() => onSelectTab('active')}
          className="flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 relative group"
        >
          <div
            className={`w-11 h-11 -mt-4 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
              activeWorkout
                ? 'bg-orange-600 text-white shadow-orange-600/40 ring-4 ring-slate-950 animate-bounce'
                : 'bg-slate-800 text-orange-400 border border-slate-700'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold tracking-tight mt-0.5 text-white">
            {activeWorkout ? 'Сессия' : 'Старт'}
          </span>
        </button>

        {/* Tab 4: Аналитика */}
        <button
          onClick={() => onSelectTab('analytics')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-colors ${
            currentTab === 'analytics' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Графики</span>
        </button>

        {/* Tab 5: Профиль */}
        <button
          onClick={() => onSelectTab('profile')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-colors ${
            currentTab === 'profile' ? 'text-orange-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium tracking-tight mt-1">Профиль</span>
        </button>
      </div>
    </nav>
  );
}
