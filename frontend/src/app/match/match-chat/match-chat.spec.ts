import { TestBed } from '@angular/core/testing';
import { page, userEvent } from 'vitest/browser';
import { DatePipe } from '@angular/common';

import { MatchChat } from './match-chat';

describe(`${MatchChat.name}`, () => {
  const setup = () => {
    const mockMe = { id: '1' };
    const mockOpponent = { id: '2', username: 'opponent' };

    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(MatchChat);
    fixture.componentRef.setInput('me', mockMe);
    fixture.componentRef.setInput('opponent', mockOpponent);
    fixture.componentRef.setInput('messages', []);

    const messageInput = page.getByPlaceholder('Say something');
    const sendButton = page.getByRole('button', { name: 'Send' });

    return { fixture, mockMe, mockOpponent, messageInput, sendButton };
  };

  it('should display empty message if there are no messages', async () => {
    setup();

    await expect.element(page.getByText('No messages')).toBeVisible();
  });

  it('should display messages', async () => {
    const { fixture, mockMe, mockOpponent } = setup();
    const messages = [
      { senderId: mockMe.id, text: 'Hello', timestamp: new Date('2026-10-14T10:00:00') },
      { senderId: mockOpponent.id, text: 'Hi there', timestamp: new Date('2026-10-14T10:05:00') }
    ];
    fixture.componentRef.setInput('messages', messages);

    const datePipe = new DatePipe('en-US');

    await expect.element(page.getByText('You')).toBeVisible();
    await expect.element(page.getByText(messages[0].text)).toBeVisible();
    await expect
      .element(page.getByText(datePipe.transform(messages[0].timestamp, 'shortTime')!))
      .toBeVisible();
    await expect.element(page.getByText(mockOpponent.username)).toBeVisible();
    await expect.element(page.getByText(messages[1].text)).toBeVisible();
    await expect
      .element(page.getByText(datePipe.transform(messages[1].timestamp, 'shortTime')!))
      .toBeVisible();
  });

  it('should disable send button if input is empty', async () => {
    const { messageInput, sendButton } = setup();

    await expect.element(sendButton).toBeDisabled();
    await messageInput.fill('   ');
    await expect.element(sendButton).toBeDisabled();
    await messageInput.fill('Hi');
    await expect.element(sendButton).toBeEnabled();
  });

  it('should emit event and clear input when clicking send button', async () => {
    const { fixture, messageInput, sendButton } = setup();
    const mockMessage = 'Hi';
    const sentSpy = vi.spyOn(fixture.componentInstance.sent, 'emit');

    await messageInput.fill(mockMessage);
    await sendButton.click();

    expect(sentSpy).toHaveBeenCalledWith(mockMessage);
    await expect.element(messageInput).toHaveValue('');
  });

  it('should emit event and clear input when pressing Enter', async () => {
    const { fixture, messageInput } = await setup();
    const mockMessage = 'Hello';
    const sentSpy = vi.spyOn(fixture.componentInstance.sent, 'emit');

    await messageInput.fill(mockMessage);
    await userEvent.type(messageInput, '{Enter}');

    expect(sentSpy).toHaveBeenCalledWith(mockMessage);
    await expect.element(messageInput).toHaveValue('');
  });
});
