export type PingOptions = {
  /** Amount of time in milliseconds to wait before reporting a ping failure. */
  timeout?: number;
  /** iOS only. Size of the ICMP payload in bytes. */
  payloadSize?: number;
};

export type TrafficStats = {
  receivedNetworkSpeed: string;
  receivedNetworkTotal: string;
  sendNetworkSpeed: string;
  sendNetworkTotal: string;
};

type NativePingModule = {
  start(ipAddress: string, options?: PingOptions): Promise<number>;
  getTrafficStats(): Promise<TrafficStats>;
};

declare function require(moduleName: string): unknown;

const { NativeModules } = require('react-native') as {
  NativeModules: { RNReactNativePing: NativePingModule };
};
const RNReactNativePing = NativeModules.RNReactNativePing;

export default class Ping {
  /** Ping a host and return its round-trip time in milliseconds. */
  static async start(
    ipAddress: string,
    options?: PingOptions,
  ): Promise<number> {
    return RNReactNativePing.start(ipAddress, options);
  }

  /** Return current network traffic statistics. */
  static async getTrafficStats(): Promise<TrafficStats> {
    return RNReactNativePing.getTrafficStats();
  }
}
