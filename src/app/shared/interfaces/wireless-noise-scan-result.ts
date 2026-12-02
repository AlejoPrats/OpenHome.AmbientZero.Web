export interface WirelessNoiseScanResult {
  activeUplinkChannel: number;
  currentAccessPointChannel: number;
  recommendedChannel: number;
  channels: ChannelNoise[];
}

export interface ChannelNoise {
  channel: number;
  rawNoise: number;
}
