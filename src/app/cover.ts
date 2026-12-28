import { Component, computed, inject, input, linkedSignal, resource } from '@angular/core';
import { MusicLibrary } from './music-library';

const colors = [
  ['#4a148c', '#d9b3ff'],
  ['#12082b', '#59d0ff'],
  ['#5a189a', '#ff8ad5'],
  ['#2b0a5e', '#ffe08a'],
  ['#351068', '#b06bff'],
  ['#1a0b3b', '#ffb199'],
];

@Component({
  selector: 'app-cover',
  template: `
    @if (image.hasValue() && !broken()) {
      <img [src]="image.value()" alt="" (error)="broken.set(true)" />
    } @else {
      <svg viewBox="0 0 512 512" aria-hidden="true">
        <rect width="512" height="512" [attr.fill]="palette()[0]" />
        <path
          d="M146 112V306C146 398 226 398 252 326S330 254 356 326S404 380 420 352"
          fill="none"
          stroke-width="60"
          stroke-linecap="round"
          [attr.stroke]="palette()[1]"
        />
      </svg>
    }
  `,
  styles: `
    :host,
    img,
    svg {
      display: block;
    }

    img,
    svg {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
})
export class Cover {
  private readonly library = inject(MusicLibrary);
  readonly songId = input.required<number>();

  protected readonly palette = computed(() => colors[this.songId() % colors.length]);
  protected readonly image = resource({
    params: () => this.songId(),
    loader: ({ params }) => this.library.getCover(params),
  });
  protected readonly broken = linkedSignal({ source: this.songId, computation: () => false });
}
