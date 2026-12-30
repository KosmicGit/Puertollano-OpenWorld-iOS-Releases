package com.puertollano.openworld;

import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

/** The window of the game: whole screen up to the notch, the screen stays on, and the sound stops when a call or another app needs it. */
public class MainActivity extends BridgeActivity {

    /** When the page was last lost, so that a page that cannot stay open does not open for ever. */
    private static long lost = -120000;
    private AudioManager audio;
    private AudioFocusRequest request;
    private final AudioManager.OnAudioFocusChangeListener focus = change ->
        tell("audio-focus", change == AudioManager.AUDIOFOCUS_GAIN);

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        fullScreen();
        // Android takes the page away when it runs out of memory and, unless told otherwise, closes the whole app. The game saves by itself: open it again.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                long now = SystemClock.elapsedRealtime();
                boolean again = now - lost > 90000;
                Log.e("Puertollano", "The page was lost (" + (Build.VERSION.SDK_INT >= 26 && detail.didCrash() ? "failure" : "memory") + ")" + (again ? ", opening it again" : ""));
                lost = now;
                if (again) recreate();
                return again;
            }
        });
    }

    @Override
    public void onWindowFocusChanged(boolean has) {
        super.onWindowFocusChanged(has);
        if (!has) return;
        fullScreen();
        // The bars leave with an animation; the page measures the screen again once they are gone.
        getWindow().getDecorView().postDelayed(() -> getWindow().getDecorView().requestApplyInsets(), 600);
    }

    @Override
    public void onResume() {
        super.onResume();
        if (audio == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            request = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .setOnAudioFocusChangeListener(focus)
                .build();
            audio.requestAudioFocus(request);
        } else {
            audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
        }
    }

    private boolean gone;

    @Override
    public void onDetachedFromWindow() {
        gone = true;
        super.onDetachedFromWindow();
    }

    /** Android can throw this window away and make another before showing it. The page is then freed here: otherwise two copies of the game stay in memory. */
    @Override
    public void onDestroy() {
        super.onDestroy();
        if (!gone && getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().destroy();
    }

    @Override
    public void onPause() {
        // Capacitor only says so when the window is hidden, and that can come seconds later: the game pauses and saves now.
        tell("app-state", false);
        if (audio != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (request != null) audio.abandonAudioFocusRequest(request);
            } else {
                audio.abandonAudioFocus(focus);
            }
        }
        super.onPause();
    }

    private void fullScreen() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    private void tell(String name, boolean on) {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        getBridge().getWebView().post(() -> getBridge().getWebView().evaluateJavascript("dispatchEvent(new CustomEvent('" + name + "',{detail:" + on + "}))", null));
    }
}
