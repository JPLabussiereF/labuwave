package com.labussiere.labuwave;

import android.app.PendingIntent;
import android.content.ContentUris;
import android.content.Intent;
import android.provider.MediaStore;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;
import com.google.common.util.concurrent.Futures;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayList;
import java.util.List;

public class PlaybackService extends MediaSessionService {

    private MediaSession session;

    @Override
    public void onCreate() {
        super.onCreate();

        AudioAttributes music = new AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build();
        ExoPlayer player = new ExoPlayer.Builder(this)
            .setAudioAttributes(music, true)
            .setWakeMode(C.WAKE_MODE_LOCAL)
            .build();
        PendingIntent openApp = PendingIntent.getActivity(
            this,
            0,
            new Intent(this, MainActivity.class),
            PendingIntent.FLAG_IMMUTABLE
        );

        session = new MediaSession.Builder(this, player)
            .setSessionActivity(openApp)
            .setCallback(new SongResolver())
            .build();
    }

    @Override
    public MediaSession onGetSession(MediaSession.ControllerInfo controller) {
        return session;
    }

    @Override
    public void onDestroy() {
        session.getPlayer().release();
        session.release();
        super.onDestroy();
    }

    private static class SongResolver implements MediaSession.Callback {

        @Override
        public ListenableFuture<List<MediaItem>> onAddMediaItems(
            MediaSession session,
            MediaSession.ControllerInfo controller,
            List<MediaItem> items
        ) {
            List<MediaItem> playable = new ArrayList<>();
            for (MediaItem item : items) {
                long id = Long.parseLong(item.mediaId);
                playable.add(
                    item
                        .buildUpon()
                        .setUri(ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id))
                        .build()
                );
            }
            return Futures.immediateFuture(playable);
        }
    }
}
