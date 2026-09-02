import { inject, Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

import { APP_CONFIG } from './providers';

@Injectable({
  providedIn: 'root'
})
export class SocketService implements OnDestroy {
  private readonly appConfig = inject(APP_CONFIG);

  private readonly socket: Socket;

  constructor() {
    this.socket = io(this.appConfig.baseUrl, { autoConnect: false, withCredentials: true });
  }

  public connect(): void {
    if (this.socket.disconnected) {
      this.socket.connect();
    }
  }

  public close(): void {
    if (this.socket.connected) {
      this.socket.close();
    }
  }

  public emit(eventName: string, data?: unknown): void {
    this.socket.emit(eventName, data);
  }

  public on<T>(eventName: string): Observable<T> {
    return new Observable<T>((observer) => {
      const listener = (data: T) => observer.next(data);
      this.socket.on(eventName, listener);

      return () => {
        this.socket.off(eventName, listener);
      };
    });
  }

  public ngOnDestroy(): void {
    this.close();
  }
}
