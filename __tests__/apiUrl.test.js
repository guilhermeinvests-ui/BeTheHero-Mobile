jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { hostUri: '192.168.1.10:8081' } },
}));

import { resolveApiUrl, getApiUrl, FALLBACK_API_URL } from '../src/services/apiUrl';

describe('resolveApiUrl', () => {
  it('prefers the EXPO_PUBLIC_API_URL override and trims trailing slashes', () => {
    expect(
      resolveApiUrl({ envUrl: 'http://192.168.1.20:3333/', hostUri: '192.168.1.10:8081' })
    ).toBe('http://192.168.1.20:3333');
  });

  it('ignores a blank env override', () => {
    expect(resolveApiUrl({ envUrl: '  ', hostUri: '192.168.1.10:8081' })).toBe(
      'http://192.168.1.10:3333'
    );
  });

  it('derives the host from the Expo dev server hostUri', () => {
    expect(resolveApiUrl({ hostUri: '192.168.1.10:8081' })).toBe('http://192.168.1.10:3333');
    expect(resolveApiUrl({ hostUri: '10.0.2.2:8081' })).toBe('http://10.0.2.2:3333');
    expect(resolveApiUrl({ hostUri: 'exp://192.168.1.10:8081' })).toBe(
      'http://192.168.1.10:3333'
    );
  });

  it('falls back to the Android emulator host loopback without a hostUri', () => {
    expect(resolveApiUrl({})).toBe(FALLBACK_API_URL);
    expect(resolveApiUrl()).toBe('http://10.0.2.2:3333');
    expect(resolveApiUrl({ hostUri: '' })).toBe('http://10.0.2.2:3333');
  });

  it('does not derive an API URL from an Expo tunnel host', () => {
    expect(resolveApiUrl({ hostUri: 'abc123.anonymous.bethehero.exp.direct:80' })).toBe(
      'http://10.0.2.2:3333'
    );
  });
});

describe('getApiUrl', () => {
  const original = process.env.EXPO_PUBLIC_API_URL;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = original;
    }
  });

  it('derives from Constants.expoConfig.hostUri by default', () => {
    delete process.env.EXPO_PUBLIC_API_URL;
    expect(getApiUrl()).toBe('http://192.168.1.10:3333');
  });

  it('uses EXPO_PUBLIC_API_URL when set', () => {
    process.env.EXPO_PUBLIC_API_URL = 'http://10.0.2.2:3333';
    expect(getApiUrl()).toBe('http://10.0.2.2:3333');
  });
});
