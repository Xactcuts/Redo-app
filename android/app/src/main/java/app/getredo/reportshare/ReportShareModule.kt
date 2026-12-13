package app.getredo.reportshare

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.Intent
import android.net.Uri
import androidx.core.content.FileProvider
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager
import java.io.File

/**
 * Delar drönarrapporten med kartbilden som bilaga (src/reports/share.ts). Appen skickar inget själv:
 * telefonens mejlapp (eller delningsrutan) öppnas med ämne, text och bild ifyllda, och användaren väljer
 * mottagare och trycker själv på skicka.
 *
 * Kartbilden kopieras till cache/report/ och delas därifrån via FileProvider (res/xml/report_paths.xml),
 * så att ingen annan del av appens filer kan delas. Mappen töms vid nästa delning och med clear().
 */
class ReportShareModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "ReportShare"

  private fun dir() = File(reactApplicationContext.cacheDir, "report")

  /**
   * `imageUri`: file://-adress från kartbilden, eller null för bara text.
   * `email`: true öppnar bara mejlappar, false telefonens vanliga delningsruta.
   * Ger false om ingen app kan ta emot.
   */
  @ReactMethod
  fun share(subject: String, text: String, imageUri: String?, email: Boolean, promise: Promise) {
    try {
      val ctx = reactApplicationContext
      var stream: Uri? = null
      if (imageUri != null) {
        val source = File(Uri.parse(imageUri).path ?: "")
        // Bara filer som kartan själv har lagt i appens cache får följa med.
        if (!source.canonicalPath.startsWith(ctx.cacheDir.canonicalPath) || !source.isFile) {
          promise.reject("reportShare", "Bilden finns inte i appens cache")
          return
        }
        dir().deleteRecursively()
        dir().mkdirs()
        val copy = File(dir(), "dronarobservation-karta.png")
        source.copyTo(copy, overwrite = true)
        stream = FileProvider.getUriForFile(ctx, "${ctx.packageName}.reportfiles", copy)
      }

      val send = Intent(Intent.ACTION_SEND).apply {
        type = if (stream != null) "image/png" else "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, subject)
        putExtra(Intent.EXTRA_TEXT, text)
        if (stream != null) {
          putExtra(Intent.EXTRA_STREAM, stream)
          clipData = ClipData.newRawUri("", stream)
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        if (email) selector = Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:"))
      }
      val chooser = Intent.createChooser(send, if (email) "Mejla rapporten" else "Dela rapporten").apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        if (stream != null) addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      try {
        (ctx.currentActivity ?: ctx).startActivity(chooser)
        promise.resolve(true)
      } catch (e: ActivityNotFoundException) {
        promise.resolve(false)
      }
    } catch (e: Exception) {
      promise.reject("reportShare", e)
    }
  }

  /**
   * Tar bort kartbilderna: kopian i cache/report/ och de bilder kartan själv har lagt i cachen
   * (MapLibres BitmapUtils*.png). Anropas när rapporten sparas, raderas eller skärmen stängs.
   */
  @ReactMethod
  fun clear(promise: Promise) {
    val cache = reactApplicationContext.cacheDir
    dir().deleteRecursively()
    cache.listFiles { f -> f.isFile && f.name.startsWith("BitmapUtils") && f.name.endsWith(".png") }?.forEach { it.delete() }
    promise.resolve(true)
  }
}

class ReportSharePackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = listOf(ReportShareModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
