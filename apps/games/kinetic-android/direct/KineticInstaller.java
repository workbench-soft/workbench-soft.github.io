package com.workbenchsoft.games;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;
import java.io.File;
import java.util.Arrays;

final class KineticInstaller {
    private KineticInstaller() {}

    @SuppressWarnings("deprecation")
    static void open(Context context, SharedPreferences prefs, Uri uri) throws Exception {
        String version = prefs.getString("version", "");
        File apk = new File(context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS),
            "Kinetic-" + version + "-android.apk");
        if (uri == null || !apk.isFile() || apk.length() != prefs.getLong("size", -1)) {
            throw new IllegalStateException("Incomplete download");
        }
        PackageManager pm = context.getPackageManager();
        PackageInfo installed = pm.getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNATURES);
        PackageInfo update = pm.getPackageArchiveInfo(apk.getPath(), PackageManager.GET_SIGNATURES);
        if (update == null || !installed.packageName.equals(update.packageName)
            || !version.equals(update.versionName) || update.versionCode <= installed.versionCode
            || installed.signatures == null || !Arrays.equals(installed.signatures, update.signatures)) {
            throw new SecurityException("Package mismatch");
        }
        Intent intent;
        if (Build.VERSION.SDK_INT >= 26 && !pm.canRequestPackageInstalls()) {
            intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + context.getPackageName()));
        } else {
            intent = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        }
        context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
}
