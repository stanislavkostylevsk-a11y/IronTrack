import { useState, useEffect } from 'react';
import {
  Download,
  Share2,
  PlusSquare,
  X,
  Smartphone,
  CheckCircle,
  MoreVertical,
  Compass,
  Zap,
  Info
} from 'lucide-react';
import { usePWAInstall, DetectedBrowser } from '../hooks/usePWAInstall';

interface InstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AndroidBrowserTab = 'chrome' | 'samsung' | 'yandex' | 'firefox' | 'other' | 'ios';

export function InstallModal({ isOpen, onClose }: InstallModalProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, detectedBrowser, promptInstall, markAsInstalled } = usePWAInstall();

  // Determine initial selected browser tab
  const getInitialTab = (): AndroidBrowserTab => {
    if (isIOS) return 'ios';
    if (detectedBrowser === 'samsung') return 'samsung';
    if (detectedBrowser === 'yandex') return 'yandex';
    if (detectedBrowser === 'firefox') return 'firefox';
    if (detectedBrowser === 'chrome' || isAndroid) return 'chrome';
    return 'other';
  };

  const [activeTab, setActiveTab] = useState<AndroidBrowserTab>(getInitialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(getInitialTab());
    }
  }, [isOpen, detectedBrowser, isIOS, isAndroid]);

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    if (isInstallable) {
      const ok = await promptInstall();
      if (ok) {
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Установка приложения</h3>
              <p className="text-[11px] text-slate-400">Работает в любом браузере на Android</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
            title="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs pr-0.5">
          {isInstalled ? (
            <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-2xl text-center space-y-2">
              <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
              <div className="font-bold text-white text-sm">Приложение уже установлено!</div>
              <p className="text-[11px] text-slate-300">
                IronTrack работает на вашем смартфоне как нативное приложение — открывайте его прямо с рабочего стола.
              </p>
            </div>
          ) : (
            <>
              {/* Native 1-Click Install Button if supported by current browser (Chrome, Edge, Samsung) */}
              {isInstallable && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-orange-500/15 via-orange-600/10 to-transparent border border-orange-500/30 space-y-2.5">
                  <div className="flex items-center gap-2 text-orange-400 font-bold">
                    <Zap className="w-4 h-4 fill-current" />
                    <span>Быстрая установка в 1 нажатие</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    Ваш браузер поддерживает автоматическую установку на главный экран.
                  </p>
                  <button
                    onClick={handleNativeInstall}
                    className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 active:scale-95 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Установить сейчас</span>
                  </button>
                </div>
              )}

              {/* Universal instructions for all Android browsers */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    Инструкция для вашего браузера:
                  </span>
                  {isAndroid && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
                      Android
                    </span>
                  )}
                </div>

                {/* Browser Selector Tabs */}
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab('chrome')}
                    className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold text-center transition truncate ${
                      activeTab === 'chrome'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Chrome
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('samsung')}
                    className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold text-center transition truncate ${
                      activeTab === 'samsung'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Samsung
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('yandex')}
                    className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold text-center transition truncate ${
                      activeTab === 'yandex'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Яндекс
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('firefox')}
                    className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold text-center transition truncate ${
                      activeTab === 'firefox'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Firefox
                  </button>
                </div>

                {/* Additional tabs row for Opera / Other / iOS */}
                <div className="flex gap-1.5 justify-center">
                  <button
                    type="button"
                    onClick={() => setActiveTab('other')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-medium transition ${
                      activeTab === 'other'
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Opera / Brave / Другой
                  </button>
                  {isIOS && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('ios')}
                      className={`px-3 py-1 rounded-lg text-[11px] font-medium transition ${
                        activeTab === 'ios'
                          ? 'bg-orange-600 text-white'
                          : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      iPhone / Safari
                    </button>
                  )}
                </div>

                {/* Instructions by Selected Browser */}
                {activeTab === 'chrome' && (
                  <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="font-bold text-white flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                      <Compass className="w-3.5 h-3.5 text-orange-400" />
                      <span>Google Chrome на Android</span>
                    </div>
                    <div className="space-y-2 pt-1 text-[11px]">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                        <span className="text-slate-300">
                          Нажмите на меню <MoreVertical className="w-3.5 h-3.5 inline text-orange-400" /> (три точки в правом верхнем углу).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                        <span className="text-slate-300">
                          Выберите <strong>«Установить приложение»</strong> (или «Добавить на главный экран»).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                        <span className="text-slate-300">
                          Подтвердите установку — ярлык появится на рабочем столе телефона.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'samsung' && (
                  <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="font-bold text-white flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                      <Compass className="w-3.5 h-3.5 text-orange-400" />
                      <span>Samsung Internet на Android</span>
                    </div>
                    <div className="space-y-2 pt-1 text-[11px]">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                        <span className="text-slate-300">
                          Нажмите на стрелочку <strong>⬇️ Установить</strong> в адресной строке или меню <strong>≡</strong> (внизу справа).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                        <span className="text-slate-300">
                          Выберите <strong>«Добавить страницу в»</strong> → <strong>«Главный экран»</strong> (или «Экран приложений»).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                        <span className="text-slate-300">
                          Нажмите <strong>«Добавить»</strong> — приложение готово к работе!
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'yandex' && (
                  <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="font-bold text-white flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                      <Compass className="w-3.5 h-3.5 text-orange-400" />
                      <span>Яндекс Браузер на Android</span>
                    </div>
                    <div className="space-y-2 pt-1 text-[11px]">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                        <span className="text-slate-300">
                          Нажмите на значок меню <MoreVertical className="w-3.5 h-3.5 inline text-orange-400" /> в строке поиска или внизу экрана.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                        <span className="text-slate-300">
                          Выберите <strong>«Добавить ярлык»</strong> или <strong>«На главный экран»</strong>.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                        <span className="text-slate-300">
                          Приложение будет доступно с рабочего стола телефона.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'firefox' && (
                  <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="font-bold text-white flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                      <Compass className="w-3.5 h-3.5 text-orange-400" />
                      <span>Mozilla Firefox на Android</span>
                    </div>
                    <div className="space-y-2 pt-1 text-[11px]">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                        <span className="text-slate-300">
                          Нажмите на меню <MoreVertical className="w-3.5 h-3.5 inline text-orange-400" /> (три точки).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                        <span className="text-slate-300">
                          Выберите пункт <strong>«Установить»</strong> (Install).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                        <span className="text-slate-300">
                          Нажмите «Добавить автоматически» на главный экран.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'other' && (
                  <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="font-bold text-white flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                      <Compass className="w-3.5 h-3.5 text-orange-400" />
                      <span>Opera, Brave, Edge и другие</span>
                    </div>
                    <div className="space-y-2 pt-1 text-[11px]">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                        <span className="text-slate-300">
                          Откройте главное меню вашего браузера (кнопка меню или три точки).
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                        <span className="text-slate-300">
                          Найдите пункт <strong>«Добавить на главный экран»</strong> или <strong>«Установить»</strong>.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                        <span className="text-slate-300">
                          Подтвердите добавление значка на рабочий стол.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'ios' && (
                  <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                    <div className="font-bold text-white flex items-center gap-1.5 pb-1 border-b border-slate-800/80">
                      <Share2 className="w-3.5 h-3.5 text-orange-400" />
                      <span>Safari на iPhone / iPad</span>
                    </div>
                    <div className="space-y-2 pt-1 text-[11px]">
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                        <span className="text-slate-300">
                          Нажмите кнопку «Поделиться» <Share2 className="w-3.5 h-3.5 inline text-orange-400" /> в нижней панели Safari.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                        <span className="text-slate-300">
                          Прокрутите список и нажмите <PlusSquare className="w-3.5 h-3.5 inline text-orange-400" /> <strong>«На экран „Домой“»</strong>.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                        <span className="text-slate-300">
                          Нажмите <strong>«Добавить»</strong> в верхнем правом углу.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[10px] text-slate-400">
                  <Info className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  <span>
                    После установки приложение открывается на весь экран без адресной строки браузера и работает автономно.
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-3 pt-3 border-t border-slate-800 shrink-0">
          {isInstalled ? (
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs shadow-md transition"
            >
              Закрыть
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  markAsInstalled();
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4 text-white" />
                <span>Я установил приложение</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 font-semibold text-xs transition"
              >
                Закрыть
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
