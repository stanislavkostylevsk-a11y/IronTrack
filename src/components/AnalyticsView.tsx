import { useState, useMemo } from 'react';
import { TrendingUp, Award, BarChart3, Calendar, Dumbbell, Zap, Flame, ChevronRight } from 'lucide-react';
import { WorkoutSession, PersonalRecord } from '../types/workout';
import { calculate1RM } from '../utils/workoutMath';

interface AnalyticsViewProps {
  workouts: WorkoutSession[];
  personalRecords: Record<string, PersonalRecord>;
}

export function AnalyticsView({ workouts, personalRecords }: AnalyticsViewProps) {
  // Sort workouts chronologically for graphs
  const chronologicalWorkouts = useMemo(() => {
    return [...workouts]
      .filter((w) => w.status === 'completed')
      .sort((a, b) => new Date(a.date || a.startTime).getTime() - new Date(b.date || b.startTime).getTime());
  }, [workouts]);

  // Extract all unique exercise names for 1RM dropdown
  const allExerciseNames = useMemo(() => {
    const set = new Set<string>();
    for (const w of chronologicalWorkouts) {
      for (const ex of w.exercises) {
        set.add(ex.name);
      }
    }
    const list = Array.from(set);
    return list.length > 0 ? list : ['Жим штанги лежа', 'Румынская тяга', 'Приседания гаак', 'Становая тяга'];
  }, [chronologicalWorkouts]);

  const [selectedExercise, setSelectedExercise] = useState<string>(
    allExerciseNames.includes('Жим штанги лежа') ? 'Жим штанги лежа' : allExerciseNames[0] || 'Жим штанги лежа'
  );

  // Overall Statistics
  const totalVolumeAllTime = chronologicalWorkouts.reduce((sum, w) => sum + (w.totalTonnage || 0), 0);
  const totalSetsAllTime = chronologicalWorkouts.reduce((sum, w) => sum + (w.totalSets || 0), 0);
  const avgVolumePerSession = chronologicalWorkouts.length > 0 ? Math.round(totalVolumeAllTime / chronologicalWorkouts.length) : 0;

  // 1. Data for Tonnage Progression Chart
  const tonnageChartData = useMemo(() => {
    return chronologicalWorkouts.slice(-10).map((w, i) => {
      const d = new Date(w.date || w.startTime);
      return {
        id: w.id,
        label: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
        title: w.title,
        tonnage: w.totalTonnage || 0,
        tonnageTons: (w.totalTonnage / 1000).toFixed(1)
      };
    });
  }, [chronologicalWorkouts]);

  const maxTonnage = Math.max(...tonnageChartData.map((d) => d.tonnage), 10000);

  // 2. Data for Exercise Progression Chart (1RM & Max weight)
  const exerciseHistoryData = useMemo(() => {
    const points: { date: string; maxWeight: number; estimated1RM: number; reps: number }[] = [];

    for (const w of chronologicalWorkouts) {
      const ex = w.exercises.find((e) => e.name === selectedExercise);
      if (ex) {
        const completedSets = ex.sets.filter((s) => s.completed && s.weight > 0);
        if (completedSets.length > 0) {
          let bestSet = completedSets[0];
          let best1RM = calculate1RM(bestSet.weight, bestSet.reps);

          for (const s of completedSets) {
            const cur1RM = calculate1RM(s.weight, s.reps);
            if (cur1RM > best1RM) {
              best1RM = cur1RM;
              bestSet = s;
            }
          }

          const d = new Date(w.date || w.startTime);
          points.push({
            date: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
            maxWeight: bestSet.weight,
            estimated1RM: best1RM,
            reps: bestSet.reps
          });
        }
      }
    }

    return points;
  }, [chronologicalWorkouts, selectedExercise]);

  const maxExercise1RM = Math.max(...exerciseHistoryData.map((p) => p.estimated1RM), 100);
  const minExercise1RM = Math.min(...exerciseHistoryData.map((p) => p.maxWeight), 0) * 0.8;

  // 3. Muscle Group Volume Distribution
  const muscleDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    for (const w of chronologicalWorkouts) {
      for (const ex of w.exercises) {
        const group = ex.muscleGroup || 'Другое';
        const exVol = ex.sets
          .filter((s) => s.completed)
          .reduce((sum, s) => sum + s.weight * s.reps, 0);
        map[group] = (map[group] || 0) + exVol;
      }
    }
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(map)
      .map(([muscle, volume]) => ({
        muscle,
        volume,
        percent: Math.round((volume / total) * 100)
      }))
      .sort((a, b) => b.volume - a.volume);
  }, [chronologicalWorkouts]);

  // 4. Workout Consistency (Last 12 weeks activity blocks)
  const heatmapWeeks = useMemo(() => {
    const weeks: { weekIdx: number; days: { date: string; hasWorkout: boolean; count: number }[] }[] = [];
    const now = new Date();
    // 12 weeks of 7 days
    const totalDays = 12 * 7;
    const workoutDatesSet = new Set(
      chronologicalWorkouts.map((w) => new Date(w.date || w.startTime).toISOString().slice(0, 10))
    );

    let curDate = new Date(now.getTime() - (totalDays - 1) * 24 * 60 * 60 * 1000);

    for (let w = 0; w < 12; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const iso = curDate.toISOString().slice(0, 10);
        days.push({
          date: iso,
          hasWorkout: workoutDatesSet.has(iso),
          count: workoutDatesSet.has(iso) ? 1 : 0
        });
        curDate.setDate(curDate.getDate() + 1);
      }
      weeks.push({ weekIdx: w, days });
    }
    return weeks;
  }, [chronologicalWorkouts]);

  return (
    <div className="space-y-6 sm:space-y-8 w-full max-w-full overflow-x-hidden">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <TrendingUp className="w-4 h-4 text-orange-400" />
            <span className="truncate">Общий Тоннаж</span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-white mt-2 font-mono tabular-nums">
            {(totalVolumeAllTime / 1000).toFixed(1)} <span className="text-xs sm:text-sm font-normal text-slate-400">т</span>
          </div>
          <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1 truncate">поднято за все сессии</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <BarChart3 className="w-4 h-4 text-orange-400" />
            <span className="truncate">Средний объем</span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-white mt-2 font-mono tabular-nums">
            {(avgVolumePerSession / 1000).toFixed(1)} <span className="text-xs sm:text-sm font-normal text-slate-400">т</span>
          </div>
          <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1 truncate">за одну сессию</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Zap className="w-4 h-4 text-orange-400" />
            <span className="truncate">Всего подходов</span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-white mt-2 font-mono tabular-nums">
            {totalSetsAllTime}
          </div>
          <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1 truncate">выполненных сетов</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 sm:p-5 shadow-lg">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Award className="w-4 h-4 text-orange-400" />
            <span className="truncate">Личных рекордов</span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-orange-400 mt-2 font-mono tabular-nums">
            {Object.keys(personalRecords).length}
          </div>
          <div className="text-[10px] sm:text-[11px] text-slate-500 mt-1 truncate">в базе рекордов</div>
        </div>
      </div>

      {/* 1. Tonnage Progression Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Динамика объема тренировок (Тоннаж, кг)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Суммарный вес (вес × повторения) по последним занятиям
            </p>
          </div>
          <div className="text-xs font-semibold text-orange-400">
            Прогрессивная перегрузка
          </div>
        </div>

        {tonnageChartData.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs flex flex-col items-center justify-center gap-2">
            <BarChart3 className="w-8 h-8 text-slate-700" />
            <p>Данные появятся после завершения первой тренировки</p>
          </div>
        ) : (
          <div className="mt-6">
            <div className="relative h-56 flex items-end gap-2 sm:gap-4 pt-6 px-2">
              {/* Background guide lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                <div className="border-b border-slate-400 w-full"></div>
                <div className="border-b border-slate-400 w-full"></div>
                <div className="border-b border-slate-400 w-full"></div>
              </div>

              {tonnageChartData.map((d) => {
                const heightPct = Math.max(12, Math.round((d.tonnage / maxTonnage) * 100));

                return (
                  <div key={d.id} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-700 text-white text-[10px] px-2 py-1 rounded-md shadow-lg pointer-events-none whitespace-nowrap z-20 font-mono">
                      {d.tonnage.toLocaleString('ru-RU')} кг ({d.title})
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[44px] rounded-t-xl bg-linear-to-t from-orange-600 to-orange-400 hover:from-orange-500 hover:to-orange-300 transition-all shadow-md group-hover:shadow-orange-500/20"
                    />

                    {/* X-axis label */}
                    <div className="mt-2 text-[10px] font-medium text-slate-400 text-center truncate w-full">
                      {d.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Interactive Exercise 1RM & Max Weight Curve */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Прогресс 1ПМ и рабочих весов
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Рост расчетного одноповторного максимума (1RM) и максимального веса
            </p>
          </div>

          {/* Exercise Dropdown */}
          <select
            value={selectedExercise}
            onChange={(e) => setSelectedExercise(e.target.value)}
            className="w-full sm:w-auto px-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            {allExerciseNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {exerciseHistoryData.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs flex flex-col items-center justify-center gap-2">
            <TrendingUp className="w-8 h-8 text-slate-700" />
            <p>Нет записанных подходов для «{selectedExercise}». Выполните упражнение на тренировке, чтобы построить график прогресса!</p>
          </div>
        ) : (
          <div className="mt-4 sm:mt-6">
            {/* PR stats header */}
            <div className="grid grid-cols-3 gap-2 p-2.5 sm:p-3 bg-slate-950/80 rounded-xl border border-slate-800 mb-4 sm:mb-6 text-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Текущий рекорд</div>
                <div className="text-sm sm:text-base font-extrabold text-orange-400 font-mono tabular-nums">
                  {Math.max(...exerciseHistoryData.map((p) => p.maxWeight))} кг
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Расчетный 1ПМ</div>
                <div className="text-sm sm:text-base font-extrabold text-white font-mono tabular-nums">
                  {Math.round(Math.max(...exerciseHistoryData.map((p) => p.estimated1RM)))} кг
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Сессий с упр.</div>
                <div className="text-sm sm:text-base font-extrabold text-slate-200 font-mono tabular-nums">
                  {exerciseHistoryData.length}
                </div>
              </div>
            </div>

            {/* SVG Line Curve */}
            <div className="relative h-48 sm:h-60 w-full overflow-hidden">
              <svg className="w-full h-full overflow-hidden" viewBox="0 0 500 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Guide lines */}
                <line x1="0" y1="40" x2="500" y2="40" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="0" y1="160" x2="500" y2="160" stroke="#1e293b" strokeDasharray="3 3" />

                {/* Draw Area & Line */}
                {(() => {
                  const points = exerciseHistoryData.map((p, idx) => {
                    const x = exerciseHistoryData.length === 1 ? 250 : (idx / (exerciseHistoryData.length - 1)) * 460 + 20;
                    const range = Math.max(20, maxExercise1RM - minExercise1RM);
                    const y = 170 - ((p.estimated1RM - minExercise1RM) / range) * 130;
                    return { x, y, data: p };
                  });

                  const linePath = points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
                  const areaPath = `${linePath} L ${points[points.length - 1].x} 190 L ${points[0].x} 190 Z`;

                  return (
                    <>
                      <path d={areaPath} fill="url(#curveGradient)" />
                      <path d={linePath} fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      {points.map((pt, i) => (
                        <g key={i}>
                          <circle cx={pt.x} cy={pt.y} r="5" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>

              {/* Data points labels under SVG */}
              <div className="flex justify-between text-[10px] text-slate-400 mt-2 px-1">
                {exerciseHistoryData.map((p, i) => (
                  <div key={i} className="text-center">
                    <span className="font-bold text-slate-200">{p.maxWeight}кг</span>
                    <span className="text-slate-500 block text-[9px]">{p.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Two Columns: Muscle Groups + Activity Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Muscle Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
          <h3 className="text-base font-bold text-white tracking-tight pb-3 border-b border-slate-800">
            Распределение по Мышечным Группам
          </h3>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Доля общего объема нагрузки по мышцам
          </p>

          <div className="space-y-3">
            {muscleDistribution.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                Распределение нагрузки появится после первой выполненной тренировки
              </div>
            ) : (
              muscleDistribution.map((item) => (
                <div key={item.muscle}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-200">{item.muscle}</span>
                    <span className="text-orange-400 font-mono">{item.percent}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      style={{ width: `${item.percent}%` }}
                      className="h-full bg-linear-to-r from-orange-600 to-amber-500 rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Regularity Heatmap */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
          <h3 className="text-base font-bold text-white tracking-tight pb-3 border-b border-slate-800">
            Календарь Регулярности (12 недель)
          </h3>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Частота и дисциплина тренировочных дней
          </p>

          <div className="w-full flex justify-center py-2 overflow-x-hidden">
            <div className="flex gap-1 sm:gap-1.5">
              {heatmapWeeks.map((wk) => (
                <div key={wk.weekIdx} className="flex flex-col gap-1 sm:gap-1.5">
                  {wk.days.map((d) => (
                    <div
                      key={d.date}
                      className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-xs transition ${
                        d.hasWorkout
                          ? 'bg-orange-500 shadow-xs shadow-orange-500/50'
                          : 'bg-slate-950 border border-slate-800/80'
                      }`}
                      title={d.hasWorkout ? `Тренировка: ${d.date}` : d.date}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-4 pt-3 border-t border-slate-800">
            <span>Редко</span>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs bg-slate-950 border border-slate-800"></div>
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs bg-orange-500/50"></div>
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-xs bg-orange-500"></div>
            </div>
            <span>Регулярно</span>
          </div>
        </div>
      </div>

      {/* 4. PRs Hall of Fame */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
          <Award className="w-5 h-5 text-orange-400" />
          <h3 className="text-base font-bold text-white">Зал Личных Рекордов (PR)</h3>
        </div>

        {/* Mobile Cards (strictly vertical, no sideways scrolling) */}
        <div className="space-y-2.5 sm:hidden mt-3">
          {Object.values(personalRecords).length === 0 ? (
            <div className="py-6 text-center text-slate-500 text-xs">
              Рекорды появятся после первой завершенной тренировки
            </div>
          ) : (
            Object.values(personalRecords).map((pr) => (
              <div key={pr.exerciseName} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white truncate max-w-[180px]">{pr.exerciseName}</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(pr.date).toLocaleDateString('ru-RU')}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/60 text-xs">
                  <span className="text-slate-400">
                    Макс:{' '}
                    <span className="font-extrabold text-orange-400 font-mono tabular-nums">
                      {pr.maxWeight} кг
                    </span>{' '}
                    × {pr.repsAtMax}
                  </span>
                  <span className="text-slate-400">
                    1ПМ:{' '}
                    <span className="font-bold text-white font-mono tabular-nums">
                      {Math.round(pr.estimated1RM)} кг
                    </span>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-2.5 px-3">Упражнение</th>
                <th className="py-2.5 px-3 text-center">Макс. вес</th>
                <th className="py-2.5 px-3 text-center">Повторы</th>
                <th className="py-2.5 px-3 text-center">Расчетный 1ПМ</th>
                <th className="py-2.5 px-3 text-right">Дата рекорда</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {Object.values(personalRecords).length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    Рекорды появятся после первой завершенной тренировки
                  </td>
                </tr>
              ) : (
                Object.values(personalRecords).map((pr) => (
                  <tr key={pr.exerciseName} className="hover:bg-slate-950/40 transition">
                    <td className="py-3 px-3 font-semibold text-white">{pr.exerciseName}</td>
                    <td className="py-3 px-3 text-center font-mono font-extrabold text-orange-400 tabular-nums">
                      {pr.maxWeight} кг
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-slate-300 tabular-nums">
                      {pr.repsAtMax}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-white tabular-nums">
                      {Math.round(pr.estimated1RM)} кг
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400 font-mono text-[11px]">
                      {new Date(pr.date).toLocaleDateString('ru-RU')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
