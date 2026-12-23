package com.labussiere.labuwave;

import android.content.ComponentName;
import androidx.core.content.ContextCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.Player;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "Player")
public class PlayerPlugin extends Plugin {

    private interface PlayerAction {
        void run(MediaController player) throws Exception;
    }

    private ListenableFuture<MediaController> connection;

    @Override
    public void load() {
        SessionToken token = new SessionToken(getContext(), new ComponentName(getContext(), PlaybackService.class));
        connection = new MediaController.Builder(getContext(), token)
            .setApplicationLooper(getContext().getMainLooper())
            .buildAsync();
        whenConnected(null, player ->
            player.addListener(
                new Player.Listener() {
                    @Override
                    public void onEvents(Player changed, Player.Events events) {
                        notifyListeners("stateChange", describe(changed));
                    }
                }
            )
        );
    }

    @Override
    protected void handleOnDestroy() {
        MediaController.releaseFuture(connection);
    }

    @PluginMethod
    public void play(PluginCall call) {
        whenConnected(call, player -> {
            player.setMediaItems(readSongs(call.getArray("songs")), call.getInt("index", 0), 0);
            player.prepare();
            player.play();
            call.resolve();
        });
    }

    @PluginMethod
    public void toggle(PluginCall call) {
        whenConnected(call, player -> {
            if (isPlaying(player)) {
                player.pause();
            } else {
                if (player.getPlaybackState() == Player.STATE_ENDED) {
                    player.seekToDefaultPosition();
                }
                prepareIfStopped(player);
                player.play();
            }
            call.resolve();
        });
    }

    @PluginMethod
    public void next(PluginCall call) {
        whenConnected(call, player -> {
            player.seekToNext();
            prepareIfStopped(player);
            call.resolve();
        });
    }

    @PluginMethod
    public void previous(PluginCall call) {
        whenConnected(call, player -> {
            player.seekToPrevious();
            prepareIfStopped(player);
            call.resolve();
        });
    }

    @PluginMethod
    public void getState(PluginCall call) {
        whenConnected(call, player -> call.resolve(describe(player)));
    }

    private void whenConnected(PluginCall call, PlayerAction action) {
        connection.addListener(
            () -> {
                try {
                    action.run(connection.get());
                } catch (Exception e) {
                    if (call != null) {
                        call.reject("Player is unavailable", e);
                    }
                }
            },
            ContextCompat.getMainExecutor(getContext())
        );
    }

    private void prepareIfStopped(Player player) {
        if (player.getPlaybackState() == Player.STATE_IDLE) {
            player.prepare();
        }
    }

    private boolean isPlaying(Player player) {
        int state = player.getPlaybackState();
        return (
            player.getPlayWhenReady() &&
            player.getPlaybackSuppressionReason() == Player.PLAYBACK_SUPPRESSION_REASON_NONE &&
            state != Player.STATE_IDLE &&
            state != Player.STATE_ENDED
        );
    }

    private JSObject describe(Player player) {
        JSObject state = new JSObject();
        MediaItem item = player.getCurrentMediaItem();
        if (item != null) {
            JSObject song = new JSObject();
            song.put("id", Long.parseLong(item.mediaId));
            song.put("title", String.valueOf(item.mediaMetadata.title));
            song.put("artist", String.valueOf(item.mediaMetadata.artist));
            state.put("song", song);
        }
        state.put("playing", isPlaying(player));
        state.put("hasNext", player.hasNextMediaItem());
        state.put("failed", player.getPlayerError() != null);
        return state;
    }

    private List<MediaItem> readSongs(JSArray songs) throws JSONException {
        List<MediaItem> items = new ArrayList<>();
        for (int i = 0; i < songs.length(); i++) {
            JSONObject song = songs.getJSONObject(i);
            MediaMetadata metadata = new MediaMetadata.Builder()
                .setTitle(song.getString("title"))
                .setArtist(song.getString("artist"))
                .setAlbumTitle(song.getString("album"))
                .build();
            items.add(new MediaItem.Builder().setMediaId(song.getString("id")).setMediaMetadata(metadata).build());
        }
        return items;
    }
}
