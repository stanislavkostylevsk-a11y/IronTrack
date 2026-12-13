import { useState, useEffect, useRef } from 'react';
import {
  Play, Pause, Check, Plus, Trash2, Dumbbell, Clock, Flame,
  ChevronRight, X, Sparkles, MessageSquare, ArrowLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { WorkoutSession, ExerciseLog, WorkoutSet, MuscleGroup, UserProfile } from '../types/workout';
import { storage } from '../services/storageService';
import { formatDuration, computeSessionStats, computeSuggestedWeights, calculate1RM, sounds } from '../utils/workoutMath';
import { EXERCISE_CATALOG } from '../data/defaultProgram';
import { RestTimerFloating } from './RestTimerFloating';

interface ActiveWorkoutViewProps {
  workout: WorkoutSession;
  profile: UserProfile;
  allWorkouts?: WorkoutSession[];
  onFinishWorkout: (completedWorkout: WorkoutSession) => void;
  onDiscardWorkout: () => void;
  onBackToOverview?: () => void;
}

export function ActiveWorkoutView({
  workout: initialWorkout,
  profile,
  allWorkouts = [],
  onFinishWorkout,
  onDiscardWorkout,
  onBackToOverview
}: ActiveWorkoutViewProps) {
  const [workout, setWorkout] = useState<WorkoutSession>(initialWorkout);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(initialWorkout.durationSeconds || 0);
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);
  const [isRestTimerOpen, setIsRestTimerOpen] = useState<boolean>(false);
  const [restDuration, setRestDuration] = useState<number>(profile.restDurationSeconds || 90);

  const workoutRef = useRef(workout);
  workoutRef.current = workout;

  // Add Exercise Modal
  const [addExerciseModalOpen, setAddExerciseModalOpen] = useState<boolean>(false);
  const [searchExerciseText, setSearchExerciseText] = useState<string>('');
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState<string>('Все');

  // Finish confirmation modal
  const [finishModalOpen, setFinishModalOpen] = useState<boolean>(false);
  const [workoutReflectionNotes, setWorkoutReflectionNotes] = useState<string>('');

  // 1RM Percentage Helper modal
  const [oneRmHelperExercise, setOneRmHelperExercise] = useState<{ name: string; targetPercent?: string } | null>(null);

  // Stopwatch timer
  useEffect(() => {
    if (isTimerPaused) return;

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        // Autosave duration every 5 seconds to localStorage without notifying parent components
        if (next % 5 === 0) {
          storage.saveActiveWorkout({
            ...workoutRef.current,
            durationSeconds: next,
            updatedAt: Date.now()
          }, false);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerPaused]);

  // Sync state to local storage whenever workout structure changes
  const updateWorkout = (newWorkout: WorkoutSession) => {
    const stats = computeSessionStats(newWorkout.exercises);
    const updated: WorkoutSession = {
      ...newWorkout,
      totalTonnage: stats.totalTonnage,
      totalSets: stats.totalSets,
      totalReps: stats.totalReps,
      durationSeconds: elapsedSeconds,
      updatedAt: Date.now()
    };
    workoutRef.current = updated;
    setWorkout(updated);
    storage.saveActiveWorkout(updated, false);
  };

  // Toggle set completed
  const handleToggleSet = (exIdx: number, setIdx: number) => {
    const exercises = [...workout.exercises];
    const sets = [...exercises[exIdx].sets];
    const currentSet = sets[setIdx];
    const willBeCompleted = !currentSet.completed;

    sets[setIdx] = {
      ...currentSet,
      completed: willBeCompleted,
      completedAt: willBeCompleted ? Date.now() : undefined
    };
    exercises[exIdx] = { ...exercises[exIdx], sets };

    updateWorkout({ ...workout, exercises });

    if (willBeCompleted) {
      if (profile.soundEnabled) {
        sounds.playTick();
      }
      // Start rest timer automatically!
      setRestDuration(profile.restDurationSeconds || 90);
      setIsRestTimerOpen(true);
    }
  };

  // Update set weight / reps
  const handleUpdateSetWeight = (exIdx: number, setIdx: number, val: number) => {
    const exercises = [...workout.exercises];
    const sets = [...exercises[exIdx].sets];
    sets[setIdx] = { ...sets[setIdx], weight: Math.max(0, Math.round(val * 10) / 10) };
    exercises[exIdx] = { ...exercises[exIdx], sets };
    updateWorkout({ ...workout, exercises });
  };

  const handleUpdateSetReps = (exIdx: number, setIdx: number, val: number) => {
    const exercises = [...workout.exercises];
    const sets = [...exercises[exIdx].sets];
    sets[setIdx] = { ...sets[setIdx], reps: Math.max(0, val) };
    exercises[exIdx] = { ...exercises[exIdx], sets };
    updateWorkout({ ...workout, exercises });
  };

  // Add extra set to exercise
  const handleAddSet = (exIdx: number) => {
    const exercises = [...workout.exercises];
    const currentSets = exercises[exIdx].sets;
    const lastSet = currentSets[currentSets.length - 1];

    const newSet: WorkoutSet = {
      id: `s-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      setNumber: currentSets.length + 1,
      weight: lastSet ? lastSet.weight : 50,
      reps: lastSet ? lastSet.reps : 10,
      targetReps: lastSet?.targetReps,
      completed: false
    };

    exercises[exIdx] = {
      ...exercises[exIdx],
      sets: [...currentSets, newSet]
    };
    updateWorkout({ ...workout, exercises });
  };

  // Delete set
  const handleDeleteSet = (exIdx: number, setIdx: number) => {
    const exercises = [...workout.exercises];
    const filtered = exercises[exIdx].sets.filter((_, idx) => idx !== setIdx);
    const renumbered = filtered.map((s, i) => ({ ...s, setNumber: i + 1 }));
    exercises[exIdx] = { ...exercises[exIdx], sets: renumbered };
    updateWorkout({ ...workout, exercises });
  };

  // Add new exercise to workout
  const handleSelectAddExercise = (name: string, muscleGroup: MuscleGroup) => {
    const newEx: ExerciseLog = {
      id: `ex-${Date.now()}`,
      name,
      muscleGroup,
      sets: [
        { id: `s1-${Date.now()}`, setNumber: 1, weight: 60, reps: 10, completed: false },
        { id: `s2-${Date.now()}`, setNumber: 2, weight: 60, reps: 10, completed: false },
        { id: `s3-${Date.now()}`, setNumber: 3, weight: 60, reps: 10, completed: false }
      ]
    };
    updateWorkout({
      ...workout,
      exercises: [...workout.exercises, newEx]
    });
    setAddExerciseModalOpen(false);
  };

  // Remove exercise
  const handleDeleteExercise = (exIdx: number) => {
    if (confirm('Удалить это упражнение из текущей тренировки?')) {
      const exercises = workout.exercises.filter((_, idx) => idx !== exIdx);
      updateWorkout({ ...workout, exercises });
    }
  };

  // Finish workout handler
  const handleFinishConfirm = () => {
    const finalStats = computeSessionStats(workout.exercises);
    const finishedWorkout: WorkoutSession = {
      ...workout,
      durationSeconds: elapsedSeconds,
      endTime: Date.now(),
      status: 'completed',
      totalTonnage: finalStats.totalTonnage,
      totalSets: finalStats.totalSets,
      totalReps: finalStats.totalReps,
      notes: workoutReflectionNotes || workout.notes,
      updatedAt: Date.now()
    };

    // Confetti celebration!
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      sounds.playSuccessFanfare();
    } catch {}

    onFinishWorkout(finishedWorkout);
  };

  // Look up previous performance for an exercise from history
  const allHistory = allWorkouts;
  const getPreviousPerformance = (exerciseName: string) => {
    for (const past of allHistory) {
      if (past.id === workout.id) continue;
      const match = past.exercises.find((e) => e.name === exerciseName);
      if (match) {
        const validSets = match.sets.filter((s) => s.completed && s.weight > 0);
        if (validSets.length > 0) {
          const best = validSets.reduce((prev, curr) => (curr.weight > prev.weight ? curr : prev), validSets[0]);
          return `${best.weight} кг × ${best.reps}`;
        }
      }
    }
    return null;
  };

  const stats = computeSessionStats(workout.exercises);
  const totalPlannedSets = workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const progressPercent = totalPlannedSets > 0 ? Math.round((stats.totalSets / totalPlannedSets) * 100) : 0;

  // Filter exercises in add modal
  const muscleGroups: string[] = ['Все', 'Грудь', 'Спина', 'Ноги', 'Плечи', 'Бицепс', 'Трицепс', 'Пресс'];
  const filteredCatalog = EXERCISE_CATALOG.filter((ex) => {
    const matchMuscle = selectedMuscleFilter === 'Все' || ex.muscleGroup === selectedMuscleFilter;
    const matchText = ex.name.toLowerCase().includes(searchExerciseText.toLowerCase());
    return matchMuscle && matchText;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-36">
      {/* Pinned Sticky Session Header */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {onBackToOverview && (
              <button
                onClick={onBackToOverview}
                className="p-1.5 sm:p-2 -ml-1 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition shrink-0"
                title="Назад в меню (тренировка продолжается в фоне)"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-400">В эфире</span>
                {workout.weekNumber && workout.dayNumber && (
                  <span className="text-[10px] sm:text-xs text-slate-400 truncate">
                    · Нед {workout.weekNumber}, Д {workout.dayNumber}
                  </span>
                )}
              </div>
              <h1 className="text-sm sm:text-lg font-bold text-white tracking-tight truncate max-w-[130px] xs:max-w-[200px] sm:max-w-md">
                {workout.title}
              </h1>
            </div>
          </div>

          {/* Stopwatch & Action buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setIsTimerPaused(!isTimerPaused)}
              className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-mono font-bold text-xs sm:text-sm tabular-nums active:scale-95 transition"
              title={isTimerPaused ? 'Возобновить секундомер' : 'Пауза'}
            >
              {isTimerPaused ? <Play className="w-3.5 h-3.5 text-amber-400 fill-current" /> : <Clock className="w-3.5 h-3.5 text-orange-400" />}
              <span>{formatDuration(elapsedSeconds)}</span>
            </button>

            <button
              onClick={() => setFinishModalOpen(true)}
              className="px-2.5 sm:px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-orange-600/20 active:scale-95 transition flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">Завершить</span>
            </button>
          </div>
        </div>

        {/* Live Progress Bar and KPIs */}
        <div className="max-w-4xl mx-auto mt-2 pt-2 border-t border-slate-800/80 grid grid-cols-3 gap-1.5 sm:gap-2 text-center text-xs">
          <div className="p-1 sm:p-1.5 bg-slate-950/60 rounded-lg border border-slate-800/60">
            <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-medium">Тоннаж</div>
            <div className="text-xs sm:text-sm font-extrabold text-orange-400 font-mono tabular-nums">
              {stats.totalTonnage.toLocaleString('ru-RU')} <span className="text-[9px] sm:text-[10px] font-normal text-slate-400">кг</span>
            </div>
          </div>
          <div className="p-1 sm:p-1.5 bg-slate-950/60 rounded-lg border border-slate-800/60">
            <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-medium">Подходы</div>
            <div className="text-xs sm:text-sm font-extrabold text-white font-mono tabular-nums">
              {stats.totalSets} <span className="text-[9px] sm:text-[10px] text-slate-400">/ {totalPlannedSets}</span>
            </div>
          </div>
          <div className="p-1 sm:p-1.5 bg-slate-950/60 rounded-lg border border-slate-800/60">
            <div className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-medium">Повторения</div>
            <div className="text-xs sm:text-sm font-extrabold text-white font-mono tabular-nums">
              {stats.totalReps}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content: Exercise Cards */}
      <main className="max-w-4xl mx-auto px-2.5 sm:px-4 mt-3 sm:mt-6 space-y-4 sm:space-y-6">
        {workout.exercises.map((exercise, exIdx) => {
          const prevPerf = getPreviousPerformance(exercise.name);
          const user1RM = profile.oneRepMaxes[exercise.name] || 0;
          const suggested = computeSuggestedWeights(user1RM, exercise.targetDescription);

          return (
            <div
              key={exercise.id}
              className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-3 sm:p-5 shadow-xl transition overflow-hidden"
            >
              {/* Exercise Header */}
              <div className="flex items-start justify-between gap-2 sm:gap-3 pb-3 border-b border-slate-800">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight break-words">
                      {exercise.name}
                    </h2>
                    <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
                      {exercise.muscleGroup}
                    </span>
                    {exercise.targetDescription && (
                      <span className="text-[10px] sm:text-[11px] font-semibold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-md">
                        {exercise.targetDescription}
                      </span>
                    )}
                  </div>

                  {/* Previous Performance & 1RM calculator helper */}
                  <div className="flex items-center gap-2 sm:gap-3 mt-1.5 text-xs text-slate-400 flex-wrap">
                    {prevPerf && (
                      <div className="flex items-center gap-1 text-slate-300">
                        <span className="text-slate-500 text-[10px] sm:text-xs">В прошлый раз:</span>
                        <span className="font-semibold text-slate-200 tabular-nums text-[10px] sm:text-xs">{prevPerf}</span>
                      </div>
                    )}
                    {suggested && (
                      <div className="flex items-center gap-1 text-amber-300">
                        <span className="text-slate-500 text-[10px] sm:text-xs">Реком. вес ({exercise.targetDescription?.match(/(\d+-\d+%|\d+%)/)?.[0]}):</span>
                        <span className="font-bold text-amber-400 tabular-nums text-[10px] sm:text-xs">{suggested.display}</span>
                      </div>
                    )}
                    <button
                      onClick={() => setOneRmHelperExercise({ name: exercise.name, targetPercent: exercise.targetDescription })}
                      className="text-[10px] sm:text-[11px] text-orange-400 hover:text-orange-300 underline underline-offset-2 transition"
                    >
                      Калькулятор % 1ПМ
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteExercise(exIdx)}
                  className="p-1.5 sm:p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition shrink-0"
                  title="Удалить упражнение"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Set rows */}
              <div className="mt-3 sm:mt-4 space-y-1.5 sm:space-y-2">
                <div className="grid grid-cols-12 gap-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-0.5 sm:px-2">
                  <div className="col-span-2 text-center">Сет</div>
                  <div className="col-span-5 text-center">Вес (кг)</div>
                  <div className="col-span-3 text-center">Повторы</div>
                  <div className="col-span-2 text-center">Готово</div>
                </div>

                {exercise.sets.map((set, setIdx) => (
                  <div
                    key={set.id}
                    className={`grid grid-cols-12 gap-1 items-center p-1 sm:p-2 rounded-xl border transition ${
                      set.completed
                        ? 'bg-emerald-950/30 border-emerald-800/60'
                        : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    {/* Set Number */}
                    <div className="col-span-2 flex items-center justify-center font-bold font-mono text-xs sm:text-sm text-slate-300">
                      {set.setNumber}
                    </div>

                    {/* Weight Input + Steppers */}
                    <div className="col-span-5 flex items-center justify-center gap-0.5 sm:gap-1 min-w-0">
                      <button
                        onClick={() => handleUpdateSetWeight(exIdx, setIdx, set.weight - 0.5)}
                        className="w-5.5 h-7 sm:w-7 sm:h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 active:scale-95 transition shrink-0"
                        title="-0.5 кг"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={set.weight || ''}
                        onChange={(e) => handleUpdateSetWeight(exIdx, setIdx, parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        className="w-10 sm:w-16 h-7 sm:h-8 px-0.5 text-center text-xs sm:text-sm font-extrabold text-white bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:border-orange-500 tabular-nums min-w-0 shrink"
                      />
                      <button
                        onClick={() => handleUpdateSetWeight(exIdx, setIdx, set.weight + 0.5)}
                        className="w-5.5 h-7 sm:w-7 sm:h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 active:scale-95 transition shrink-0"
                        title="+0.5 кг"
                      >
                        +
                      </button>
                    </div>

                    {/* Reps Input + Steppers */}
                    <div className="col-span-3 flex items-center justify-center gap-0.5 sm:gap-1 min-w-0">
                      <button
                        onClick={() => handleUpdateSetReps(exIdx, setIdx, set.reps - 1)}
                        className="w-5.5 h-7 sm:w-7 sm:h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 active:scale-95 transition shrink-0"
                        title="-1"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={set.reps || ''}
                        onChange={(e) => handleUpdateSetReps(exIdx, setIdx, parseInt(e.target.value, 10) || 0)}
                        placeholder="0"
                        className="w-8 sm:w-12 h-7 sm:h-8 px-0.5 text-center text-xs sm:text-sm font-extrabold text-white bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:border-orange-500 tabular-nums min-w-0 shrink"
                      />
                      <button
                        onClick={() => handleUpdateSetReps(exIdx, setIdx, set.reps + 1)}
                        className="w-5.5 h-7 sm:w-7 sm:h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 active:scale-95 transition shrink-0"
                        title="+1"
                      >
                        +
                      </button>
                    </div>

                    {/* Completion Checkmark */}
                    <div className="col-span-2 flex items-center justify-center">
                      <button
                        onClick={() => handleToggleSet(exIdx, setIdx)}
                        className={`w-7 h-7 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all active:scale-90 shadow-md ${
                          set.completed
                            ? 'bg-emerald-600 text-white shadow-emerald-600/30 font-bold'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700'
                        }`}
                        title={set.completed ? 'Отметить как невыполненный' : 'Выполнено! Начать отдых'}
                      >
                        <Check className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${set.completed ? 'stroke-[3]' : 'stroke-[2]'}`} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add set and notes */}
              <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <button
                  onClick={() => handleAddSet(exIdx)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-orange-400 font-medium transition active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Добавить подход</span>
                </button>

                <input
                  type="text"
                  placeholder="Заметка к упражнению..."
                  value={exercise.notes || ''}
                  onChange={(e) => {
                    const exercises = [...workout.exercises];
                    exercises[exIdx] = { ...exercises[exIdx], notes: e.target.value };
                    updateWorkout({ ...workout, exercises });
                  }}
                  className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-slate-600 w-full sm:w-64"
                />
              </div>
            </div>
          );
        })}

        {/* Add Exercise Button */}
        <div className="pt-2">
          <button
            onClick={() => setAddExerciseModalOpen(true)}
            className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-800 hover:border-orange-500/50 bg-slate-900/40 hover:bg-slate-900 text-slate-300 hover:text-orange-400 font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-5 h-5" />
            <span>Добавить еще одно упражнение</span>
          </button>
        </div>
      </main>

      {/* Floating Action Bar at bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-30 p-2.5 sm:p-4 bg-gradient-to-t from-slate-950 via-slate-950/95 to-transparent border-t border-slate-800/60 backdrop-blur-md pb-safe">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <button
            onClick={() => {
              if (confirm('Вы уверены, что хотите отменить эту тренировку? Данные сессии будут сброшены.')) {
                onDiscardWorkout();
              }
            }}
            className="p-2 sm:px-4 sm:py-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-rose-950/40 hover:border-rose-800/60 text-slate-400 hover:text-rose-400 text-xs sm:text-sm font-medium transition shrink-0"
            title="Отменить тренировку"
          >
            <span className="hidden sm:inline">Отменить</span>
            <X className="w-4 h-4 sm:hidden" />
          </button>

          <button
            onClick={() => {
              setRestDuration(profile.restDurationSeconds || 90);
              setIsRestTimerOpen(true);
            }}
            className="px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 transition shrink-0"
          >
            <Clock className="w-4 h-4 text-orange-400 shrink-0" />
            <span className="hidden sm:inline">Таймер отдыха</span>
            <span className="sm:hidden text-xs">Отдых</span>
          </button>

          <button
            onClick={() => setFinishModalOpen(true)}
            className="flex-1 py-2.5 sm:py-3 px-3 sm:px-6 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-600/25 active:scale-95 transition flex items-center justify-center gap-1.5 truncate"
          >
            <Check className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate">Завершить</span>
          </button>
        </div>
      </div>

      {/* Floating Rest Timer */}
      <RestTimerFloating
        isOpen={isRestTimerOpen}
        onClose={() => setIsRestTimerOpen(false)}
        initialDuration={restDuration}
        soundEnabled={profile.soundEnabled}
      />

      {/* Add Exercise Modal */}
      {addExerciseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
              <h3 className="text-lg font-bold text-white">Добавить упражнение</h3>
              <button
                onClick={() => setAddExerciseModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search */}
            <div className="mt-4 shrink-0">
              <input
                type="text"
                placeholder="Поиск упражнения..."
                value={searchExerciseText}
                onChange={(e) => setSearchExerciseText(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Muscle Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto py-3 shrink-0 scrollbar-none">
              {muscleGroups.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMuscleFilter(m)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                    selectedMuscleFilter === m
                      ? 'bg-orange-600 text-white font-semibold'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredCatalog.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleSelectAddExercise(item.name, item.muscleGroup)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800/80 text-left transition group"
                >
                  <div>
                    <div className="text-sm font-semibold text-white group-hover:text-orange-400 transition">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-400">{item.muscleGroup}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-orange-400 transition" />
                </button>
              ))}

              {filteredCatalog.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-400">Упражнение не найдено в каталоге.</p>
                  <button
                    onClick={() => handleSelectAddExercise(searchExerciseText, 'Грудь')}
                    className="mt-3 px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-semibold"
                  >
                    Добавить «{searchExerciseText}» как новое
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1RM Helper Modal */}
      {oneRmHelperExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Калькулятор % от 1ПМ</h3>
              <button
                onClick={() => setOneRmHelperExercise(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div className="font-semibold text-orange-400">{oneRmHelperExercise.name}</div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Ваш одноповторный максимум (1ПМ) в этом упражнении (кг):
                </label>
                <input
                  type="number"
                  step="0.5"
                  defaultValue={profile.oneRepMaxes[oneRmHelperExercise.name] || 100}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    const updated = {
                      ...profile,
                      oneRepMaxes: { ...profile.oneRepMaxes, [oneRmHelperExercise.name]: val }
                    };
                    storage.saveProfile(updated);
                  }}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl font-bold text-white"
                />
              </div>

              {/* Table of % */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="text-slate-400 font-medium">Расчет рабочих весов по интенсивности:</div>
                {[
                  { pct: '60%', label: 'Легкий / разминочный (12-15 повт.)' },
                  { pct: '70%', label: 'Умеренно-тяжелый (8-10 повт.)' },
                  { pct: '80%', label: 'Рабочий силовой (4-8 повт.)' },
                ].map((row) => {
                  const oneRm = profile.oneRepMaxes[oneRmHelperExercise.name] || 100;
                  const res = computeSuggestedWeights(oneRm, row.pct);
                  return (
                    <div key={row.pct} className="flex justify-between items-center py-1 border-b border-slate-800/60 last:border-0">
                      <div>
                        <span className="font-bold text-orange-400">{row.pct}</span>
                        <span className="text-[11px] text-slate-400 ml-2">{row.label}</span>
                      </div>
                      <span className="font-extrabold text-white tabular-nums">{res?.display}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-5">
              <button
                onClick={() => setOneRmHelperExercise(null)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
              >
                Понятно
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Finish Workout Summary Modal */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 mb-3 shadow-lg shadow-orange-500/10">
                <Flame className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-white">Завершить тренировку?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Все подходы и результаты будут сохранены в истории тренировок на вашем телефоне.
              </p>
            </div>

            <div className="mt-5 p-4 bg-slate-950 rounded-2xl border border-slate-800 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Время</div>
                <div className="text-base font-extrabold text-white font-mono">{formatDuration(elapsedSeconds)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Подходы</div>
                <div className="text-base font-extrabold text-white font-mono">{stats.totalSets}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Общий вес</div>
                <div className="text-base font-extrabold text-orange-400 font-mono">
                  {(stats.totalTonnage / 1000).toFixed(1)} <span className="text-xs">т</span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Заметка или впечатление от тренировки:
              </label>
              <textarea
                value={workoutReflectionNotes}
                onChange={(e) => setWorkoutReflectionNotes(e.target.value)}
                placeholder="Как самочувствие? Все ли веса закрылись?"
                rows={3}
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setFinishModalOpen(false)}
                className="flex-1 py-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-sm font-medium text-slate-300 transition"
              >
                Продолжить занятие
              </button>
              <button
                onClick={handleFinishConfirm}
                className="flex-1 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm shadow-lg shadow-orange-600/30 active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
