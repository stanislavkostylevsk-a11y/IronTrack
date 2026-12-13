import { useState, useEffect } from 'react';
import { Navbar, TabKey } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ActiveWorkoutView } from './components/ActiveWorkoutView';
import { ProgramsView } from './components/ProgramsView';
import { WorkoutHistoryView } from './components/WorkoutHistoryView';
import { AnalyticsView } from './components/AnalyticsView';
import { ProfileView } from './components/ProfileView';
import { InstallModal } from './components/InstallModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import { storage } from './services/storageService';
import {
  WorkoutSession,
  TrainingDayRoutine,
  UserProfile,
  ExerciseLog,
  WorkoutSet
} from './types/workout';
import { computeSuggestedWeights } from './utils/workoutMath';

export default function App() {
  const { isInstalled } = usePWAInstall();
  const [profile, setProfile] = useState<UserProfile>(storage.getProfile());
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(storage.getWorkouts());
  const [program, setProgram] = useState(storage.getProgram());
  const [personalRecords, setPersonalRecords] = useState(storage.getPersonalRecords());
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(storage.getActiveWorkout());
  const [currentTab, setCurrentTab] = useState<TabKey>(storage.getActiveWorkout() ? 'active' : 'program');
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  // Subscribe to storage updates for persistent local state
  useEffect(() => {
    const unsubscribe = storage.subscribe(() => {
      setProfile(storage.getProfile());
      setWorkouts(storage.getWorkouts());
      setProgram(storage.getProgram());
      setPersonalRecords(storage.getPersonalRecords());
      setActiveWorkout(storage.getActiveWorkout());
    });

    // Register PWA service worker and automatically check for updates
    let refreshing = false;
    const handleControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    if ('serviceWorker' in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      if (hadController) {
        navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
      }
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('SW register error:', err);
        });
    }

    return () => {
      unsubscribe();
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      }
    };
  }, []);

  // Helper to find previous weights for an exercise to auto-populate
  const findPreviousExerciseData = (name: string): { weight: number; reps: number } | null => {
    for (const w of workouts) {
      const match = w.exercises.find((e) => e.name === name);
      if (match) {
        const completed = match.sets.filter((s) => s.completed && s.weight > 0);
        if (completed.length > 0) {
          return { weight: completed[0].weight, reps: completed[0].reps };
        }
      }
    }
    return null;
  };

  // Start workout from 4-week PDF routine
  const handleStartRoutine = (routine: TrainingDayRoutine) => {
    const now = Date.now();
    const exercises: ExerciseLog[] = routine.exercises.map((item, idx) => {
      const prev = findPreviousExerciseData(item.name);
      const user1RM = profile.oneRepMaxes[item.name] || 0;
      const suggested = computeSuggestedWeights(user1RM, item.targetPercent);

      const defaultWeight = suggested ? suggested.minKg : (prev ? prev.weight : 0);
      const sets: WorkoutSet[] = Array.from({ length: item.defaultSets }).map((_, sIdx) => ({
        id: `s-${idx}-${sIdx}-${Date.now()}`,
        setNumber: sIdx + 1,
        weight: defaultWeight,
        reps: item.defaultReps,
        targetReps: item.defaultReps,
        targetPercent: item.targetPercent,
        completed: false
      }));

      return {
        id: `ex-${idx}-${Date.now()}`,
        name: item.name,
        muscleGroup: item.muscleGroup,
        targetDescription: `${item.defaultSets}х${item.defaultReps}${item.targetPercent ? ` (${item.targetPercent})` : ''}`,
        sets,
        notes: ''
      };
    });

    const newSession: WorkoutSession = {
      id: `w-${now}`,
      title: routine.dayTitle,
      programName: program.title,
      weekNumber: routine.week,
      dayNumber: routine.day,
      date: new Date(now).toISOString(),
      startTime: now,
      durationSeconds: 0,
      exercises,
      totalTonnage: 0,
      totalSets: 0,
      totalReps: 0,
      status: 'active',
      updatedAt: now
    };

    storage.saveActiveWorkout(newSession);
    setActiveWorkout(newSession);
    setCurrentTab('active');
  };

  // Start blank freestyle workout
  const handleStartBlankWorkout = () => {
    const now = Date.now();
    const newSession: WorkoutSession = {
      id: `w-${now}`,
      title: 'Свободная тренировка',
      date: new Date(now).toISOString(),
      startTime: now,
      durationSeconds: 0,
      exercises: [
        {
          id: `ex-init-${now}`,
          name: 'Жим штанги лежа',
          muscleGroup: 'Грудь',
          sets: [
            { id: `s-1-${now}`, setNumber: 1, weight: 0, reps: 8, completed: false },
            { id: `s-2-${now}`, setNumber: 2, weight: 0, reps: 8, completed: false },
            { id: `s-3-${now}`, setNumber: 3, weight: 0, reps: 8, completed: false }
          ]
        }
      ],
      totalTonnage: 0,
      totalSets: 0,
      totalReps: 0,
      status: 'active',
      updatedAt: now
    };

    storage.saveActiveWorkout(newSession);
    setActiveWorkout(newSession);
    setCurrentTab('active');
  };

  // Finish Workout
  const handleFinishWorkout = (completedWorkout: WorkoutSession) => {
    storage.addWorkout(completedWorkout);
    storage.saveActiveWorkout(null);
    setActiveWorkout(null);
    setCurrentTab('history');
  };

  // Discard Workout
  const handleDiscardWorkout = () => {
    storage.saveActiveWorkout(null);
    setActiveWorkout(null);
    setCurrentTab('program');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-orange-500/30 selection:text-orange-200">
      {/* Top Bar Navigation */}
      {currentTab !== 'active' && (
        <Navbar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          activeWorkout={activeWorkout}
          onOpenInstallModal={!isInstalled ? () => setIsInstallModalOpen(true) : undefined}
          onStartBlankWorkout={handleStartBlankWorkout}
        />
      )}

      {/* Main Container */}
      <div className={`flex-1 w-full max-w-full overflow-x-hidden ${currentTab === 'active' ? '' : 'max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-12'}`}>
        {currentTab === 'active' && activeWorkout ? (
          <ActiveWorkoutView
            workout={activeWorkout}
            profile={profile}
            allWorkouts={workouts}
            onFinishWorkout={handleFinishWorkout}
            onDiscardWorkout={handleDiscardWorkout}
            onBackToOverview={() => setCurrentTab('program')}
          />
        ) : currentTab === 'program' ? (
          <ProgramsView
            program={program}
            profile={profile}
            onStartRoutine={handleStartRoutine}
            completedWorkouts={workouts}
            onOpenInstallModal={!isInstalled ? () => setIsInstallModalOpen(true) : undefined}
          />
        ) : currentTab === 'history' ? (
          <WorkoutHistoryView
            workouts={workouts}
            onDeleteWorkout={(id) => storage.deleteWorkout(id)}
            onRepeatWorkout={(w) => {
              // Create new session based on past workout
              const now = Date.now();
              const copy: WorkoutSession = {
                ...w,
                id: `w-${now}`,
                date: new Date(now).toISOString(),
                startTime: now,
                endTime: undefined,
                durationSeconds: 0,
                status: 'active',
                updatedAt: now,
                exercises: w.exercises.map((e, eIdx) => ({
                  ...e,
                  id: `ex-${eIdx}-${now}`,
                  sets: e.sets.map((s, sIdx) => ({
                    ...s,
                    id: `s-${eIdx}-${sIdx}-${now}`,
                    completed: false,
                    completedAt: undefined
                  }))
                }))
              };
              storage.saveActiveWorkout(copy);
              setActiveWorkout(copy);
              setCurrentTab('active');
            }}
          />
        ) : currentTab === 'analytics' ? (
          <AnalyticsView
            workouts={workouts}
            personalRecords={personalRecords}
          />
        ) : (
          <ProfileView
            profile={profile}
            onOpenInstallModal={!isInstalled ? () => setIsInstallModalOpen(true) : undefined}
            onBackToProgram={() => setCurrentTab('program')}
          />
        )}
      </div>

      {/* Mobile Bottom Tab Navigation */}
      {currentTab !== 'active' && (
        <MobileBottomNav
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          activeWorkout={activeWorkout}
        />
      )}

      {/* Install PWA Modal */}
      <InstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />
    </div>
  );
}
