package com.mentalhealthapp

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Egen modul: spelar in räkneorden till HLR-röstguiden med telefonens talmotor.
          add(CountVoicePackage())
          // DEMO av larmmodulen: lokal notis, ljusstyrka och ljudlöst (inget skickas över nätet).
          add(com.mentalhealthapp.alarmdemo.AlarmDemoPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    // Fjällkartan: högst 4 parallella kartanrop och eget User-Agent (OpenFreeMaps villkor).
    TrailMapHttp.install(this)
    loadReactNative(this)
  }
}
