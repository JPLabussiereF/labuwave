import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MusicLibrary, type Song } from './music-library';
import { Player, type PlayerState } from './player';
import { Shelf } from './shelf';

const songs: Song[] = [1, 2, 3, 4, 5].map((id) => ({
  id,
  title: `Música ${id}`,
  artist: 'Banda',
  album: '',
  duration: 60_000,
}));

describe('Shelf', () => {
  const player = {
    state: signal<PlayerState>({ playing: false, hasNext: false, failed: false }),
    play: vi.fn(),
    toggle: vi.fn(),
    next: vi.fn(),
    previous: vi.fn(),
  };
  const scrollTo = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    player.state.set({ playing: false, hasNext: false, failed: false });
    // jsdom has no layout or scrolling, so each cover is placed 100px after the previous one.
    HTMLElement.prototype.scrollTo = scrollTo as typeof HTMLElement.prototype.scrollTo;
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return [...(this.parentElement?.children ?? [])].indexOf(this) * 100;
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: MusicLibrary, useValue: { getCover: () => Promise.resolve(undefined) } },
        { provide: Player, useValue: player },
      ],
    });
  });

  afterEach(() => vi.restoreAllMocks());

  async function render() {
    const fixture = TestBed.createComponent(Shelf);
    fixture.componentRef.setInput('songs', songs);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      page,
      main: page.querySelector<HTMLButtonElement>('.main')!,
      swipeTo: async (index: number) => {
        const covers = page.querySelector('.covers')!;
        covers.scrollLeft = index * 100;
        covers.dispatchEvent(new Event('scroll'));
        await fixture.whenStable();
      },
    };
  }

  it('shows the centered song without playing it', async () => {
    const { page, swipeTo } = await render();
    expect(page.querySelector('h2')!.textContent).toBe('Música 1');

    await swipeTo(3);

    expect(page.querySelector('h2')!.textContent).toBe('Música 4');
    expect(player.play).not.toHaveBeenCalled();
  });

  it('loads only the covers near the center', async () => {
    const { page, swipeTo } = await render();
    expect(page.querySelectorAll('app-cover')).toHaveLength(3);

    await swipeTo(2);

    expect(page.querySelectorAll('app-cover')).toHaveLength(5);
  });

  it('plays the centered song from the main button', async () => {
    const { main, swipeTo } = await render();
    await swipeTo(2);
    main.click();

    expect(player.play).toHaveBeenCalledWith(songs, 2);
  });

  it('pauses when the centered song is already playing', async () => {
    player.state.set({ song: songs[0], playing: true, hasNext: true, failed: false });
    const { main } = await render();
    expect(main.getAttribute('aria-label')).toBe('Pausar');
    main.click();

    expect(player.toggle).toHaveBeenCalledOnce();
    expect(player.play).not.toHaveBeenCalled();
  });

  it('plays the tapped cover', async () => {
    const { page } = await render();
    page.querySelectorAll<HTMLButtonElement>('.item')[1].click();

    expect(player.play).toHaveBeenCalledWith(songs, 1);
  });

  it('follows the song when it changes, but not when it pauses', async () => {
    player.state.set({ song: songs[0], playing: true, hasNext: true, failed: false });
    const { fixture } = await render();
    player.state.set({ song: songs[3], playing: true, hasNext: true, failed: false });
    await fixture.whenStable();
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 300, behavior: 'instant' });

    const calls = scrollTo.mock.calls.length;
    player.state.set({ song: songs[3], playing: false, hasNext: true, failed: false });
    await fixture.whenStable();
    expect(scrollTo).toHaveBeenCalledTimes(calls);
  });
});
