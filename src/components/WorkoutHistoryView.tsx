import { useState } from 'react';
import { Calendar, Clock, Dumbbell, Trash2, ChevronDown, ChevronUp, Play, CheckCircle2, Search, FileDown } from 'lucide-react';
import { WorkoutSession } from '../types/workout';
import { formatDuration } from '../utils/workoutMath';

interface WorkoutHistoryViewProps {
  workouts: WorkoutSession[];
  onDeleteWorkout: (id: string) => void;
  onRepeatWorkout: (workout: WorkoutSession) => void;
}

export function WorkoutHistoryView({
  workouts,
  onDeleteWorkout,
  onRepeatWorkout
}: WorkoutHistoryViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(workouts[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredWorkouts = workouts.filter((w) => {
    const titleMatch = w.title.toLowerCase().includes(searchQuery.toLowerCase());
    const exMatch = w.exercises.some((e) => e.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return titleMatch || exMatch;
  });

  const handleToggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Search & Stats Strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">История тренировок</h1>
          <p className="text-xs text-slate-400 mt-1">
            Всего сохранено тренировок: <span className="font-bold text-orange-400">{workouts.length}</span>
          </p>
        </div>

        <div className="w-full sm:w-72">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Поиск по названию или упражнению..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Workout Sessions List */}
      {filteredWorkouts.length === 0 ? (
        <div className="p-8 sm:p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl">
          <Dumbbell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">Тренировки пока не записаны</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
            Выберите день в разделе «План» или начните свободную тренировку — все выполненные подходы и веса сохранятся здесь.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredWorkouts.map((workout) => {
            const isExpanded = expandedId === workout.id;
            const workoutDate = new Date(workout.date || workout.startTime);

            return (
              <div
                key={workout.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-2xl shadow-lg transition overflow-hidden"
              >
                {/* Header Row */}
                <div
                  onClick={() => handleToggleExpand(workout.id)}
                  className="p-3 sm:p-5 flex items-center justify-between gap-2.5 sm:gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-orange-400">
                          {workoutDate.toLocaleDateString('ru-RU', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        {workout.weekNumber && (
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                            Неделя {workout.weekNumber} · День {workout.dayNumber}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                        {workout.title}
                      </h3>
                    </div>
                  </div>

                  {/* Quick KPIs */}
                  <div className="flex items-center gap-3 sm:gap-6 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-[10px] text-slate-400 uppercase">Объем</div>
                      <div className="text-sm font-extrabold text-orange-400 font-mono tabular-nums">
                        {(workout.totalTonnage / 1000).toFixed(1)} т
                      </div>
                    </div>

                    <div className="text-right hidden sm:block">
                      <div className="text-[10px] text-slate-400 uppercase">Время</div>
                      <div className="text-sm font-bold text-white font-mono tabular-nums">
                        {formatDuration(workout.durationSeconds || 3600)}
                      </div>
                    </div>

                    <div className="p-1.5 sm:p-2 text-slate-400 hover:text-white rounded-lg">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-3 sm:px-6 pb-4 sm:pb-5 pt-2 border-t border-slate-800/80 bg-slate-950/40 space-y-3 sm:space-y-4">
                    {/* Metrics Banner */}
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 p-2.5 sm:p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-center">
                      <div>
                        <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase">Общий тоннаж</div>
                        <div className="text-xs sm:text-sm font-bold text-orange-400 font-mono tabular-nums">
                          {workout.totalTonnage.toLocaleString('ru-RU')} кг
                        </div>
                      </div>
                      <div>
                        <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase">Подходов</div>
                        <div className="text-xs sm:text-sm font-bold text-white font-mono tabular-nums">
                          {workout.totalSets}
                        </div>
                      </div>
                      <div>
                        <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase">Длительность</div>
                        <div className="text-xs sm:text-sm font-bold text-white font-mono tabular-nums">
                          {formatDuration(workout.durationSeconds || 3600)}
                        </div>
                      </div>
                    </div>

                    {workout.notes && (
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300">
                        <span className="font-semibold text-slate-400">Заметка: </span>
                        {workout.notes}
                      </div>
                    )}

                    {/* Exercises Breakdown */}
                    <div className="space-y-3">
                      {workout.exercises.map((ex, i) => (
                        <div
                          key={ex.id || i}
                          className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/60"
                        >
                          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-xs">
                            <span className="font-bold text-white">
                              {i + 1}. {ex.name}
                            </span>
                            <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                              {ex.muscleGroup}
                            </span>
                          </div>

                          {/* Sets pills */}
                          <div className="flex flex-wrap gap-2">
                            {ex.sets.map((s) => (
                              <div
                                key={s.id}
                                className={`px-2.5 py-1 rounded-lg text-xs font-mono tabular-nums border ${
                                  s.completed
                                    ? 'bg-slate-950 text-emerald-300 border-emerald-900/50'
                                    : 'bg-slate-950/60 text-slate-500 border-slate-800'
                                }`}
                              >
                                <span className="text-slate-500 mr-1">#{s.setNumber}</span>
                                <span className="font-bold">{s.weight}кг</span>
                                <span className="text-slate-400"> × {s.reps}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                      <button
                        onClick={() => {
                          if (confirm('Удалить эту запись тренировки из истории?')) {
                            onDeleteWorkout(workout.id);
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Удалить</span>
                      </button>

                      <button
                        onClick={() => onRepeatWorkout(workout)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-xs font-bold text-white shadow-md active:scale-95 transition"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Повторить эту тренировку</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
