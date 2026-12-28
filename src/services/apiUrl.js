import Constants from 'expo-constants';

export const API_PORT = 3333;

// Android emulator alias for the host machine's loopback interface, where
// the backend docker compose publishes the API on port 3333.
export const FALLBACK_API_URL = `http://10.0.2.2:${API_PORT}`;

function hostFromUri(uri) {
  if (!uri || typeof uri !== 'string') {
    return null;
  }
  const withoutProtocol = uri.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
  const hostPort = withoutProtocol.split('/')[0];
  // Strip the dev-server port (keep bracketed IPv6 hosts intact).
  const host = hostPort.startsWith('[')
    ? hostPort.slice(0, hostPort.indexOf(']') + 1)
    : hostPort.split(':')[0];
  return host || null;
}

export function resolveApiUrl({ envUrl, hostUri } = {}) {
  if (envUrl && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  const host = hostFromUri(hostUri);
  // Expo tunnel hosts (*.exp.direct) reach the dev server, not the backend
  // on the developer machine, so deriving an API URL from them is wrong;
  // use EXPO_PUBLIC_API_URL in that case.
  if (host && !host.endsWith('.exp.direct')) {
    return `http://${host}:${API_PORT}`;
  }

  return FALLBACK_API_URL;
}

export function getApiUrl() {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.manifest2?.extra?.expoGo?.debuggerHost ??
    Constants.manifest?.debuggerHost;

  return resolveApiUrl({
    // Literal access so Metro inlines EXPO_PUBLIC_* variables at bundle time.
    envUrl: process.env.EXPO_PUBLIC_API_URL,
    hostUri,
  });
}
