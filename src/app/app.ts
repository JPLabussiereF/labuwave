import { Component, inject, signal } from '@angular/core';
import type { PermissionState } from '@capacitor/core';
import { Cover } from './cover';
import { MusicLibrary, type Song } from './music-library';
import { Player } from './player';

type Status = 'loading' | 'prompt' | 'denied' | 'ready' | 'error';

@Component({
  selector: 'app-root',
  imports: [Cover],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly library = inject(MusicLibrary);
  protected readonly player = inject(Player);

  protected readonly status = signal<Status>('loading');
  protected readonly songs = signal<Song[]>([]);

  constructor() {
    void this.open();
  }

  protected open(): Promise<void> {
    return this.load(() => this.library.checkAccess());
  }

  protected allow(): Promise<void> {
    return this.load(() => this.library.requestAccess());
  }

  protected formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  private async load(getAccess: () => Promise<PermissionState>): Promise<void> {
    this.status.set('loading');
    try {
      const access = await getAccess();
      if (access !== 'granted') {
        this.status.set(access === 'denied' ? 'denied' : 'prompt');
        return;
      }
      const byTitle = new Intl.Collator('pt-BR', { numeric: true });
      const songs = await this.library.getSongs();
      this.songs.set(songs.sort((a, b) => byTitle.compare(a.title, b.title)));
      this.status.set('ready');
    } catch {
      this.status.set('error');
    }
  }
}
