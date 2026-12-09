package com.mentalhealthapp

import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import java.io.File
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger

/**
 * Spelar in räkneorden till HLR-röstguiden ("ett" … "trettio") med telefonens egen
 * talmotor, en gång, till ljudfiler i appens cache. Appen spelar sedan upp filerna
 * exakt i takt – talmotorn hinner annars inte med 110 ord per minut.
 * Inget lämnar telefonen och inga inspelade röster följer med appen.
 */
class CountVoiceModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  override fun getName() = "CountVoice"

  @ReactMethod
  fun synthesize(words: ReadableArray, language: String, rate: Double, key: String, promise: Promise) {
    val texts = (0 until words.size()).map { words.getString(it) ?: "" }
    val dir = File(reactApplicationContext.cacheDir, "countvoice/$key")
    val files = texts.indices.map { File(dir, "$it.wav") }

    // Redan inspelat: återanvänd.
    if (files.all { it.exists() && it.length() > 1000 }) {
      promise.resolve(paths(files))
      return
    }
    dir.mkdirs()

    val main = Handler(Looper.getMainLooper())
    main.post {
      lateinit var tts: TextToSpeech
      val settled = AtomicBoolean(false)
      val timeout = Runnable { fail(settled, tts, promise, "timeout") }
      main.postDelayed(timeout, 30000)

      val onInit = TextToSpeech.OnInitListener { status ->
        if (status != TextToSpeech.SUCCESS) {
          main.removeCallbacks(timeout)
          fail(settled, tts, promise, "init")
          return@OnInitListener
        }
        val result = tts.setLanguage(Locale.forLanguageTag(language))
        if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
          main.removeCallbacks(timeout)
          fail(settled, tts, promise, "language")
          return@OnInitListener
        }
        tts.setSpeechRate(rate.toFloat())
        val remaining = AtomicInteger(texts.size)
        tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
          override fun onStart(utteranceId: String) {}

          override fun onDone(utteranceId: String) {
            if (remaining.decrementAndGet() == 0 && settled.compareAndSet(false, true)) {
              main.removeCallbacks(timeout)
              tts.shutdown()
              promise.resolve(paths(files))
            }
          }

          @Deprecated("Deprecated in Java")
          override fun onError(utteranceId: String) {
            main.removeCallbacks(timeout)
            fail(settled, tts, promise, "synthesis")
          }

          override fun onError(utteranceId: String, errorCode: Int) {
            main.removeCallbacks(timeout)
            fail(settled, tts, promise, "synthesis $errorCode")
          }
        })
        texts.forEachIndexed { i, text ->
          tts.synthesizeToFile(text, Bundle(), files[i], "count$i")
        }
      }
      // Googles talmotor har oftast svenska. Finns den inte används telefonens standardmotor.
      tts = TextToSpeech(reactApplicationContext, onInit, GOOGLE_TTS)
    }
  }

  private fun paths(files: List<File>) = Arguments.createArray().apply {
    files.forEach { pushString("file://" + it.absolutePath) }
  }

  private fun fail(settled: AtomicBoolean, tts: TextToSpeech, promise: Promise, reason: String) {
    if (!settled.compareAndSet(false, true)) return
    try {
      tts.shutdown()
    } catch (_: Throwable) {}
    promise.reject("count_voice", reason)
  }

  companion object {
    private const val GOOGLE_TTS = "com.google.android.tts"
  }
}
