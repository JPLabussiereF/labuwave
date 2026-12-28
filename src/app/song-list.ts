import { Component, inject, input } from '@angular/core';
import { Cover } from './cover';
import type { Song } from './music-library';
import { Player } from './player';

@Component({
  selector: 'app-song-list',
  imports: [Cover],
  styleUrl: './song-list.css',
  templateUrl: './song-list.html',
})
export class SongList {
  protected readonly player = inject(Player);
  readonly songs = input.required<Song[]>();

  protected formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
}
