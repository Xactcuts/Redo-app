package com.mentalhealthapp

import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.mentalhealthapp.alarmdemo.AlarmDemoModule

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "MentalHealthApp"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  // ---- Larmmodulen (DEMO) ----
  // Öppnas appen från larmnotisen får larmskärmen visas ovanpå låsskärmen och tända skärmen.
  // AlarmDemoModule.releaseLockScreen() slår av det igen när larmskärmen stängs.

  override fun onCreate(savedInstanceState: Bundle?) {
    // react-native-screens kräver null här, annars kan appen krascha när Android återställer den.
    super.onCreate(null)
    applyAlarmIntent(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    applyAlarmIntent(intent)
  }

  private fun applyAlarmIntent(intent: Intent?) {
    if (intent?.getBooleanExtra(AlarmDemoModule.EXTRA_OVER_LOCK_SCREEN, false) == true) setOverLockScreen(true)
  }

  @Suppress("DEPRECATION")
  fun setOverLockScreen(on: Boolean) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(on)
      setTurnScreenOn(on)
    } else {
      val flags = WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
      if (on) window.addFlags(flags) else window.clearFlags(flags)
    }
  }
}
