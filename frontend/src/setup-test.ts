import { afterEach, beforeEach, expect, vi } from 'vitest';

beforeEach(() => {
  vi.spyOn(console, 'error');
});

afterEach(() => {
  // check if there are no console errors
  expect(
    console.error,
    'There should be no console errors (see src/setup-test.ts)'
  ).not.toHaveBeenCalled();
});
