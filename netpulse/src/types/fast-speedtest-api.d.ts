declare module 'fast-speedtest-api' {
  interface SpeedtestOptions {
    token: string;
    verbose?: boolean;
    timeout?: number;
    https?: boolean;
    url?: string;
    cacheTime?: number;
    urlCount?: number;
    bufferSize?: number;
    unit?: any;
  }

  interface SpeedtestResult {
    download: {
      bandwidth: number;
    };
    upload: {
      bandwidth: number;
    };
    ping: {
      latency: number;
      jitter: number;
    };
    server: {
      name: string;
      location: string;
      country?: string;
    };
    isp: string;
  }

  class FastSpeedtest {
    constructor(options: SpeedtestOptions);
  }

  namespace FastSpeedtest {
    const UNITS: {
      Mbps: number;
      Kbps: number;
      Bps: number;
    };
  }

  export = FastSpeedtest;
}
