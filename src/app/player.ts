import { Injectable, signal } from '@angular/core';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Song } from './music-library';

export interface PlayerState {
  song?: Pick<Song, 'id' | 'title' | 'artist'>;
  playing: boolean;
  hasNext: boolean;
  failed: boolean;
}

interface PlayerPlugin {
  play(options: { songs: Song[]; index: number }): Promise<void>;
  toggle(): Promise<void>;
  next(): Promise<void>;
  previous(): Promise<void>;
  getState(): Promise<PlayerState>;
  addListener(
    event: 'stateChange',
    listener: (state: PlayerState) => void,
  ): Promise<PluginListenerHandle>;
}

const plugin = registerPlugin<PlayerPlugin>('Player');

@Injectable({ providedIn: 'root' })
export class Player {
  private readonly current = signal<PlayerState>({ playing: false, hasNext: false, failed: false });
  readonly state = this.current.asReadonly();

  constructor() {
    if (Capacitor.isNativePlatform()) {
      void this.connect();
    }
  }

  play(songs: Song[], index: number): Promise<void> {
    return plugin.play({ songs, index });
  }

  toggle(): Promise<void> {
    return plugin.toggle();
  }

  next(): Promise<void> {
    return plugin.next();
  }

  previous(): Promise<void> {
    return plugin.previous();
  }

  private async connect(): Promise<void> {
    await plugin.addListener('stateChange', (state) => this.current.set(state));
    this.current.set(await plugin.getState());
  }
}
