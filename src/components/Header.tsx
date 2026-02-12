import { Moon, Sun, Music2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-slate-700">
      <div className="max-w-screen-2xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
              <Music2 size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                SoundWave
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Music Player
              </p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-slate-800 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-slate-700 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun size={20} className="text-gray-900 dark:text-white" />
            ) : (
              <Moon size={20} className="text-gray-900 dark:text-white" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
