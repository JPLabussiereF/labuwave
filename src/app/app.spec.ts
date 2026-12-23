import { TestBed } from '@angular/core/testing';
import type { PermissionState } from '@capacitor/core';
import { App } from './app';
import { MusicLibrary, type Song } from './music-library';

const songs: Song[] = [
  { id: 1, title: 'Zebra', artist: 'Banda', album: 'Disco', duration: 185_000 },
  { id: 2, title: 'Água', artist: '', album: '', duration: 59_999 },
];

describe('App', () => {
  const library = {
    checkAccess: vi.fn<() => Promise<PermissionState>>(),
    requestAccess: vi.fn<() => Promise<PermissionState>>(),
    getSongs: vi.fn<() => Promise<Song[]>>(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    library.getSongs.mockResolvedValue([...songs]);
    TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: MusicLibrary, useValue: library }],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  it('lists songs sorted by title when access is granted', async () => {
    library.checkAccess.mockResolvedValue('granted');
    const { page } = await render();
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

    expect(page.querySelectorAll('li')).toHaveLength(2);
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

    expect(page.querySelectorAll('li')).toHaveLength(2);
  });
});
