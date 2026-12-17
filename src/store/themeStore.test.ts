import { describe, expect, it } from 'vitest';
import { useThemeStore } from './themeStore';

describe('theme store', () => {
  it('toggles between light and dark and updates the html element', () => {
    useThemeStore.setState({ theme: 'light' });
    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    useThemeStore.getState().toggleTheme();
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});