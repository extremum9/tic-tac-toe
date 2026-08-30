import type { User } from '../user/user-model';

export type MatchmakingQueueItem = User & { socketId: string };

class MatchmakingQueue {
  private queue: MatchmakingQueueItem[] = [];

  public enqueue(item: MatchmakingQueueItem): void {
    if (!this.queue.some((currentItem) => currentItem.id === item.id)) {
      this.queue.push(item);
    }
  }

  public dequeue(): MatchmakingQueueItem | null {
    return this.empty() ? null : this.queue.shift()!;
  }

  public remove(id: string): void {
    this.queue = this.queue.filter((item) => item.id !== id);
  }

  public size(): number {
    return this.queue.length;
  }

  public empty(): boolean {
    return this.queue.length === 0;
  }
}

export const matchmakingQueue = new MatchmakingQueue();
