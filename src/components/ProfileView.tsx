import { useState, useEffect } from 'react';
import { User, Dumbbell, Clock, Volume2, RotateCcw, Save, Check, Download, ArrowLeft, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types/workout';
import { storage } from '../services/storageService';
import { PERCENTAGE_EXERCISES } from '../data/defaultProgram';

interface ProfileViewProps {
  profile: UserProfile;
  onOpenInstallModal?: () => void;
  onBackToProgram?: () => void;
}

export function ProfileView({
  profile: initialProfile,
  onOpenInstallModal,
  onBackToProgram
}: ProfileViewProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    storage.saveProfile(profile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handle1RMChange = (exercise: string, val: number) => {
    setProfile({
      ...profile,
      oneRepMaxes: {
        ...profile.oneRepMaxes,
        [exercise]: Math.max(0, val)
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        {onBackToProgram && (
          <button
            type="button"
            onClick={onBackToProgram}
            className="p-2 -ml-1 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 border border-slate-800 bg-slate-900 transition flex items-center gap-1.5 active:scale-95 shrink-0"
            title="Назад к плану тренировок"
          >
            <ArrowLeft className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-semibold text-slate-200">Назад</span>
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate">Настройки и Профиль</h1>
          <p className="text-xs text-slate-400 mt-0.5 truncate">
            Параметры атлета, расчет 1ПМ и настройки
          </p>
        </div>
      </div>

      {/* Offline-First Mobile Storage Notice */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-3 text-xs">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <div className="font-bold text-white">Автосохранение включено</div>
          <div className="text-[11px] text-slate-400">Все тренировки, рекорды и настройки надёжно сохраняются на вашем телефоне</div>
        </div>
      </div>

      {/* Install PWA Card */}
      {onOpenInstallModal && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
              <Download className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">Установить приложение на телефон</h3>
              <p className="text-xs text-slate-400 mt-0.5">Быстрый запуск с рабочего стола и тренировки офлайн</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-xs font-bold text-white shadow-md active:scale-95 transition shrink-0"
          >
            Установить
          </button>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-xl space-y-5 sm:space-y-6">
        <h3 className="text-sm sm:text-base font-bold text-white pb-3 border-b border-slate-800">
          Параметры пользователя
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Имя или позывной</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Вес тела (кг)</label>
            <input
              type="number"
              step="0.5"
              value={profile.bodyWeightKg ?? 0}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setProfile({ ...profile, bodyWeightKg: isNaN(val) ? 0 : val });
              }}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Вес грифа по умолчанию (кг)
            </label>
            <input
              type="number"
              step="0.5"
              value={profile.barbellWeightKg ?? 0}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setProfile({ ...profile, barbellWeightKg: isNaN(val) ? 0 : val });
              }}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Время отдыха между подходами
            </label>
            <select
              value={profile.restDurationSeconds}
              onChange={(e) => setProfile({ ...profile, restDurationSeconds: parseInt(e.target.value, 10) })}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value={45}>45 секунд</option>
              <option value={60}>60 секунд</option>
              <option value={90}>90 секунд (рекомендуется)</option>
              <option value={120}>2 минуты (для тяжелых сетов)</option>
              <option value={180}>3 минуты (для максимальной силы)</option>
            </select>
          </div>
        </div>

        {/* Sound Toggle */}
        <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-orange-400" />
            <div>
              <div className="text-xs font-bold text-white">Звуковые сигналы таймера</div>
              <div className="text-[11px] text-slate-400">Гонг по окончании отдыха и отметка подходов</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setProfile({ ...profile, soundEnabled: !profile.soundEnabled })}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${
              profile.soundEnabled ? 'bg-orange-600' : 'bg-slate-800'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                profile.soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 1RM Estimator Table */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Одноповторные максимумы (1ПМ) для расчета %
            </div>
          </div>
          <p className="text-[11px] text-slate-400">
            Используется для мгновенного расчета весов в упражнениях программы (например 80%):
          </p>

          <div className="space-y-2">
            {PERCENTAGE_EXERCISES.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-2 sm:p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-xs gap-2 sm:gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-200 truncate">{item.name}</div>
                  <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 flex-wrap">
                    <span className="text-[10px] text-slate-400">{item.muscleGroup}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 font-medium border border-orange-500/20">
                      {item.percentRange}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <input
                    type="number"
                    step="0.5"
                    value={profile.oneRepMaxes[item.name] !== undefined ? profile.oneRepMaxes[item.name] : 0}
                    placeholder="0"
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      handle1RMChange(item.name, isNaN(val) ? 0 : val);
                    }}
                    className="w-16 sm:w-20 px-1.5 sm:px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-right font-mono font-bold text-white focus:outline-none focus:border-orange-500 text-xs sm:text-sm"
                  />
                  <span className="text-slate-400 font-medium text-xs">кг</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Save */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs sm:text-sm shadow-md active:scale-95 transition"
          >
            {isSaved ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Сохранено!' : 'Сохранить изменения'}</span>
          </button>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                const zeroed = storage.clearProfileData();
                setProfile(zeroed);
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 2000);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-900/40 hover:bg-rose-950/30 text-xs font-semibold text-rose-400 transition"
              title="Обнулить вес тела, вес грифа и 1ПМ"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Обнулить профиль</span>
            </button>

            <button
              type="button"
              onClick={() => {
                storage.clearAllWorkoutHistory();
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 2000);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-900/40 hover:bg-rose-950/30 text-xs font-semibold text-rose-400 transition"
              title="Удалить все сохраненные тренировки и рекорды"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Обнулить тренировки</span>
            </button>
          </div>
        </div>
      </form>

      {onBackToProgram && (
        <button
          type="button"
          onClick={onBackToProgram}
          className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition active:scale-95 shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-orange-400" />
          <span>Вернуться к плану тренировок</span>
        </button>
      )}
    </div>
  );
}
