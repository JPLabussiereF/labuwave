import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  type ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Cover } from './cover';
import type { Song } from './music-library';
import { Player } from './player';

@Component({
  selector: 'app-shelf',
  imports: [Cover],
  styleUrl: './shelf.css',
  templateUrl: './shelf.html',
})
export class Shelf {
  protected readonly player = inject(Player);
  readonly songs = input.required<Song[]>();

  private readonly covers = viewChild.required<ElementRef<HTMLElement>>('covers');
  protected readonly index = signal(0);
  protected readonly song = computed(() => this.songs()[this.index()]);
  protected readonly playingIndex = computed(() => {
    const id = this.player.state().song?.id;
    return this.songs().findIndex((song) => song.id === id);
  });
  protected readonly isCurrent = computed(() => this.index() === this.playingIndex());

  constructor() {
    afterNextRender(() => {
      const covers = this.covers().nativeElement;
      covers.addEventListener('scroll', () => this.followScroll(covers), { passive: true });
    });
    afterRenderEffect(() => {
      const index = this.playingIndex();
      if (index >= 0) {
        this.scrollTo(index);
      }
    });
  }

  protected playOrToggle(index: number): void {
    if (index === this.playingIndex()) {
      void this.player.toggle();
    } else {
      void this.player.play(this.songs(), index);
    }
  }

  protected isNear(index: number): boolean {
    return Math.abs(index - this.index()) <= 2;
  }

  private followScroll(covers: HTMLElement): void {
    const step = this.stepBetween(covers);
    if (step > 0) {
      this.index.set(Math.round(covers.scrollLeft / step));
    }
  }

  private scrollTo(index: number): void {
    const covers = this.covers().nativeElement;
    const step = this.stepBetween(covers);
    const distance = Math.abs(covers.scrollLeft - index * step);
    covers.scrollTo({ left: index * step, behavior: distance > step * 1.5 ? 'instant' : 'auto' });
  }

  private stepBetween(covers: HTMLElement): number {
    const [first, second] = covers.querySelectorAll<HTMLElement>('.item');
    return second ? second.offsetLeft - first.offsetLeft : 0;
  }
}
