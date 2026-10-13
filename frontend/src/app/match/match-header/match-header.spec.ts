import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { MatchHeader } from './match-header';

describe(`${MatchHeader.name}`, () => {
  const setup = async () => {
    const mockMe = { mark: 'X', score: 5 };
    const mockOpponent = { username: 'opponent', mark: 'O', score: 3 };

    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(MatchHeader);
    fixture.componentRef.setInput('me', mockMe);
    fixture.componentRef.setInput('opponent', mockOpponent);
    fixture.componentRef.setInput('myTurn', true);

    const meWrapper = page.getByCss('[data-testid=me-wrapper]');
    const opponentWrapper = page.getByCss('[data-testid=opponent-wrapper]');

    return {
      fixture,
      mockMe,
      mockOpponent,
      meWrapper,
      opponentWrapper
    };
  };

  it('should display player names, marks, and scores', async () => {
    const { mockMe, mockOpponent } = await setup();

    await expect.element(page.getByText('You')).toBeVisible();
    await expect.element(page.getByText(mockMe.mark, { exact: true })).toBeVisible();
    await expect.element(page.getByText(mockOpponent.username)).toBeVisible();
    await expect.element(page.getByText(mockOpponent.mark, { exact: true })).toBeVisible();
    await expect.element(page.getByText(`${mockMe.score}`, { exact: true })).toBeVisible();
    await expect.element(page.getByText(`${mockOpponent.score}`, { exact: true })).toBeVisible();
  });

  it('should highlight "You" wrapper when it is my turn', async () => {
    const { meWrapper, opponentWrapper } = await setup();

    await expect.element(meWrapper).toHaveClass('border-fuchsia-500!');
    await expect.element(opponentWrapper).not.toHaveClass('border-fuchsia-500!');
  });

  it('should highlight opponent wrapper when it is NOT my turn', async () => {
    const { fixture, meWrapper, opponentWrapper } = await setup();
    fixture.componentRef.setInput('myTurn', false);

    await expect.element(meWrapper).not.toHaveClass('border-fuchsia-500!');
    await expect.element(opponentWrapper).toHaveClass('border-fuchsia-500!');
  });
});
