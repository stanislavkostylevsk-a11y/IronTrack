import { useState } from 'react';
import { Play, CheckCircle2, Download, Smartphone } from 'lucide-react';
import { TrainingProgram, TrainingDayRoutine, WorkoutSession, UserProfile } from '../types/workout';
import { PDF_PROGRAM } from '../data/defaultProgram';
import { computeSuggestedWeights } from '../utils/workoutMath';

interface ProgramsViewProps {
  program: TrainingProgram;
  profile: UserProfile;
  onStartRoutine: (routine: TrainingDayRoutine) => void;
  completedWorkouts: WorkoutSession[];
  onOpenInstallModal?: () => void;
}

export function ProgramsView({
  program = PDF_PROGRAM,
  profile,
  onStartRoutine,
  completedWorkouts,
  onOpenInstallModal
}: ProgramsViewProps) {
  const [selectedWeek, setSelectedWeek] = useState<number>(1);

  // Group days by week
  const weekDays = program.days.filter((d) => d.week === selectedWeek);

  // Check which days have been completed in history
  const isDayCompleted = (week: number, day: number) => {
    return completedWorkouts.some(
      (w) => w.status === 'completed' && w.weekNumber === week && w.dayNumber === day
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* PWA Install Banner for Mobile / Android if not installed */}
      {onOpenInstallModal && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-orange-500/15 via-orange-600/10 to-slate-900 border border-orange-500/30 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-orange-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-orange-600/30">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-white truncate">Установить на смартфон</div>
              <div className="text-[11px] text-slate-400 truncate">Доступно для любого браузера Android</div>
            </div>
          </div>
          <button
            onClick={onOpenInstallModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-600/25 active:scale-95 transition shrink-0 ml-2"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Установить</span>
          </button>
        </div>
      )}

      {/* Week Selector Tabs - 100% width grid, zero horizontal scroll */}
      <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800/80 w-full">
        {[1, 2, 3, 4].map((wk) => {
          const completedCount = [1, 2, 3].filter((d) => isDayCompleted(wk, d)).length;
          return (
            <button
              key={wk}
              onClick={() => setSelectedWeek(wk)}
              className={`py-2.5 px-1 sm:py-3 sm:px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                selectedWeek === wk
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/20'
                  : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <span>{wk} <span className="hidden sm:inline">НЕДЕЛЯ</span><span className="sm:hidden">НЕД</span></span>
              {completedCount === 3 ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              ) : completedCount > 0 ? (
                <span className="text-[10px] opacity-80 shrink-0">({completedCount}/3)</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Days List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {weekDays.map((routine) => {
          const completed = isDayCompleted(routine.week, routine.day);

          return (
            <div
              key={routine.id}
              className={`flex flex-col justify-between bg-slate-900 border rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xl transition hover:border-slate-700 ${
                completed ? 'border-emerald-500/30' : 'border-slate-800'
              }`}
            >
              <div>
                {/* Day Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                      Неделя {routine.week} · День {routine.day}
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      {routine.day === 1 ? 'День 1' : routine.day === 2 ? 'День 2' : 'День 3'}
                    </h3>
                  </div>
                  {completed && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Выполнено
                    </span>
                  )}
                </div>

                {/* Exercises list */}
                <div className="mt-4 space-y-3">
                  {routine.exercises.map((ex, idx) => {
                    const oneRm = profile.oneRepMaxes[ex.name] || 0;
                    const suggested = computeSuggestedWeights(oneRm, ex.targetPercent);

                    return (
                      <div
                        key={ex.id || idx}
                        className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-100">
                            {idx + 1}. {ex.name}
                          </span>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {ex.muscleGroup}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className="font-mono font-bold text-orange-400">
                            {ex.defaultSets} × {ex.defaultReps}
                          </span>
                          {ex.targetPercent && (
                            <span className="bg-orange-500/10 text-orange-400 px-1.5 py-0.5 rounded text-[10px] font-semibold">
                              {ex.targetPercent}
                            </span>
                          )}
                          {suggested && (
                            <span className="text-[11px] text-amber-300 font-mono">
                              ({suggested.display})
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Start Workout Button */}
              <div className="mt-6 pt-4 border-t border-slate-800/80">
                <button
                  onClick={() => onStartRoutine(routine)}
                  className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-orange-600/20 active:scale-95 transition flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{completed ? 'Повторить эту тренировку' : 'Начать тренировку'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
