package com.qiyu.isle;

import android.annotation.SuppressLint;
import android.annotation.TargetApi;
import android.app.Activity;
import android.app.role.RoleManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.LruCache;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** A launcher whose only document is the trusted, offline page shipped in this APK. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST + "/";
    private static final String INDEX = ORIGIN + "index.html";
    private static final int SKY = Color.rgb(145, 223, 255);
    private static final int BASE = Color.rgb(246, 249, 252);
    private static final int SDK = Build.VERSION.SDK_INT;
    private final ExecutorService scanner = Executors.newSingleThreadExecutor();
    private final LruCache<String, byte[]> iconCache = new LruCache<String, byte[]>(6 * 1024 * 1024) {
        @Override protected int sizeOf(String key, byte[] value) { return value.length; }
    };
    private WebView page;
    private FrameLayout root;
    private View status;
    private volatile boolean foreground;
    private volatile Snapshot current = new Snapshot(Collections.emptyMap(), "[]");
    private int iconVersion;

    private static final class Snapshot {
        final Map<String, ResolveInfo> entries;
        final String json;
        Snapshot(Map<String, ResolveInfo> entries, String json) {
            this.entries = entries;
            this.json = json;
        }
    }

    private final BroadcastReceiver packages = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) {
            // During updates do not publish an intermediate state with the app missing.
            if (Intent.ACTION_PACKAGE_REMOVED.equals(intent.getAction())
                    && intent.getBooleanExtra(Intent.EXTRA_REPLACING, false)) return;
            iconVersion++;
            page.removeCallbacks(rescan);
            page.postDelayed(rescan, 250);
        }
    };
    private final Runnable rescan = () -> {
        int version = iconVersion;
        scanner.execute(() -> scan(version));
    };

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        page = new WebView(this);
        page.setBackgroundColor(BASE);
        page.setOverScrollMode(View.OVER_SCROLL_NEVER);
        page.setVerticalScrollBarEnabled(false);
        page.setHorizontalScrollBarEnabled(false);
        page.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setBlockNetworkLoads(true);
        page.setWebViewClient(new LocalFiles());
        page.addJavascriptInterface(new Bridge(), "IsleNative");
        attachPage();

        IntentFilter filter = new IntentFilter();
        filter.addAction(Intent.ACTION_PACKAGE_ADDED);
        filter.addAction(Intent.ACTION_PACKAGE_REMOVED);
        filter.addAction(Intent.ACTION_PACKAGE_CHANGED);
        filter.addAction(Intent.ACTION_PACKAGE_REPLACED);
        filter.addDataScheme("package");
        if (SDK >= 33) {
            registerReceiver(packages, filter, Context.RECEIVER_NOT_EXPORTED);
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        } else {
            registerReceiver(packages, filter);
        }
        // Never accept a URL or script supplied by an exported intent.
        page.loadUrl(INDEX);
    }

    @SuppressWarnings("deprecation")
    private void attachPage() {
        Window window = getWindow();
        if (SDK < 30) {
            setContentView(page);
            tintBars(false, true);
            return;
        }
        window.setDecorFitsSystemWindows(false);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        window.setNavigationBarContrastEnforced(false);
        root = new FrameLayout(this);
        status = new View(this);
        root.addView(status, new FrameLayout.LayoutParams(-1, 0));
        root.addView(page, new FrameLayout.LayoutParams(-1, -1));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) page.getLayoutParams();
            if (lp.leftMargin != safe.left || lp.rightMargin != safe.right
                    || lp.topMargin != safe.top || lp.bottomMargin != safe.bottom) {
                lp.setMargins(safe.left, safe.top, safe.right, safe.bottom);
                page.setLayoutParams(lp);
                status.setLayoutParams(new FrameLayout.LayoutParams(-1, safe.top));
            }
            return WindowInsets.CONSUMED;
        });
        setContentView(root);
        tintBars(false, true);
    }

    @SuppressWarnings("deprecation")
    private void tintBars(boolean night, boolean hero) {
        if (isDestroyed()) return;
        Window window = getWindow();
        int bottom = night ? Color.rgb(13, 25, 48) : BASE;
        int sky = night ? Color.rgb(8, 22, 64) : SKY;
        int top = hero ? sky : bottom;
        page.setBackgroundColor(bottom);
        if (SDK < 30) {
            window.setStatusBarColor(top);
            window.setNavigationBarColor(bottom);
            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            window.getDecorView().setSystemUiVisibility(night ? 0 : flags);
            return;
        }
        root.setBackgroundColor(bottom);
        status.setBackgroundColor(top);
        WindowInsetsController controller = window.getInsetsController();
        int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        if (controller != null) controller.setSystemBarsAppearance(night ? 0 : light, light);
    }

    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        page.onResume();
        page.removeCallbacks(rescan);
        rescan.run();
    }

    @Override protected void onPause() {
        foreground = false;
        page.onPause();
        super.onPause();
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.hasCategory(Intent.CATEGORY_HOME)) {
            page.evaluateJavascript("window.isleHome && window.isleHome()", null);
        }
    }

    @Override public void onBackPressed() { handleBack(); }

    private void handleBack() {
        page.evaluateJavascript("!!(window.isleBack && window.isleBack())", accepted -> {
            if (foreground && !"true".equals(accepted) && !defaultHome()) moveTaskToBack(true);
        });
    }

    @Override protected void onDestroy() {
        unregisterReceiver(packages);
        page.removeCallbacks(rescan);
        scanner.shutdownNow();
        page.removeJavascriptInterface("IsleNative");
        if (page.getParent() instanceof android.view.ViewGroup) {
            ((android.view.ViewGroup) page.getParent()).removeView(page);
        }
        page.destroy();
        super.onDestroy();
    }

    // A scan runs on one worker thread. Only a finished snapshot is exposed to WebView threads.
    private final Map<String, String> keywords = new HashMap<>();

    private void scan(int version) {
        PackageManager pm = getPackageManager();
        Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        List<ResolveInfo> candidates;
        try {
            candidates = pm.queryIntentActivities(launcher, 0);
        } catch (RuntimeException unavailable) {
            return; // Keep the previous snapshot if the package manager is busy.
        }
        Map<String, ResolveInfo> entries = new HashMap<>();
        JSONArray output = new JSONArray();
        for (ResolveInfo item : candidates) {
            if (Thread.currentThread().isInterrupted()) return;
            ActivityInfo activity = item.activityInfo;
            if (activity == null || !activity.exported || !activity.enabled
                    || getPackageName().equals(activity.packageName)) continue;
            if (activity.permission != null
                    && checkSelfPermission(activity.permission) != PackageManager.PERMISSION_GRANTED) continue;
            String id = new ComponentName(activity.packageName, activity.name).flattenToString();
            if (entries.containsKey(id)) continue;
            try {
                CharSequence title = item.loadLabel(pm);
                String label = title == null ? activity.packageName : title.toString().trim();
                if (label.isEmpty()) label = activity.packageName;
                if (label.length() > 120) label = label.substring(0, 120);
                String search = SDK >= 29 ? keywords.computeIfAbsent(label, Pinyin::of) : "";
                output.put(new JSONObject()
                        .put("id", id).put("name", label).put("pkg", activity.packageName)
                        .put("category", activity.applicationInfo.category)
                        .put("icon", ORIGIN + "icon/" + Uri.encode(id) + "?v=" + version)
                        .put("keywords", search));
                entries.put(id, item);
            } catch (JSONException | RuntimeException ignored) {
                // A single broken package must not hide the other apps.
            }
        }
        Snapshot next = new Snapshot(entries, output.toString());
        runOnUiThread(() -> {
            if (isDestroyed() || version != iconVersion || current.json.equals(next.json)) return;
            current = next;
            page.evaluateJavascript("window.onIsleAppsChanged && window.onIsleAppsChanged()", null);
        });
    }

    @TargetApi(29)
    private static final class Pinyin {
        private static android.icu.text.Transliterator make() {
            try {
                return android.icu.text.Transliterator.getInstance("Han-Latin; Latin-ASCII");
            } catch (RuntimeException unsupported) {
                return null;
            }
        }
        private static final android.icu.text.Transliterator HAN = make();

        static String of(String label) {
            if (HAN == null) return "";
            try {
                StringBuilder full = new StringBuilder();
                StringBuilder initials = new StringBuilder();
                String latin = HAN.transliterate(label).toLowerCase(Locale.ROOT);
                for (String part : latin.split("[^a-z0-9]+")) {
                    if (part.isEmpty()) continue;
                    full.append(part);
                    initials.append(part.charAt(0));
                }
                return full + " " + initials;
            } catch (RuntimeException unsupported) {
                return "";
            }
        }
    }

    private boolean defaultHome() {
        if (SDK >= 29) {
            try {
                RoleManager roles = getSystemService(RoleManager.class);
                if (roles != null && roles.isRoleAvailable(RoleManager.ROLE_HOME)) {
                    return roles.isRoleHeld(RoleManager.ROLE_HOME);
                }
            } catch (RuntimeException unsupported) {
                // Some Android variants expose the service but lack a role provider.
            }
        }
        Intent home = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
        ResolveInfo result = getPackageManager().resolveActivity(home, PackageManager.MATCH_DEFAULT_ONLY);
        return result != null && result.activityInfo != null
                && getPackageName().equals(result.activityInfo.packageName);
    }

    private boolean open(Intent intent) {
        if (!foreground) return false;
        try {
            getApplicationContext().startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return true;
        } catch (RuntimeException cannotStart) {
            return false;
        }
    }

    private final class Bridge {
        @JavascriptInterface public String list() { return current.json; }

        @JavascriptInterface public void bars(boolean night, boolean hero) {
            runOnUiThread(() -> tintBars(night, hero));
        }

        @JavascriptInterface public boolean launch(String id) {
            ResolveInfo entry = current.entries.get(id);
            if (entry == null) return false;
            ActivityInfo a = entry.activityInfo;
            return open(Intent.makeMainActivity(new ComponentName(a.packageName, a.name))
                    .addFlags(Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED));
        }

        @JavascriptInterface public boolean info(String id) {
            ResolveInfo entry = current.entries.get(id);
            if (entry == null) return false;
            return open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.fromParts("package", entry.activityInfo.packageName, null)));
        }

        @JavascriptInterface public boolean chooseHome() {
            return open(new Intent(Settings.ACTION_HOME_SETTINGS))
                    || open(new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS));
        }

        @JavascriptInterface public boolean isHome() { return defaultHome(); }

        @JavascriptInterface public int battery() {
            BatteryManager manager = getSystemService(BatteryManager.class);
            if (manager == null) return -1;
            int value = manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
            return value >= 0 && value <= 100 ? value : -1;
        }
    }

    // Serve only packaged resources and icons from the current catalog. No remote fallback.
    private final class LocalFiles extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!"GET".equals(request.getMethod()) || !"https".equals(uri.getScheme())
                    || !HOST.equals(uri.getAuthority())) return missing();
            String path = uri.getPath();
            if (path == null || (request.isForMainFrame() && !INDEX.equals(uri.toString()))) return missing();
            try {
                if (path.startsWith("/icon/")) {
                    // getPath() decodes the slash separating a component's package and class.
                    String id = path.substring("/icon/".length());
                    ResolveInfo item = current.entries.get(id);
                    if (item == null) return missing();
                    String key = uri.toString();
                    byte[] data = iconCache.get(key);
                    if (data == null) {
                        data = renderIcon(item);
                        iconCache.put(key, data);
                    }
                    return response("image/png", new ByteArrayInputStream(data));
                }
                if (!path.matches("/[a-zA-Z0-9_./-]+") || path.contains("..")) return missing();
                String type = mime(path);
                if (type == null) return missing();
                return response(type, getAssets().open(path.substring(1)));
            } catch (IOException | RuntimeException unavailable) {
                return missing();
            }
        }
    }

    private static String mime(String path) {
        if (path.equals("/index.html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
        if (path.endsWith(".woff2")) return "font/woff2";
        return null;
    }

    private static WebResourceResponse response(String type, InputStream body) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Content-Security-Policy", "default-src 'none'; script-src 'self'; "
                + "style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; "
                + "frame-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
        headers.put("X-Content-Type-Options", "nosniff");
        headers.put("Cache-Control", "no-store");
        String encoding = type.startsWith("text/") ? "UTF-8" : null;
        return new WebResourceResponse(type, encoding, 200, "OK", headers, body);
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private byte[] renderIcon(ResolveInfo entry) {
        Drawable icon = entry.loadIcon(getPackageManager());
        if (icon == null) icon = getPackageManager().getDefaultActivityIcon();
        int side = 152;
        Bitmap image = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888);
        try {
            int width = Math.max(1, icon.getIntrinsicWidth());
            int height = Math.max(1, icon.getIntrinsicHeight());
            float scale = (float) side / Math.max(width, height);
            int dx = (side - Math.round(width * scale)) / 2;
            int dy = (side - Math.round(height * scale)) / 2;
            icon.setBounds(dx, dy, side - dx, side - dy);
            icon.draw(new Canvas(image));
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            image.compress(Bitmap.CompressFormat.PNG, 100, bytes);
            return bytes.toByteArray();
        } finally {
            image.recycle();
        }
    }
}
