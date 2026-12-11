package app.getredo

import android.content.Context
import okhttp3.Dispatcher
import okhttp3.OkHttpClient
import org.maplibre.android.MapLibre
import org.maplibre.android.module.http.HttpRequestUtil

/**
 * Nätverksregler för Fjällkartan (MapLibre).
 * OpenFreeMaps villkor för nedladdning av kartområden: högst 4 parallella anrop
 * och ett eget User-Agent som visar vilken app som hämtar.
 */
object TrailMapHttp {
  private const val USER_AGENT = "REDO-Fjallkartan/1.0 (+https://getredo.app; kontakt@getredo.app)"

  fun install(context: Context) {
    // MapLibre måste startas innan nätverksklienten kan bytas (samma anrop som kartbiblioteket gör).
    MapLibre.getInstance(context.applicationContext)
    val dispatcher = Dispatcher().apply {
      maxRequests = 4
      maxRequestsPerHost = 4
    }
    val client = OkHttpClient.Builder()
      .dispatcher(dispatcher)
      .addInterceptor { chain ->
        chain.proceed(chain.request().newBuilder().header("User-Agent", USER_AGENT).build())
      }
      .build()
    HttpRequestUtil.setOkHttpClient(client)
  }
}
