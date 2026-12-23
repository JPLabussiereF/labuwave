package com.labussiere.labuwave;

import android.Manifest;
import android.database.Cursor;
import android.os.Build;
import android.provider.MediaStore;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "MusicLibrary",
    permissions = {
        @Permission(alias = MusicLibraryPlugin.AUDIO, strings = { Manifest.permission.READ_MEDIA_AUDIO }),
        @Permission(alias = MusicLibraryPlugin.STORAGE, strings = { Manifest.permission.READ_EXTERNAL_STORAGE })
    }
)
public class MusicLibraryPlugin extends Plugin {

    static final String AUDIO = "audio";
    static final String STORAGE = "storage";

    @PluginMethod
    public void checkAccess(PluginCall call) {
        resolveAccess(call);
    }

    @PluginMethod
    public void requestAccess(PluginCall call) {
        if (hasAccess()) {
            resolveAccess(call);
        } else {
            requestPermissionForAlias(accessAlias(), call, "onAccessResult");
        }
    }

    @PermissionCallback
    private void onAccessResult(PluginCall call) {
        resolveAccess(call);
    }

    @PluginMethod
    public void getSongs(PluginCall call) {
        if (!hasAccess()) {
            call.reject("Audio permission not granted");
            return;
        }

        try {
            JSObject result = new JSObject();
            result.put("songs", querySongs());
            call.resolve(result);
        } catch (RuntimeException e) {
            call.reject("Could not read songs", e);
        }
    }

    private JSArray querySongs() {
        String[] columns = {
            MediaStore.Audio.Media._ID,
            MediaStore.Audio.Media.TITLE,
            MediaStore.Audio.Media.ARTIST,
            MediaStore.Audio.Media.ALBUM,
            MediaStore.Audio.Media.DURATION
        };
        String onlyMusic =
            MediaStore.Audio.Media.IS_MUSIC + " != 0 AND " +
            MediaStore.Audio.Media.TITLE + " NOT LIKE 'AUD-%-WA%'";
        JSArray songs = new JSArray();

        try (
            Cursor cursor = getContext()
                .getContentResolver()
                .query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, columns, onlyMusic, null, null)
        ) {
            if (cursor == null) {
                throw new IllegalStateException("MediaStore is unavailable");
            }

            while (cursor.moveToNext()) {
                JSObject song = new JSObject();
                song.put("id", cursor.getLong(0));
                song.put("title", textOrEmpty(cursor.getString(1)));
                song.put("artist", textOrEmpty(cursor.getString(2)));
                song.put("album", textOrEmpty(cursor.getString(3)));
                song.put("duration", cursor.getLong(4));
                songs.put(song);
            }
        }

        return songs;
    }

    private String textOrEmpty(String text) {
        return text == null || MediaStore.UNKNOWN_STRING.equals(text) ? "" : text;
    }

    private String accessAlias() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ? AUDIO : STORAGE;
    }

    private boolean hasAccess() {
        return getPermissionState(accessAlias()) == PermissionState.GRANTED;
    }

    private void resolveAccess(PluginCall call) {
        JSObject result = new JSObject();
        result.put("state", getPermissionState(accessAlias()).toString());
        call.resolve(result);
    }
}
