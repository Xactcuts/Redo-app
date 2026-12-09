package com.mentalhealthapp.alarmdemo

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.mentalhealthapp.MainActivity

/**
 * DEMO av larmmodulen – inte en riktig larmtjänst.
 * Visar en lokal notis (inget skickas över nätet), styr skärmens ljusstyrka
 * och kan sätta telefonen på ljudlöst. En riktig version byter notisen mot push.
 */
class AlarmDemoModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  private val main = Handler(Looper.getMainLooper())
  private var pending: Runnable? = null

  override fun getName() = "AlarmDemo"

  private fun ensureChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = reactApplicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (manager.getNotificationChannel(CHANNEL_ID) != null) return
    val channel = NotificationChannel(CHANNEL_ID, "Larm (DEMO)", NotificationManager.IMPORTANCE_HIGH).apply {
      description = "Demonstration av larmmodulen. Inga riktiga larm."
      lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
      enableVibration(true)
      vibrationPattern = longArrayOf(0, 200)
      enableLights(false)
    }
    manager.createNotificationChannel(channel)
  }

  /** Får appen visa notiser? (Android 13+ kräver att användaren har tillåtit det.) */
  @ReactMethod
  fun notificationsEnabled(promise: Promise) {
    promise.resolve(NotificationManagerCompat.from(reactApplicationContext).areNotificationsEnabled())
  }

  /**
   * Visar en notis med hög prioritet efter `delayMs` millisekunder. Fördröjningen sköts här,
   * så notisen kommer även om skärmen hinner låsas. Ett tryck öppnar appen med `url`.
   */
  @ReactMethod
  fun schedule(title: String, body: String, sender: String, url: String, delayMs: Double, promise: Promise) {
    ensureChannel()
    cancelPending()
    val task = Runnable {
      pending = null
      try {
        show(title, body, sender, url)
      } catch (_: SecurityException) {
        // Saknar behörighet för notiser – appen har redan frågat.
      }
    }
    pending = task
    main.postDelayed(task, delayMs.toLong().coerceAtLeast(0))
    promise.resolve(true)
  }

  @ReactMethod
  fun cancel() {
    cancelPending()
    NotificationManagerCompat.from(reactApplicationContext).cancel(NOTIFICATION_ID)
  }

  private fun cancelPending() {
    pending?.let { main.removeCallbacks(it) }
    pending = null
  }

  @Suppress("MissingPermission")
  private fun show(title: String, body: String, sender: String, url: String) {
    val ctx = reactApplicationContext
    val intent = Intent(ctx, MainActivity::class.java).apply {
      action = Intent.ACTION_VIEW
      data = Uri.parse(url)
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
      // Larmskärmen får visas ovanpå låsskärmen och tända skärmen (se MainActivity).
      putExtra(EXTRA_OVER_LOCK_SCREEN, true)
    }
    val open = PendingIntent.getActivity(
      ctx, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    // Väck telefonen några sekunder, ifall fullskärmslarm inte är tillåtet (t.ex. Samsung tänder
    // annars inte skärmen för en notis).
    wakeScreen()
    val notification = NotificationCompat.Builder(ctx, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_dialog_alert)
      .setContentTitle(title)
      .setContentText(body)
      .setStyle(NotificationCompat.BigTextStyle().bigText(body))
      .setSubText(sender)
      .setColor(Color.parseColor("#C0392B"))
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      // Fullskärmslarm: tänder en släckt skärm och visar larmskärmen direkt, som ett inkommande samtal.
      .setFullScreenIntent(open, true)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setVibrate(longArrayOf(0, 200))
      .setAutoCancel(true)
      .setContentIntent(open)
      .build()
    NotificationManagerCompat.from(ctx).notify(NOTIFICATION_ID, notification)
  }

  @Suppress("DEPRECATION")
  private fun wakeScreen() {
    try {
      val pm = reactApplicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
      if (pm.isInteractive) return
      pm.newWakeLock(
        PowerManager.SCREEN_BRIGHT_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP,
        "MentalHealthApp:alarmDemo",
      ).acquire(5000)
    } catch (_: Throwable) {}
  }

  /** Får appen visa fullskärmslarm? Android 14+ kan kräva att användaren tillåter det. */
  @ReactMethod
  fun fullScreenAllowed(promise: Promise) {
    if (Build.VERSION.SDK_INT < 34) {
      promise.resolve(true)
      return
    }
    val nm = reactApplicationContext.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    promise.resolve(nm.canUseFullScreenIntent())
  }

  /** Öppnar inställningen där användaren tillåter fullskärmslarm (Android 14+). */
  @ReactMethod
  fun openFullScreenSettings() {
    val ctx = reactApplicationContext
    val intent =
      if (Build.VERSION.SDK_INT >= 34) {
        Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:${ctx.packageName}"))
      } else {
        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, ctx.packageName)
      }
    ctx.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
  }

  /**
   * Larmskärmen stängs: appen får inte längre visas ovanpå låsskärmen. Är telefonen låst
   * kommer låsskärmen tillbaka, så att resten av appen aldrig syns utan upplåsning.
   */
  @ReactMethod
  fun releaseLockScreen() {
    val activity = reactApplicationContext.currentActivity as? MainActivity ?: return
    activity.runOnUiThread { activity.setOverLockScreen(false) }
  }

  /** Sänker skärmens ljusstyrka i appen (0–1). Negativt värde = telefonens vanliga ljusstyrka. */
  @ReactMethod
  fun setBrightness(value: Double) {
    val activity = reactApplicationContext.currentActivity ?: return
    activity.runOnUiThread {
      val params = activity.window.attributes
      params.screenBrightness =
        if (value < 0) WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE else value.toFloat().coerceIn(0.01f, 1f)
      activity.window.attributes = params
    }
  }

  /**
   * Sätter telefonen på ljudlöst. Det kräver tillgång till Stör ej. Saknas den öppnas
   * inställningen där användaren kan ge appen tillgång. Svarar "silent" eller "settings".
   */
  @ReactMethod
  fun silence(promise: Promise) {
    val ctx = reactApplicationContext
    val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (nm.isNotificationPolicyAccessGranted) {
      try {
        val audio = ctx.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        audio.ringerMode = AudioManager.RINGER_MODE_SILENT
        promise.resolve("silent")
        return
      } catch (_: SecurityException) {}
    }
    val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    ctx.startActivity(intent)
    promise.resolve("settings")
  }

  companion object {
    private const val CHANNEL_ID = "alarm_demo"
    private const val NOTIFICATION_ID = 4711
    const val EXTRA_OVER_LOCK_SCREEN = "alarmDemoOverLockScreen"
  }
}
