package com.workbenchsoft.games;

import android.app.DownloadManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "KineticUpdate")
public class KineticUpdate extends Plugin {
    private DownloadManager downloads() { return getContext().getSystemService(DownloadManager.class); }
    private SharedPreferences prefs() { return getContext().getSharedPreferences("kineticUpdates", Context.MODE_PRIVATE); }
    private long current() { return prefs().getLong("transfer", -1); }
    private boolean wifi() {
        ConnectivityManager cm = getContext().getSystemService(ConnectivityManager.class);
        NetworkCapabilities net = cm.getNetworkCapabilities(cm.getActiveNetwork());
        return net != null && net.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
            && net.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED);
    }
    @PluginMethod
    public synchronized void state(PluginCall call) {
        JSObject result = new JSObject();
        try {
            result.put("wifi", wifi());
            result.put("install", Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls());
            long id = current();
            if (id != -1) {
                try (Cursor cursor = downloads().query(new DownloadManager.Query().setFilterById(id))) {
                    if (cursor != null && cursor.moveToFirst()) {
                        result.put("id", Long.toString(id));
                        result.put("size", prefs().getLong("size", 0L));
                        result.put("version", prefs().getString("version", ""));
                        result.put("mobile", prefs().getBoolean("mobile", false));
                        result.put("status", cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)));
                        result.put("bytes", cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)));
                        result.put("total", cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)));
                    } else prefs().edit().clear().apply();
                }
            }
            call.resolve(result);
        } catch (Exception e) { call.reject("state", e); }
    }
    @PluginMethod
    public synchronized void start(PluginCall call) {
        String version = call.getString("version", "");
        if (!version.matches("[0-9]{4}\\.[0-9]{2}\\.[0-9]{2}\\.[0-9]{1,9}") || current() != -1) {
            call.reject("invalid"); return;
        }
        boolean mobile = Boolean.TRUE.equals(call.getBoolean("mobile", false));
        String file = "Kinetic-" + version + "-android.apk";
        String base = "https://github.com/workbench-soft/workbench-soft.github.io/releases/download/kinetic-v";
        try {
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(base + version + "/" + file))
                .setTitle("Kinetic " + version).setAllowedOverMetered(mobile).setAllowedOverRoaming(false)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalFilesDir(getContext(), Environment.DIRECTORY_DOWNLOADS, file);
            if (!mobile) request.setAllowedNetworkTypes(DownloadManager.Request.NETWORK_WIFI);
            long id = downloads().enqueue(request);
            prefs().edit().putLong("transfer", id).putString("version", version)
                .putLong("size", call.getData().optLong("size", 0L)).putBoolean("mobile", mobile).apply();
            call.resolve();
        } catch (Exception e) { call.reject("start", e); }
    }
    @PluginMethod
    public synchronized void cancel(PluginCall call) {
        long id = current();
        if (id != -1 && Long.toString(id).equals(call.getString("id"))) {
            try {
                downloads().remove(id);
                prefs().edit().clear().apply();
            } catch (RuntimeException e) {
                call.reject("cancel", e);
                return;
            }
        }
        call.resolve();
    }
    @PluginMethod
    public synchronized void install(PluginCall call) {
        try {
            long id = current();
            if (id == -1 || !Long.toString(id).equals(call.getString("id"))) throw new IllegalStateException();
            KineticInstaller.open(getContext(), prefs(), downloads().getUriForDownloadedFile(id));
            call.resolve();
        } catch (Exception e) { call.reject("install", e); }
    }
}
