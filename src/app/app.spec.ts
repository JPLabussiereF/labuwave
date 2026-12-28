import { signal } from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import type { PermissionState } from '@capacitor/core';
import { App } from './app';
import { MusicLibrary, type Song } from './music-library';
import { Player, type PlayerState } from './player';

const songs: Song[] = [
  { id: 1, title: 'Zebra', artist: 'Banda', album: 'Disco', duration: 185_000 },
  { id: 2, title: 'Água', artist: '', album: '', duration: 59_999 },
];

describe('App', () => {
  const library = {
    checkAccess: vi.fn<() => Promise<PermissionState>>(),
    requestAccess: vi.fn<() => Promise<PermissionState>>(),
    getSongs: vi.fn<() => Promise<Song[]>>(),
    getCover: vi.fn<() => Promise<string | undefined>>(),
  };
  const player = {
    state: signal<PlayerState>({ playing: false, hasNext: false, failed: false }),
    play: vi.fn(),
    toggle: vi.fn(),
    next: vi.fn(),
    previous: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    // jsdom does not implement scrolling.
    HTMLElement.prototype.scrollTo = vi.fn() as typeof HTMLElement.prototype.scrollTo;
    player.state.set({ playing: false, hasNext: false, failed: false });
    library.getSongs.mockResolvedValue([...songs]);
    TestBed.configureTestingModule({
      // jsdom has no IntersectionObserver, so covers stay as placeholders here.
      deferBlockBehavior: DeferBlockBehavior.Manual,
      imports: [App],
      providers: [
        { provide: MusicLibrary, useValue: library },
        { provide: Player, useValue: player },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  async function renderSongs() {
    const { fixture, page } = await render();
    page.querySelectorAll<HTMLButtonElement>('nav button')[1].click();
    await fixture.whenStable();
    return { fixture, page };
  }

  it('opens on the shelf and switches to the songs list', async () => {
    library.checkAccess.mockResolvedValue('granted');
    const { fixture, page } = await render();
    const list = page.querySelector<HTMLElement>('app-song-list')!;
    expect(page.querySelector('app-shelf')).not.toBeNull();
    expect(list.hidden).toBe(true);

    page.querySelectorAll<HTMLButtonElement>('nav button')[1].click();
    await fixture.whenStable();

    expect(page.querySelector('app-shelf')).toBeNull();
    expect(list.hidden).toBe(false);
  });

  it('lists songs sorted by title when access is granted', async () => {
    library.checkAccess.mockResolvedValue('granted');
    const { page } = await renderSongs();
    const rows = [...page.querySelectorAll('li')].map((row) => row.textContent);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('Água');
    expect(rows[0]).toContain('Artista desconhecido');
    expect(rows[0]).toContain('0:59');
    expect(rows[1]).toContain('Zebra');
    expect(rows[1]).toContain('3:05');
  });

  it('asks for access and lists songs after it is granted', async () => {
    library.checkAccess.mockResolvedValue('prompt');
    library.requestAccess.mockResolvedValue('granted');
    const { fixture, page } = await render();
    expect(library.getSongs).not.toHaveBeenCalled();

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelectorAll('app-shelf .item')).toHaveLength(2);
  });

  it('explains how to unblock access when it is denied', async () => {
    library.checkAccess.mockResolvedValue('denied');
    const { page } = await render();

    expect(page.textContent).toContain('Configurações');
    expect(library.getSongs).not.toHaveBeenCalled();
  });

  it('shows a message when there are no songs', async () => {
    library.checkAccess.mockResolvedValue('granted');
    library.getSongs.mockResolvedValue([]);
    const { page } = await render();

    expect(page.textContent).toContain('Nenhuma música encontrada');
  });

  it('lets the user try again after an error', async () => {
    library.checkAccess.mockResolvedValue('granted');
    library.getSongs.mockRejectedValueOnce(new Error('failed'));
    const { fixture, page } = await render();
    expect(page.querySelector('[role="alert"]')).not.toBeNull();

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelectorAll('app-shelf .item')).toHaveLength(2);
  });

  it('plays the tapped song using the list order', async () => {
    library.checkAccess.mockResolvedValue('granted');
    const { page } = await renderSongs();
    expect(page.querySelector('.player')).toBeNull();

    page.querySelectorAll<HTMLButtonElement>('.song')[1].click();

    const [queue, index] = player.play.mock.calls[0];
    expect(queue.map((song: Song) => song.title)).toEqual(['Água', 'Zebra']);
    expect(index).toBe(1);
  });

  it('opens the shelf after playing a song', async () => {
    library.checkAccess.mockResolvedValue('granted');
    const { fixture, page } = await renderSongs();

    page.querySelectorAll<HTMLButtonElement>('.song')[1].click();
    await fixture.whenStable();

    expect(player.play).toHaveBeenCalledOnce();
    expect(page.querySelector('app-shelf')).not.toBeNull();
  });

  it('opens the shelf without restarting the current song', async () => {
    library.checkAccess.mockResolvedValue('granted');
    player.state.set({ song: songs[0], playing: true, hasNext: false, failed: false });
    const { fixture, page } = await renderSongs();

    page.querySelectorAll<HTMLButtonElement>('.song')[1].click();
    await fixture.whenStable();

    expect(player.play).not.toHaveBeenCalled();
    expect(page.querySelector('app-shelf')).not.toBeNull();
  });

  it('tries again when the current song failed', async () => {
    library.checkAccess.mockResolvedValue('granted');
    player.state.set({ song: songs[0], playing: false, hasNext: false, failed: true });
    const { page } = await renderSongs();

    page.querySelectorAll<HTMLButtonElement>('.song')[1].click();

    expect(player.play).toHaveBeenCalledOnce();
  });

  it('opens the shelf from the bar', async () => {
    library.checkAccess.mockResolvedValue('granted');
    player.state.set({ song: songs[0], playing: true, hasNext: false, failed: false });
    const { fixture, page } = await renderSongs();

    page.querySelector<HTMLButtonElement>('[aria-label="Abrir na Estante"]')!.click();
    await fixture.whenStable();

    expect(page.querySelector('app-shelf')).not.toBeNull();
  });

  it('controls playback from the bar', async () => {
    library.checkAccess.mockResolvedValue('granted');
    player.state.set({ song: songs[0], playing: true, hasNext: true, failed: false });
    const { fixture, page } = await renderSongs();
    const button = (label: string) =>
      page.querySelector<HTMLButtonElement>(`.player [aria-label="${label}"]`)!;

    button('Pausar').click();
    button('Avançar').click();
    button('Voltar').click();
    expect(player.toggle).toHaveBeenCalledOnce();
    expect(player.next).toHaveBeenCalledOnce();
    expect(player.previous).toHaveBeenCalledOnce();

    player.state.set({ song: songs[1], playing: false, hasNext: false, failed: false });
    await fixture.whenStable();
    expect(button('Tocar')).not.toBeNull();
    expect(button('Avançar').disabled).toBe(true);
    expect(page.querySelector('.player')!.textContent).toContain('Água');
  });

  it('tells when the song cannot be played', async () => {
    library.checkAccess.mockResolvedValue('granted');
    player.state.set({ song: songs[0], playing: false, hasNext: true, failed: true });
    const { page } = await renderSongs();

    expect(page.querySelector('.player')!.textContent).toContain('Não foi possível tocar');
  });
});
