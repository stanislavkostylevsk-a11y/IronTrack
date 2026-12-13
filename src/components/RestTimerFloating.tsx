import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, X, Plus, Minus } from 'lucide-react';
import { sounds } from '../utils/workoutMath';

interface RestTimerFloatingProps {
  initialDuration?: number;
  isOpen: boolean;
  onClose: () => void;
  soundEnabled?: boolean;
}

export function RestTimerFloating({
  initialDuration = 90,
  isOpen,
  onClose,
  soundEnabled = true
}: RestTimerFloatingProps) {
  const [timeLeft, setTimeLeft] = useState<number>(initialDuration);
  const [totalDuration, setTotalDuration] = useState<number>(initialDuration);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [sound, setSound] = useState<boolean>(soundEnabled);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  // Sync when initial duration changes
  useEffect(() => {
    setTimeLeft(initialDuration);
    setTotalDuration(initialDuration);
    setIsRunning(true);
  }, [initialDuration, isOpen]);

  useEffect(() => {
    if (!isOpen || !isRunning) return;

    if (timeLeft <= 0) {
      if (sound) {
        sounds.playTimerFinish();
      }
      setIsRunning(false);
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (sound) sounds.playTimerFinish();
          setIsRunning(false);
          return 0;
        }
        if (prev <= 4 && sound) {
          sounds.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, isRunning, timeLeft, sound]);

  if (!isOpen) return null;

  const progress = totalDuration > 0 ? (timeLeft / totalDuration) : 0;
  const strokeDashoffset = 283 * (1 - progress);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  const addTime = (delta: number) => {
    setTimeLeft((prev) => {
      const next = Math.max(0, prev + delta);
      setTotalDuration((tot) => Math.max(tot, next));
      return next;
    });
  };

  if (isMinimized) {
    return (
      <div
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-20 right-3 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900/95 border border-orange-500/50 shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition backdrop-blur-md"
      >
        <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></div>
        <span className="text-xs font-semibold text-slate-300">Отдых:</span>
        <span className="text-sm font-bold text-orange-400 font-mono tabular-nums">{timeFormatted}</span>
      </div>
    );
  }

  return (
    <div className="fixed bottom-20 left-2.5 right-2.5 sm:bottom-6 sm:left-auto sm:right-6 sm:w-80 z-40 bg-slate-900/95 border border-slate-700/80 rounded-2xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md text-slate-100">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Таймер отдыха
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSound(!sound)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
            title={sound ? 'Звук включен' : 'Без звука'}
          >
            {sound ? <Volume2 className="w-4 h-4 text-orange-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition text-xs font-medium"
            title="Свернуть"
          >
            _
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
            title="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center py-2">
        <div className="relative flex items-center justify-center">
          <svg className="w-28 h-28 transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="45"
              stroke="#1e293b"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r="45"
              stroke={timeLeft === 0 ? '#22c55e' : '#f97316'}
              strokeWidth="6"
              strokeDasharray={283}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute text-center">
            <div className={`text-2xl font-black font-mono tracking-tight tabular-nums ${timeLeft === 0 ? 'text-green-400' : 'text-white'}`}>
              {timeFormatted}
            </div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">
              {timeLeft === 0 ? 'Готов к сету!' : 'Осталось'}
            </div>
          </div>
        </div>
      </div>

      {/* Adjust time buttons */}
      <div className="flex items-center justify-center gap-2 mt-2">
        <button
          onClick={() => addTime(-15)}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition active:scale-95"
        >
          <Minus className="w-3 h-3" /> 15с
        </button>
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="p-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white shadow-md active:scale-95 transition"
        >
          {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
        </button>
        <button
          onClick={() => {
            setTimeLeft(totalDuration);
            setIsRunning(true);
          }}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition active:scale-95"
          title="Сбросить"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => addTime(30)}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition active:scale-95"
        >
          <Plus className="w-3 h-3" /> 30с
        </button>
      </div>

      <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
        <button
          onClick={() => {
            setTimeLeft(60);
            setTotalDuration(60);
            setIsRunning(true);
          }}
          className="hover:text-slate-200 transition"
        >
          60с
        </button>
        <button
          onClick={() => {
            setTimeLeft(90);
            setTotalDuration(90);
            setIsRunning(true);
          }}
          className="hover:text-slate-200 transition font-bold text-orange-400"
        >
          90с
        </button>
        <button
          onClick={() => {
            setTimeLeft(120);
            setTotalDuration(120);
            setIsRunning(true);
          }}
          className="hover:text-slate-200 transition"
        >
          2 мин
        </button>
        <button
          onClick={() => {
            setTimeLeft(180);
            setTotalDuration(180);
            setIsRunning(true);
          }}
          className="hover:text-slate-200 transition"
        >
          3 мин
        </button>
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-orange-400 font-medium transition"
        >
          Пропустить
        </button>
      </div>
    </div>
  );
}
