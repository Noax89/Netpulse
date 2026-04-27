export interface NetworkStatus {
  online: boolean;
  ssid: string;
  ip: string;
  interface: string;
  lastChecked: string;
}

export interface WifiStatus {
  ssid: string;
  signal_dbm: number;
  quality: number;
  frequency: string;
  channel: number;
  security: string;
}

export interface SpeedData {
  download: string;
  upload: string;
}

export interface PingData {
  avg: number;
  min: number;
  max: number;
  packetLoss: string;
}

export interface LiveLatency {
  latency: number;
  timestamp: string;
}

export interface PortResult {
  open: boolean;
  responseTime: number;
  host: string;
  port: string;
}

export interface CurrentConnection extends WifiStatus {
  bssid: string;
  ip: string;
}

export interface NearbyNetwork extends WifiStatus {
  bssid?: string; // Optional for nearby
}
