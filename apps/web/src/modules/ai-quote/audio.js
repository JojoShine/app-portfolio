// 统一浏览器录音格式为单声道 16 kHz PCM，避免将 WebM 或 MP4 直接发给 ASR。
export async function wav(blob) {
  const ctx = new AudioContext();
  try {
    const source = await ctx.decodeAudioData(await blob.arrayBuffer());
    const length = Math.min(120 * 16000, Math.ceil(source.duration * 16000));
    const offline = new OfflineAudioContext(1, length, 16000);
    const track = offline.createBufferSource();
    track.buffer = source;
    track.connect(offline.destination);
    track.start();
    const pcm = (await offline.startRendering()).getChannelData(0);
    const view = new DataView(new ArrayBuffer(44 + length * 2));
    const label = (at, value) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    label(0, 'RIFF');
    view.setUint32(4, 36 + length * 2, true);
    label(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 16000, true);
    view.setUint32(28, 32000, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    label(36, 'data');
    view.setUint32(40, length * 2, true);
    pcm.forEach((value, i) => view.setInt16(44 + 2 * i, Math.max(-1, Math.min(1, value)) * 32767, true));
    return new Blob([view], { type: 'audio/wav' });
  } finally { await ctx.close(); }
}
