import { Injectable } from '@angular/core';
import { registerPlugin, type PermissionState } from '@capacitor/core';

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
}
