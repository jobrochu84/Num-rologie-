package com.jonathanbrochu.boussole

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.IOException

class MainActivity : ComponentActivity() {

    private var webView: WebView? = null
    private lateinit var rootContainer: FrameLayout

    companion object {
        private val DARK_BG = Color.parseColor("#0F1115")
        private val LIGHT_BG = Color.parseColor("#FAF9F6")
        private const val APP_HOST = "appassets.androidplatform.net"
        private const val START_URL = "https://$APP_HOST/index.html"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        rootContainer = FrameLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(DARK_BG)
        }

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime()
            )
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom)
            WindowInsetsCompat.CONSUMED
        }

        applySystemBarsTheme(isDark = true)

        val configuredWebView = createConfiguredWebView()
        webView = configuredWebView
        rootContainer.addView(
            configuredWebView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        setContentView(rootContainer)

        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    val wv = webView
                    if (wv == null) {
                        finish()
                        return
                    }
                    wv.evaluateJavascript(
                        "window.BoussoleHandleBack ? window.BoussoleHandleBack() : false"
                    ) { result ->
                        if (result != "true") {
                            if (wv.canGoBack()) {
                                wv.goBack()
                            } else {
                                finish()
                            }
                        }
                    }
                }
            }
        )

        configuredWebView.loadUrl(START_URL)
    }

    @Suppress("DEPRECATION")
    private fun applySystemBarsTheme(isDark: Boolean) {
        val bgColor = if (isDark) DARK_BG else LIGHT_BG
        rootContainer.setBackgroundColor(bgColor)
        window.statusBarColor = bgColor
        window.navigationBarColor = bgColor

        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.isAppearanceLightStatusBars = !isDark
        controller.isAppearanceLightNavigationBars = !isDark
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun createConfiguredWebView(): WebView {
        val assetLoader = WebViewAssetLoader.Builder()
            .setDomain(APP_HOST)
            .addPathHandler("/") { rawPath ->
                val cleanPath = rawPath.trimStart('/').ifEmpty { "index.html" }
                try {
                    val stream = assets.open("www/$cleanPath")
                    val (mimeType, encoding) = resolveMimeAndEncoding(cleanPath)
                    WebResourceResponse(
                        mimeType,
                        encoding,
                        200,
                        "OK",
                        mapOf("Access-Control-Allow-Origin" to "*"),
                        stream
                    )
                } catch (_: IOException) {
                    null
                }
            }
            .build()

        return WebView(this).apply {
            setBackgroundColor(DARK_BG)
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                allowFileAccess = false
                allowContentAccess = true
                cacheMode = WebSettings.LOAD_DEFAULT
                mediaPlaybackRequiresUserGesture = false
                textZoom = 100
            }

            addJavascriptInterface(
                BoussoleBridge(
                    context = this@MainActivity,
                    onThemeUpdate = { isDark -> applySystemBarsTheme(isDark) }
                ),
                "BoussoleNative"
            )

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? {
                    return if (request.url.host == APP_HOST) {
                        assetLoader.shouldInterceptRequest(request.url)
                    } else {
                        super.shouldInterceptRequest(view, request)
                    }
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    val uri = request.url
                    if (uri.host == APP_HOST) {
                        return false
                    }
                    runCatching {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                    }
                    return true
                }
            }

            webChromeClient = WebChromeClient()
        }
    }

    private fun resolveMimeAndEncoding(path: String): Pair<String, String?> {
        val lower = path.lowercase()
        return when {
            lower.endsWith(".html") || lower.endsWith(".htm") -> "text/html" to "UTF-8"
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "text/javascript" to "UTF-8"
            lower.endsWith(".css") -> "text/css" to "UTF-8"
            lower.endsWith(".json") -> "application/json" to "UTF-8"
            lower.endsWith(".svg") -> "image/svg+xml" to "UTF-8"
            lower.endsWith(".woff2") -> "font/woff2" to null
            lower.endsWith(".woff") -> "font/woff" to null
            lower.endsWith(".ttf") -> "font/ttf" to null
            lower.endsWith(".png") -> "image/png" to null
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg" to null
            lower.endsWith(".webp") -> "image/webp" to null
            lower.endsWith(".ico") -> "image/x-icon" to null
            else -> "application/octet-stream" to null
        }
    }

    override fun onDestroy() {
        webView?.let { wv ->
            (wv.parent as? ViewGroup)?.removeView(wv)
            wv.destroy()
        }
        webView = null
        super.onDestroy()
    }
}
