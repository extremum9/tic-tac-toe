import { inject, Injectable } from '@angular/core';

import { SocketService } from '../socket-service';

@Injectable({
  providedIn: 'root'
})
export class TimeSyncService {
  private readonly socketService = inject(SocketService);

  private serverOffset = 0;

  constructor() {
    this.socketService.on<{ timestamp: number }>('time:sync').subscribe(({ timestamp }) => {
      this.serverOffset = timestamp - performance.now();
    });
  }

  public requestServerTime(): void {
    this.socketService.emit('time:get');
  }

  public getServerTime(): number {
    return performance.now() + this.serverOffset;
  }
}
