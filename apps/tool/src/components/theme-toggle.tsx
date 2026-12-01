import { Button as ButtonPrimitive } from '@ui-sdk/react/button';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { useTheme } from '@/lib/theme-provider';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  return (
    <ButtonPrimitive
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} mode`}
      className="inline-flex size-9 shrink-0 items-center justify-center border border-line text-text-muted transition-[color,border-color,background-color,transform] duration-150 ease-out hover:border-text-muted hover:bg-surface-hover hover:text-text-heading active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      {theme === 'light' ? (
        <IconMoon className="size-4" aria-hidden="true" />
      ) : (
        <IconSun className="size-4" aria-hidden="true" />
      )}
    </ButtonPrimitive>
  );
}
