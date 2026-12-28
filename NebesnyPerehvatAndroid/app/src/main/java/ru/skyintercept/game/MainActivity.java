package ru.skyintercept.game;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.View;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String ASSET_PREFIX = "/assets/";
    private WebView webView;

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
        super.onDestroy();
    }
}
