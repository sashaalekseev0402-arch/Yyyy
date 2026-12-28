package ru.skyintercept.game;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.View;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String ASSET_PREFIX = "/assets/";
    private static final String RESOURCE_BASE_URL =
        "https://raw.githubusercontent.com/sashaalekseev0402-arch/Yyyy/77a9e19c52f75e8dbc127c05d72ded0cd687e92a/" +
        "NebesnyPerehvatAndroid/resource-pack/";
    private static final String[] MAP_IDS = {
        "alpine", "arctic", "desert", "ocean", "forest", "canyon",
        "coast", "volcanic", "steppe", "night", "glacier", "islands"
    };
    private static final String[] AUDIO_FILES = {
        "cannon_game.wav", "cannon_heavy_burst.wav", "cannon_short_burst.wav",
        "engine_afterburner_a.wav", "engine_afterburner_b.wav",
        "engine_early_a.wav", "engine_early_b.wav", "engine_loop.wav",
        "engine_prop_a.wav", "engine_prop_b.wav", "engine_turbofan_a.wav",
        "engine_turbofan_b.wav", "engine_twin_a.wav", "engine_twin_b.wav",
        "explosion_aircraft_a.wav", "explosion_aircraft_b.wav",
        "explosion_aircraft_c.wav", "explosion_aircraft_d.wav",
        "missile_game.wav", "missile_launch_b.wav", "missile_launch_c.wav",
        "ui_click.wav", "wind_loop.wav"
    };
    private static final long RESOURCE_PACKAGE_BYTES = 95_478_607L;

    private WebView webView;
    private final ExecutorService resourceExecutor = Executors.newSingleThreadExecutor();
    private volatile boolean resourceDownloadInProgress;

    private File resourceDirectory(String relativePath) {
        return new File(new File(getFilesDir(), "resource-pack"), relativePath);
    }

    private List<String> resourcePaths() {
        List<String> paths = new ArrayList<>();
        for (String mapId : MAP_IDS) {
            paths.add("resources/maps/" + mapId + "_terrain.jpg");
            paths.add("resources/maps/" + mapId + "_sky.jpg");
        }
        for (String audioFile : AUDIO_FILES) paths.add("resources/audio/" + audioFile);
        return paths;
    }

    private boolean resourcesInstalled() {
        for (String path : resourcePaths()) {
            File file = resourceDirectory(path);
            if (!file.isFile() || file.length() == 0) return false;
        }
        return true;
    }

    private WebResourceResponse downloadedResource(String assetPath) throws IOException {
        if (!assetPath.startsWith("resources/maps/") && !assetPath.startsWith("resources/audio/")) {
            return null;
        }
        File file = resourceDirectory(assetPath);
        if (!file.isFile()) return null;
        return new WebResourceResponse(mimeTypeFor(assetPath), null, new FileInputStream(file));
    }

    private void runJavascript(String script) {
        runOnUiThread(() -> {
            if (webView != null) webView.evaluateJavascript(script, null);
        });
    }

    private void reportProgress(long downloadedBytes) {
        runJavascript("window.onResourceDownloadProgress(" + downloadedBytes + "," +
            RESOURCE_PACKAGE_BYTES + ")");
    }

    private void downloadResource(String relativePath, long[] downloadedBytes) throws IOException {
        File target = resourceDirectory(relativePath);
        if (target.isFile() && target.length() > 0) {
            downloadedBytes[0] += target.length();
            reportProgress(downloadedBytes[0]);
            return;
        }

        File parent = target.getParentFile();
        if (parent == null || (!parent.isDirectory() && !parent.mkdirs())) {
            throw new IOException("Cannot create resource directory");
        }

        File temporary = new File(target.getPath() + ".part");
        HttpURLConnection connection = null;
        try {
            URL url = new URL(RESOURCE_BASE_URL + relativePath);
            connection = (HttpURLConnection) url.openConnection();
            connection.setConnectTimeout(20_000);
            connection.setReadTimeout(45_000);
            connection.setInstanceFollowRedirects(true);
            connection.setRequestProperty("User-Agent", "NebesnyPerehvatAndroid/1.1");
            int responseCode = connection.getResponseCode();
            if (responseCode != HttpURLConnection.HTTP_OK) {
                throw new IOException("Resource server returned HTTP " + responseCode);
            }
            int expectedLength = connection.getContentLength();
            try (InputStream input = connection.getInputStream();
                 FileOutputStream output = new FileOutputStream(temporary)) {
                byte[] buffer = new byte[32 * 1024];
                int count;
                long fileBytes = 0;
                long lastReported = 0;
                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                    fileBytes += count;
                    downloadedBytes[0] += count;
                    if (downloadedBytes[0] - lastReported >= 512 * 1024) {
                        reportProgress(downloadedBytes[0]);
                        lastReported = downloadedBytes[0];
                    }
                }
                output.getFD().sync();
                if (fileBytes == 0 || (expectedLength >= 0 && fileBytes != expectedLength)) {
                    throw new IOException("Incomplete resource download: " + relativePath);
                }
            }
            if (!temporary.renameTo(target)) throw new IOException("Cannot save resource: " + relativePath);
        } catch (IOException error) {
            if (temporary.exists() && !temporary.delete()) {
                Log.w("SkyIntercept", "Could not remove partial resource " + temporary);
            }
            throw error;
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private final class ResourceBridge {
        @JavascriptInterface
        public boolean isInstalled() {
            return resourcesInstalled();
        }

        @JavascriptInterface
        public void downloadResources() {
            synchronized (MainActivity.this) {
                if (resourceDownloadInProgress || resourcesInstalled()) return;
                resourceDownloadInProgress = true;
            }
            resourceExecutor.execute(() -> {
                long[] downloadedBytes = {0};
                try {
                    for (String path : resourcePaths()) downloadResource(path, downloadedBytes);
                    reportProgress(RESOURCE_PACKAGE_BYTES);
                    runJavascript("window.onResourceDownloadComplete()");
                } catch (IOException error) {
                    Log.e("SkyIntercept", "Resource pack download failed", error);
                    runJavascript("window.onResourceDownloadFailed()");
                } finally {
                    resourceDownloadInProgress = false;
                }
            });
        }
    }

    private static String mimeTypeFor(String path) {
        String lowerPath = path.toLowerCase(java.util.Locale.ROOT);
        if (lowerPath.endsWith(".html")) return "text/html";
        if (lowerPath.endsWith(".css")) return "text/css";
        if (lowerPath.endsWith(".js")) return "application/javascript";
        if (lowerPath.endsWith(".json")) return "application/json";
        if (lowerPath.endsWith(".jpg") || lowerPath.endsWith(".jpeg")) return "image/jpeg";
        if (lowerPath.endsWith(".png")) return "image/png";
        if (lowerPath.endsWith(".svg")) return "image/svg+xml";
        if (lowerPath.endsWith(".wav")) return "audio/wav";
        return "application/octet-stream";
    }

    private WebResourceResponse notFound(String assetPath, IOException error) {
        Log.e("SkyIntercept", "Unable to load local game asset: " + assetPath, error);
        return new WebResourceResponse(
            "text/plain",
            "UTF-8",
            404,
            "Not Found",
            Collections.emptyMap(),
            new ByteArrayInputStream(new byte[0])
        );
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        );
        webView = new WebView(this);
        webView.setBackgroundColor(0xFF0B1017);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!APP_HOST.equals(uri.getHost())) return null;

                String path = uri.getPath();
                if (path == null || !path.startsWith(ASSET_PREFIX)) {
                    return notFound(String.valueOf(path), new IOException("Invalid local asset path"));
                }

                String assetPath = path.substring(ASSET_PREFIX.length());
                if (assetPath.isEmpty() || assetPath.contains("..")) {
                    return notFound(assetPath, new IOException("Invalid local asset path"));
                }

                try {
                    WebResourceResponse downloaded = downloadedResource(assetPath);
                    if (downloaded != null) return downloaded;
                    String mimeType = mimeTypeFor(assetPath);
                    String encoding = mimeType.startsWith("text/") ||
                        mimeType.contains("javascript") ||
                        mimeType.equals("application/json") ? "UTF-8" : null;
                    return new WebResourceResponse(mimeType, encoding, getAssets().open(assetPath));
                } catch (IOException error) {
                    return notFound(assetPath, error);
                }
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new ResourceBridge(), "ResourceBridge");
        setContentView(webView);
        webView.loadUrl("https://" + APP_HOST + "/assets/index.html");
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) webView.destroy();
        resourceExecutor.shutdownNow();
        super.onDestroy();
    }
}
