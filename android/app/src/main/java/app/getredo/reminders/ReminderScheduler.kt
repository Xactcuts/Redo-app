package app.getredo.reminders

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import app.getredo.MainActivity
import org.json.JSONArray
import org.json.JSONObject

/**
 * Säsongspåminnelser (REDO_PLAN.md modul 38). Bara lokala notiser – inget skickas över nätet.
 *
 * JavaScript räknar ut tidpunkterna (src/data/reminders.ts) och skickar hela listan med `sync`.
 * Listan sparas här, så att påminnelserna kan läggas in igen när telefonen startas om.
 * Tidpunkterna behöver inte vara exakta, så AlarmManager används utan behörigheten för exakta larm.
 */
object ReminderScheduler {
  private const val PREFS = "redo_reminders"
  private const val KEY_LIST = "list"
  const val CHANNEL_ID = "reminders"
  const val ACTION_SHOW = "app.getredo.reminders.SHOW"
  const val EXTRA_KEY = "key"

  /** Byter ut alla schemalagda påminnelser mot `json` (en tom lista tar bort alla). */
  fun sync(ctx: Context, json: String) {
    cancelAll(ctx)
    val list = JSONArray(json)
    prefs(ctx).edit().putString(KEY_LIST, list.toString()).apply()
    scheduleStored(ctx)
  }

  /** Lägger in de sparade påminnelser som ligger i framtiden (efter omstart eller uppdatering). */
  fun scheduleStored(ctx: Context) {
    val now = System.currentTimeMillis()
    val alarms = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    for (item in stored(ctx)) {
      val at = item.optLong("at", 0)
      if (at <= now) continue
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(ctx, item.getString("key")))
    }
  }

  fun show(ctx: Context, key: String) {
    val item = stored(ctx).firstOrNull { it.optString("key") == key } ?: return
    ensureChannel(ctx)
    val open = Intent(ctx, MainActivity::class.java).apply {
      action = Intent.ACTION_VIEW
      data = Uri.parse(item.getString("url"))
      flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
    }
    val contentIntent = PendingIntent.getActivity(
      ctx, key.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val body = item.getString("body")
    val notification = NotificationCompat.Builder(ctx, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_popup_reminder)
      .setContentTitle(item.getString("title"))
      .setContentText(body)
      .setStyle(NotificationCompat.BigTextStyle().bigText(body))
      .setPriority(NotificationCompat.PRIORITY_DEFAULT)
      .setCategory(NotificationCompat.CATEGORY_REMINDER)
      .setAutoCancel(true)
      .setContentIntent(contentIntent)
      .build()
    try {
      NotificationManagerCompat.from(ctx).notify(key.hashCode(), notification)
    } catch (_: SecurityException) {
      // Användaren har inte tillåtit notiser.
    }
  }

  private fun cancelAll(ctx: Context) {
    val alarms = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    for (item in stored(ctx)) alarms.cancel(pending(ctx, item.optString("key")))
    prefs(ctx).edit().remove(KEY_LIST).apply()
  }

  private fun pending(ctx: Context, key: String): PendingIntent {
    val intent = Intent(ctx, ReminderReceiver::class.java).apply {
      action = ACTION_SHOW
      putExtra(EXTRA_KEY, key)
    }
    return PendingIntent.getBroadcast(
      ctx, key.hashCode(), intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  private fun stored(ctx: Context): List<JSONObject> {
    val raw = prefs(ctx).getString(KEY_LIST, null) ?: return emptyList()
    return try {
      val arr = JSONArray(raw)
      List(arr.length()) { arr.getJSONObject(it) }
    } catch (_: Exception) {
      emptyList()
    }
  }

  private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  private fun ensureChannel(ctx: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (manager.getNotificationChannel(CHANNEL_ID) != null) return
    val channel = NotificationChannel(CHANNEL_ID, "Påminnelser", NotificationManager.IMPORTANCE_DEFAULT).apply {
      description = "Lugna påminnelser om beredskap, till exempel provlarm och brandvarnare."
    }
    manager.createNotificationChannel(channel)
  }
}
