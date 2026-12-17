import { useThemeStore } from '../store/themeStore';
import { MoonIcon, SunIcon } from './icons';

export function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      className="grid size-9 place-items-center rounded-[10px] border border-line bg-surface text-ink-soft transition-colors hover:border-line-strong hover:text-ink"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {theme === 'dark' ? (
        <SunIcon key="sun" width={18} height={18} className="animate-pop" />
      ) : (
        <MoonIcon key="moon" width={18} height={18} className="animate-pop" />
      )}
    </button>
  );
}