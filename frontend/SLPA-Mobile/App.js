import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

function isTunnelHost(host) {
  if (!host) return true;
  return (
    host.includes('exp.direct') ||
    host.includes('ngrok') ||
    host.includes('exp.host') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

function getDevServerHost() {
  const fromEnv = process.env.EXPO_PUBLIC_DEV_HOST;
  if (fromEnv) return fromEnv;

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost;

  const host = hostUri ? hostUri.split(':')[0] : null;
  if (isTunnelHost(host)) return null;
  return host;
}

const WEB_APP_BASE =
  process.env.EXPO_PUBLIC_WEB_APP_URL ||
  (Platform.OS === 'web'
    ? 'http://localhost:5173'
    : (() => {
      const host = getDevServerHost();
      return host ? `http://${host}:5173` : null;
    })());

function getApiBaseForInject() {
  const host = getDevServerHost() || '192.168.43.28';
  return `http://${host}:9000`;
}

/**
 * Inject a single image into the WebView.
 * Each image is sent individually to avoid exceeding Android WebView's
 * injectJavaScript payload size limit (~10-20MB). Sending all images at
 * once as a single JSON blob causes the call to be silently dropped.
 */
function injectSingleImageScript(image, index, total) {
  const payload = JSON.stringify(image);
  return `
    (function() {
      try {
        var img = ${payload};
        var batch = { index: ${index}, total: ${total} };
        if (typeof window.__expoReceiveSingleImage === 'function') {
          window.__expoReceiveSingleImage(img, batch);
        } else {
          window.dispatchEvent(new CustomEvent('expo-image-single', { detail: { image: img, batch: batch } }));
        }
      } catch (e) {
        console.error('expo inject single image failed', e);
      }
      true;
    })();
  `;
}

/** Notify the WebView that a batch of N images is about to arrive. */
function injectBatchStartScript(total) {
  return `
    (function() {
      try {
        if (typeof window.__expoBatchStart === 'function') {
          window.__expoBatchStart(${total});
        } else {
          window.dispatchEvent(new CustomEvent('expo-batch-start', { detail: ${total} }));
        }
      } catch (e) {
        console.error('expo batch start failed', e);
      }
      true;
    })();
  `;
}

/** Notify the WebView that all images in the batch have been sent. */
function injectBatchEndScript(total) {
  return `
    (function() {
      try {
        if (typeof window.__expoBatchEnd === 'function') {
          window.__expoBatchEnd(${total});
        } else {
          window.dispatchEvent(new CustomEvent('expo-batch-end', { detail: ${total} }));
        }
      } catch (e) {
        console.error('expo batch end failed', e);
      }
      true;
    })();
  `;
}

export default function App() {
  const webRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const webAppUrl = useMemo(() => {
    if (!WEB_APP_BASE) return null;
    const sep = WEB_APP_BASE.includes('?') ? '&' : '?';
    return `${WEB_APP_BASE}${sep}expoNative=1&t=${Date.now()}`;
  }, [reloadKey]);

  const missingUrlMessage = useMemo(
    () =>
      [
        'Cannot reach the web app.',
        '',
        'Run: npx expo start --lan',
        'Keep Vite running: npm run dev',
        'Or set EXPO_PUBLIC_WEB_APP_URL=http://192.168.43.28:5173',
      ].join('\n'),
    []
  );

  const retry = () => {
    setError(null);
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  const pickImages = useCallback(async (maxCount = 5) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Photo library permission is required to upload images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: Math.max(1, Math.min(maxCount, 5)),
        quality: 0.7,
        allowsEditing: false,
        base64: true,
        exif: false,
      });

      if (result.canceled) {
        Alert.alert('DEBUG', 'Picker was canceled by user.');
        return;
      }

      if (!result.assets?.length) {
        Alert.alert('No Images selected', 'No assets returned from picker.');
        return;
      }

      const images = [];
      for (const asset of result.assets) {
        let b64 = asset.base64;
        if (!b64) {
          try {
            b64 = await FileSystem.readAsStringAsync(asset.uri, {
              encoding: FileSystem.EncodingType.Base64,
            });
          } catch (e) {
            console.error('[Expo Mobile] Failed to read asset base64:', e);
          }
        }
        if (b64) {
          images.push({
            name: asset.fileName || `expo-upload-${images.length + 1}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
            base64: b64,
          });
        }
      }

      if (!images.length) {
        Alert.alert('Upload Error', 'Could not read any of the selected images.');
        return;
      }

      // Send images ONE-BY-ONE to avoid exceeding WebView payload limits.
      const ref = webRef.current;
      if (!ref) {
        console.error('[Expo Mobile] webRef.current is null — WebView not mounted!');
        return;
      }

      console.log(`[Expo Mobile] Sending ${images.length} images to WebView...`);

      // Signal batch start
      ref.injectJavaScript(injectBatchStartScript(images.length));

      // Small delay between injections to let WebView process each
      for (let i = 0; i < images.length; i++) {
        await new Promise((r) => setTimeout(r, 200));
        console.log(`[Expo Mobile] Injecting image ${i + 1}/${images.length} (${Math.round(images[i].base64.length / 1024)}KB)`);
        ref.injectJavaScript(injectSingleImageScript(images[i], i, images.length));
      }

      // Signal batch end
      await new Promise((r) => setTimeout(r, 250));
      ref.injectJavaScript(injectBatchEndScript(images.length));

    } catch (error) {
      console.error('[Expo Mobile] Picker Exception: ', error);
      Alert.alert('Upload Error', 'An error occurred during selection: ' + (error.message || error));
    }
  }, []);

  const onWebMessage = useCallback(
    (event) => {
      try {
        const raw = event.nativeEvent.data;
        const data = JSON.parse(raw);
        if (data?.type === 'PICK_IMAGES') {
          pickImages(data.max || 5);
        }
      } catch (e) {
        // ignore non-JSON messages
      }
    },
    [pickImages]
  );

  if (!webAppUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
        <View style={styles.messageBox}>
          <Text style={styles.title}>Blank screen cause</Text>
          <Text style={styles.message}>{missingUrlMessage}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
        <View style={styles.webview}>
          <iframe
            src={WEB_APP_BASE}
            title="SLPA Web App"
            style={{ border: 'none', width: '100%', height: '100%' }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      {loading && !error ? (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#00AFEF" />
          <Text style={styles.loadingText}>Loading {WEB_APP_BASE}</Text>
        </View>
      ) : null}
      {error ? (
        <View style={styles.messageBox}>
          <Text style={styles.title}>WebView failed to load</Text>
          <Text style={styles.message}>{error}</Text>
          <Text style={styles.message}>URL: {webAppUrl}</Text>
          <Pressable style={styles.retryBtn} onPress={retry}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          ref={webRef}
          key={reloadKey}
          source={{ uri: webAppUrl }}
          style={styles.webview}
          originWhitelist={['*']}
          allowFileAccess
          allowUniversalAccessFromFileURLs
          mixedContentMode="always"
          javaScriptEnabled
          domStorageEnabled
          cacheEnabled={false}
          incognito
          mediaCapturePermissionGrantType="grant"
          injectedJavaScriptBeforeContentLoaded={`
            window.__EXPO_API_BASE_URL = ${JSON.stringify(getApiBaseForInject())};
            true;
          `}
          onMessage={onWebMessage}
          onLoadStart={() => {
            setLoading(true);
            setError(null);
          }}
          onLoadEnd={() => setLoading(false)}
          onError={(e) => {
            setLoading(false);
            setError(
              e.nativeEvent?.description ||
              'Could not open the Vite app. Keep npm run dev running on the PC.'
            );
          }}
          onHttpError={(e) => {
            setLoading(false);
            setError(`HTTP ${e.nativeEvent.statusCode} from ${webAppUrl}`);
          }}
          allowsBackForwardNavigationGestures
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  webview: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    gap: 12,
  },
  loadingText: {
    color: '#475569',
    fontSize: 13,
    paddingHorizontal: 24,
    textAlign: 'center',
  },
  messageBox: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 8,
  },
  retryBtn: {
    marginTop: 16,
    alignSelf: 'flex-start',
    backgroundColor: '#00AFEF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});
