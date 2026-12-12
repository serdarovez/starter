/**
 * Backend address on the laptop that serves the app in development.
 * Expo Go loads the app from `hostUri` (e.g. "192.168.0.10:8081"); the backend runs on the same laptop.
 * Returns '' for tunnels (the backend is not behind them) or when there is no host.
 */
export function apiUrlFromHostUri(hostUri: string | undefined, port: string): string {
  if (!hostUri) return '';
  const hostPort = hostUri.replace(/^[a-z]+:\/\//i, '').split('/')[0];
  const host = hostPort.startsWith('[') ? hostPort.slice(0, hostPort.indexOf(']') + 1) : hostPort.replace(/:\d+$/, '');
  if (!host || host.endsWith('.exp.direct') || host.includes('ngrok')) return '';
  return `http://${host}:${port}`;
}
