package app.getredo.reminders

import androidx.core.app.NotificationManagerCompat
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

/** Säsongspåminnelser från JavaScript (src/reminders/native.ts). */
class ReminderModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "Reminders"

  /** `json`: [{ key, title, body, url, at }] där `at` är millisekunder sedan 1970. Tom lista tar bort alla. */
  @ReactMethod
  fun sync(json: String, promise: Promise) {
    try {
      ReminderScheduler.sync(reactApplicationContext, json)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("reminders", e)
    }
  }

  @ReactMethod
  fun notificationsEnabled(promise: Promise) {
    promise.resolve(NotificationManagerCompat.from(reactApplicationContext).areNotificationsEnabled())
  }
}

class ReminderPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = listOf(ReminderModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
