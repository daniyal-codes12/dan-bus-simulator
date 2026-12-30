package com.daniyalchanna.danbus;
import android.app.Activity;
import android.webkit.*;
import android.os.Bundle;
public class Race extends Activity {
 WebView web;
 public void onCreate(Bundle b){
  super.onCreate(b);setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
  web=new WebView(this);setContentView(web);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}});
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onWindowFocusChanged(boolean on){super.onWindowFocusChanged(on);if(on)getWindow().getDecorView().setSystemUiVisibility(5894);}
 protected void onPause(){web.evaluateJavascript("window.dispatchEvent(new Event('blur'))",null);web.onPause();super.onPause();}
 protected void onResume(){super.onResume();web.onResume();}
}
