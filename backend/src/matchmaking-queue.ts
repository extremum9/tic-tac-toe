import type { Player } from './match-store';

export type MatchmakingQueueItem = Player & { socketId: string };

class MatchmakingQueue {
  private readonly queue: MatchmakingQueueItem[] = [];

  public enqueue(item: MatchmakingQueueItem): void {
    if (!this.queue.some((item) => item.id === item.id)) {
      this.queue.push(item);
    }
  }

  public dequeue(): MatchmakingQueueItem | null {
    return this.empty() ? null : this.queue.shift()!;
  }

  public size(): number {
    return this.queue.length;
  }

  public empty(): boolean {
    return this.queue.length === 0;
  }
}

export const matchmakingQueue = new MatchmakingQueue();
