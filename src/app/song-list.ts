import { Component, inject, input, output } from '@angular/core';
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
  readonly openShelf = output();

  protected async open(index: number): Promise<void> {
    const { song, failed } = this.player.state();
    if (failed || song?.id !== this.songs()[index].id) {
      await this.player.play(this.songs(), index);
    }
    this.openShelf.emit();
  }

  protected formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
}
