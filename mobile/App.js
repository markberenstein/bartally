import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Linking, BackHandler, Platform, StyleSheet, RefreshControl, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import * as Network from "expo-network";
import * as Haptics from "expo-haptics";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import * as AppleAuthentication from "expo-apple-authentication";

// The address the app opens. It must be the permanent BarTally address before the store build.
const HOME = "https://bartally.nearune.ai/";
const HOST = new URL(HOME).host;
// Tells the website this is the 1.1+ app, which can do Google and Apple sign-in.
const UA_TAG = "BarTallyApp/1.1";

export default function App() {
  return <SafeAreaProvider><Shell /></SafeAreaProvider>;
}

function Shell() {
  const inset = useSafeAreaInsets();
  const web = useRef(null);
  const [online, setOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [canBack, setCanBack] = useState(false);

  useEffect(() => {
    let live = true;
    const check = async () => { try { const s = await Network.getNetworkStateAsync(); if (live) setOnline(!!s.isConnected && s.isInternetReachable !== false); } catch {} };
    check(); const id = setInterval(check, 4000);
    return () => { live = false; clearInterval(id); };
  }, []);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const h = BackHandler.addEventListener("hardwareBackPress", () => { if (canBack && web.current) { web.current.goBack(); return true; } return false; });
    return () => h.remove();
  }, [canBack]);

  const openHandoff = (code) => { if (code && web.current) web.current.injectJavaScript(`location.href=${JSON.stringify(HOME + "auth/handoff?code=" + encodeURIComponent(code))};true;`); };

  // Google and Apple sign-in: Apple uses the native iPhone sheet; everything else uses the phone's secure browser sheet.
  const signIn = async (provider) => {
    try {
      if (provider === "apple" && Platform.OS === "ios" && (await AppleAuthentication.isAvailableAsync())) {
        const cred = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL] });
        const r = await fetch(HOME + "api/auth/apple-native", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identityToken: cred.identityToken }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Apple sign-in failed.");
        return openHandoff(j.handoff);
      }
      const res = await WebBrowser.openAuthSessionAsync(HOME + "auth/" + provider + "?ret=app", "bartally://auth");
      if (res.type === "success" && res.url) { const code = new URL(res.url).searchParams.get("code"); openHandoff(code); }
    } catch (e) {
      if (e && e.code === "ERR_REQUEST_CANCELED") return;
      if (web.current) web.current.injectJavaScript(`(function(){var b=document.getElementById("er");if(b)b.textContent=${JSON.stringify((e && e.message) || "Sign-in did not finish. Please try again.")}})();true;`);
    }
  };

  const retry = () => { setFailed(false); setLoading(true); web.current && web.current.reload(); };

  if (!online || failed) {
    return (
      <View style={[s.center, { paddingTop: inset.top, paddingBottom: inset.bottom }]}>
        <StatusBar style="light" />
        <Text style={s.h}>You are offline</Text>
        <Text style={s.p}>BarTally needs an internet connection to open your bar. Check your connection and try again.</Text>
        <TouchableOpacity style={s.btn} onPress={retry}><Text style={s.bt}>Try again</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#1F3864", paddingTop: inset.top, paddingBottom: inset.bottom, paddingLeft: inset.left, paddingRight: inset.right }}>
      <StatusBar style="light" />
      <WebView
        ref={web}
        source={{ uri: HOME }}
        style={{ flex: 1, backgroundColor: "#EEF1F5" }}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        allowsBackForwardNavigationGestures
        bounces={false}
        overScrollMode="never"
        mediaPlaybackRequiresUserAction
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        javaScriptEnabled
        applicationNameForUserAgent={UA_TAG}
        domStorageEnabled
        onLoadEnd={() => setLoading(false)}
        onError={() => { setLoading(false); setFailed(true); }}
        onHttpError={(e) => { if (e.nativeEvent.statusCode >= 500) setFailed(true); }}
        onNavigationStateChange={(n) => setCanBack(n.canGoBack)}
        onShouldStartLoadWithRequest={(r) => {
          try { const u = new URL(r.url); if (u.host === HOST || r.url.startsWith("about:") || r.url.startsWith("data:") || r.url.startsWith("blob:") || u.host.endsWith("jsdelivr.net")) return true; Linking.openURL(r.url); return false; } catch { return true; }
        }}
        onMessage={(e) => { const d = e.nativeEvent.data; if (d === "tap") return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); try { const m = JSON.parse(d); if (m && m.type === "signin" && (m.provider === "google" || m.provider === "apple")) signIn(m.provider); } catch {} }}
        injectedJavaScript={`(function(){if(window.__nh)return;window.__nh=1;document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest(".key,[data-k],button.key");if(t&&window.ReactNativeWebView)window.ReactNativeWebView.postMessage("tap")},true)})();true;`}
      />
      {loading && <View style={s.load}><ActivityIndicator color="#fff" size="large" /></View>}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, backgroundColor: "#1F3864", alignItems: "center", justifyContent: "center", padding: 28 },
  h: { color: "#fff", fontSize: 24, fontWeight: "700", marginBottom: 10 },
  p: { color: "#D5DBE3", fontSize: 16, textAlign: "center", marginBottom: 22 },
  btn: { backgroundColor: "#1B7F79", paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12 },
  bt: { color: "#fff", fontSize: 16, fontWeight: "700" },
  load: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", backgroundColor: "#1F3864" },
});
