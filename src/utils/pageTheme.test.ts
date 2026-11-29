import test from 'node:test';
import assert from 'node:assert/strict';
import { getPageTheme, PAGE_THEMES } from './pageTheme';
import type { AppView } from '../context/JobContext';

const PRIMARY_PAGES: AppView[] = ['home', 'jobs', 'skills', 'tools', 'dashboard', 'about', 'admin'];

test('getPageTheme returns distinct canvas and navbar themes for every primary page', () => {
  const seenThemes = new Set<string>();
  const seenNavbars = new Set<string>();

  for (const view of PRIMARY_PAGES) {
    const theme = getPageTheme(view);
    assert.equal(theme.id, view);
    assert.ok(theme.canvasClass.length > 0);
    assert.ok(theme.navbarClass.length > 0);
    assert.ok(theme.heroGradientClass.length > 0);
    seenThemes.add(theme.themeName);
    seenNavbars.add(theme.navbarClass);
  }

  assert.equal(seenThemes.size, PRIMARY_PAGES.length);
  assert.equal(seenNavbars.size, PRIMARY_PAGES.length);
});

test('all AppView entries exist in PAGE_THEMES', () => {
  const allViews: AppView[] = [...PRIMARY_PAGES, 'auth', 'skill-test'];
  for (const view of allViews) {
    assert.ok(PAGE_THEMES[view], `Missing theme entry for ${view}`);
  }
});
