package com.licenselearn.app;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        int navy = Color.parseColor("#0B1B3B");
        EdgeToEdge.enable(
            this,
            SystemBarStyle.dark(navy),
            SystemBarStyle.dark(navy)
        );
        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            webView.setVerticalScrollBarEnabled(true);
            webView.setHorizontalScrollBarEnabled(false);
            webView.setScrollContainer(true);
            webView.setOverScrollMode(View.OVER_SCROLL_ALWAYS);
            webView.setNestedScrollingEnabled(true);
            webView.setBackgroundColor(navy);
        }
    }
}
