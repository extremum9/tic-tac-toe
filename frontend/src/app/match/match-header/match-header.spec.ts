import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { createMockPlayer } from '../../test-data';

import { MatchHeader } from './match-header';

describe(`${MatchHeader.name}`, () => {
  const setup = () => {
    const mockMe = createMockPlayer();
    const mockOpponent = createMockPlayer({ username: 'bar', mark: 'O', score: 1 });

    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(MatchHeader);
    fixture.componentRef.setInput('me', mockMe);
    fixture.componentRef.setInput('opponent', mockOpponent);
    fixture.componentRef.setInput('myTurn', true);

    const meWrapper = page.getByCss('[data-testid=me-wrapper]');
    const opponentWrapper = page.getByCss('[data-testid=opponent-wrapper]');

    const borderCssClass = 'border-fuchsia-500!';

    return {
      fixture,
      mockMe,
      mockOpponent,
      meWrapper,
      opponentWrapper,
      borderCssClass
    };
  };

  it('should display player names, marks, and scores', async () => {
    const { mockMe, mockOpponent } = setup();

    await expect.element(page.getByText('You')).toBeVisible();
    await expect.element(page.getByText(mockMe.mark, { exact: true })).toBeVisible();
    await expect.element(page.getByText(mockOpponent.username)).toBeVisible();
    await expect.element(page.getByText(mockOpponent.mark, { exact: true })).toBeVisible();
    await expect.element(page.getByText(`${mockMe.score}`, { exact: true })).toBeVisible();
    await expect.element(page.getByText(`${mockOpponent.score}`, { exact: true })).toBeVisible();
  });

  it('should highlight "You" wrapper if it is my turn', async () => {
    const { meWrapper, opponentWrapper, borderCssClass } = setup();

    await expect.element(meWrapper).toHaveClass(borderCssClass);
    await expect.element(opponentWrapper).not.toHaveClass(borderCssClass);
  });

  it('should highlight opponent wrapper if it is NOT my turn', async () => {
    const { fixture, meWrapper, opponentWrapper, borderCssClass } = setup();
    fixture.componentRef.setInput('myTurn', false);

    await expect.element(meWrapper).not.toHaveClass(borderCssClass);
    await expect.element(opponentWrapper).toHaveClass(borderCssClass);
  });
});
