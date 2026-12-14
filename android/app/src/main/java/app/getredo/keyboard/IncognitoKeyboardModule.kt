package app.getredo.keyboard

import android.content.Context
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.EditText
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.ViewManager

/**
 * Stänger av tangentbordets inlärning för ett textfält (IME_FLAG_NO_PERSONALIZED_LEARNING), så att det
 * användaren skriver i sökrutan på startsidan inte sparas i tangentbordets ordlista eller dyker upp som
 * förslag i andra appar (src/search/incognitoKeyboard.ts, diskret läge i modul 40).
 *
 * React Native skriver över imeOptions när returnKeyType ändras, så JavaScript anropar apply() både när
 * fältet visas och varje gång det får fokus. Flaggan läggs bara till om den saknas.
 */
class IncognitoKeyboardModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "IncognitoKeyboard"

  @ReactMethod
  fun apply(tag: Int) {
    UiThreadUtil.runOnUiThread {
      val view =
        try {
          UIManagerHelper.getUIManagerForReactTag(reactApplicationContext, tag)?.resolveView(tag)
        } catch (e: Exception) {
          null
        }
      val edit = view as? EditText ?: return@runOnUiThread
      val flag = EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING
      if ((edit.imeOptions and flag) != 0) return@runOnUiThread
      edit.imeOptions = edit.imeOptions or flag
      // Har fältet redan fokus behöver tangentbordet få de nya inställningarna direkt.
      if (edit.hasFocus()) {
        (edit.context.getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager)?.restartInput(edit)
      }
    }
  }
}

class IncognitoKeyboardPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> = listOf(IncognitoKeyboardModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
