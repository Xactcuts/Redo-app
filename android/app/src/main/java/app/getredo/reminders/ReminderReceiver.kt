package app.getredo.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Visar en påminnelse när det är dags, och lägger in påminnelserna igen efter omstart eller när
 * appen har uppdaterats. Mottagaren är inte exporterad, så andra appar kan inte visa påminnelser.
 */
class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      ReminderScheduler.ACTION_SHOW -> intent.getStringExtra(ReminderScheduler.EXTRA_KEY)?.let { ReminderScheduler.show(context, it) }
      Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED -> ReminderScheduler.scheduleStored(context)
    }
  }
}
