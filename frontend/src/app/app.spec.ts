import { TestBed } from '@angular/core/testing';
import { page } from 'vitest/browser';

import { App } from './app';

describe(`${App.name}`, () => {
  const setup = () => {
    const fixture = TestBed.createComponent(App);
    const title = page.getByRole('heading', { level: 1 });

    return { fixture, title };
  };

  test('should have title', async () => {
    const { title } = setup();

    await expect.element(title).toHaveTextContent('Tic Tac Toe');
  });
});
