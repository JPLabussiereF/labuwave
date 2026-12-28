import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin, type PermissionState } from '@capacitor/core';

export interface Song {
  id: number;
  title: string;
  artist: string;
  album: string;
  duration: number;
}

interface MusicLibraryPlugin {
  checkAccess(): Promise<{ state: PermissionState }>;
  requestAccess(): Promise<{ state: PermissionState }>;
  getSongs(): Promise<{ songs: Song[] }>;
  getCover(options: { id: number }): Promise<{ path?: string }>;
}

const plugin = registerPlugin<MusicLibraryPlugin>('MusicLibrary');

@Injectable({ providedIn: 'root' })
export class MusicLibrary {
  async checkAccess(): Promise<PermissionState> {
    return (await plugin.checkAccess()).state;
  }

  async requestAccess(): Promise<PermissionState> {
    return (await plugin.requestAccess()).state;
  }

  async getSongs(): Promise<Song[]> {
    return (await plugin.getSongs()).songs;
  }

  async getCover(id: number): Promise<string | undefined> {
    const { path } = await plugin.getCover({ id });
    return path && Capacitor.convertFileSrc(path);
  }
}
