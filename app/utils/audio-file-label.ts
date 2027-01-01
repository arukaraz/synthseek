const HZ_PER_KHZ = 1000;

export interface AudioFileQuality {
  format: string;
  lossless: boolean;
  bitrateKbps: number | null;
  bitsPerSample: number | null;
  sampleRate: number | null;
}

export interface AudioFileLabels {
  bitrate: (value: number) => string;
  sampling: (bits: number, khz: number) => string;
}

export function audioFileLabel(file: AudioFileQuality, labels: AudioFileLabels): string {
  const format = file.format.toUpperCase();
  if (file.lossless && file.bitsPerSample !== null && file.sampleRate !== null) {
    return `${format} · ${labels.sampling(file.bitsPerSample, file.sampleRate / HZ_PER_KHZ)}`;
  }
  return file.lossless || file.bitrateKbps === null ? format : `${format} · ${labels.bitrate(file.bitrateKbps)}`;
}
