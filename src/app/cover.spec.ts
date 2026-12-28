import { TestBed } from '@angular/core/testing';
import { Cover } from './cover';
import { MusicLibrary } from './music-library';

describe('Cover', () => {
  const getCover = vi.fn<(id: number) => Promise<string | undefined>>();

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: MusicLibrary, useValue: { getCover } }],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(Cover);
    fixture.componentRef.setInput('songId', 7);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  it('shows the cover stored in the song', async () => {
    getCover.mockResolvedValue('covers/7.jpg');
    const { page } = await render();

    expect(getCover).toHaveBeenCalledWith(7);
    expect(page.querySelector('img')!.getAttribute('src')).toBe('covers/7.jpg');
    expect(page.querySelector('svg')).toBeNull();
  });

  it('draws the wave when the song has no cover', async () => {
    getCover.mockResolvedValue(undefined);
    const { page } = await render();

    expect(page.querySelector('img')).toBeNull();
    expect(page.querySelector('svg')).not.toBeNull();
  });

  it('draws the wave when the cover cannot be read', async () => {
    getCover.mockRejectedValue(new Error('failed'));
    const { page } = await render();

    expect(page.querySelector('svg')).not.toBeNull();
  });

  it('draws the wave when the image does not load', async () => {
    getCover.mockResolvedValue('covers/7.jpg');
    const { fixture, page } = await render();

    page.querySelector('img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(page.querySelector('img')).toBeNull();
    expect(page.querySelector('svg')).not.toBeNull();
  });
});
