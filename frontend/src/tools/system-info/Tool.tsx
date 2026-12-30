import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { createSystemInfoPdf, formatSystemInfoReport } from './report';

type InfoRow = { section: string; label: string; value: string };
const SCREEN_PATTERNS = [
  { name: 'White', color: '#ffffff' },
  { name: 'Black', color: '#000000' },
  { name: 'Red', color: '#ff0000' },
  { name: 'Green', color: '#00ff00' },
  { name: 'Blue', color: '#0000ff' },
  { name: 'Cyan', color: '#00ffff' },
  { name: 'Magenta', color: '#ff00ff' },
  { name: 'Yellow', color: '#ffff00' },
  { name: 'Mid gray', color: '#808080' },
];
type ExtendedNavigator = Navigator & {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  maxTouchPoints?: number;
  userAgentData?: { brands?: Array<{ brand: string; version: string }>; mobile?: boolean; platform?: string };
  connection?: { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean };
};

function getSystemInfo(): InfoRow[] {
  const nav = navigator as ExtendedNavigator;
  const ua = navigator.userAgent;
  const brands = nav.userAgentData?.brands?.filter((brand) => !/not.?brand/i.test(brand.brand)).map((brand) => `${brand.brand} ${brand.version}`).join(', ');
  const browser = brands || (/Edg\//.test(ua) ? `Microsoft Edge ${ua.match(/Edg\/([\d.]+)/)?.[1] ?? ''}` : /Firefox\//.test(ua) ? `Mozilla Firefox ${ua.match(/Firefox\/([\d.]+)/)?.[1] ?? ''}` : /Chrome\//.test(ua) ? `Google Chrome ${ua.match(/Chrome\/([\d.]+)/)?.[1] ?? ''}` : /Safari\//.test(ua) ? `Safari ${ua.match(/Version\/([\d.]+)/)?.[1] ?? ''}` : 'Browser details are restricted or unrecognized');
  const platform = nav.userAgentData?.platform || navigator.platform || (/Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS / iPadOS' : /Win/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Not exposed by browser');
  const screenSize = `${screen.width} × ${screen.height} px`;
  const viewport = `${window.innerWidth} × ${window.innerHeight} px`;
  const connection = nav.connection;
  const value = (v: unknown) => v === undefined || v === null || v === '' ? 'Not exposed by this browser' : String(v);
  return [
    { section: 'Device and browser', label: 'Device class', value: nav.userAgentData?.mobile === true ? 'Mobile device' : nav.userAgentData?.mobile === false ? 'Desktop or tablet' : /Mobi|Android/i.test(ua) ? 'Likely mobile device' : 'Desktop or tablet (best guess)' },
    { section: 'Device and browser', label: 'Operating system', value: platform },
    { section: 'Device and browser', label: 'Browser', value: browser },
    { section: 'Device and browser', label: 'Browser language', value: navigator.language },
    { section: 'Device and browser', label: 'Preferred languages', value: navigator.languages?.join(', ') || navigator.language },
    { section: 'Device and browser', label: 'Time zone', value: Intl.DateTimeFormat().resolvedOptions().timeZone },
    { section: 'Display', label: 'Screen resolution', value: screenSize },
    { section: 'Display', label: 'Estimated device-pixel resolution', value: `${Math.round(screen.width * (window.devicePixelRatio || 1))} × ${Math.round(screen.height * (window.devicePixelRatio || 1))} px (estimate; browser zoom and display scaling may affect this)` },
    { section: 'Display', label: 'Available screen area', value: `${screen.availWidth} × ${screen.availHeight} px` },
    { section: 'Display', label: 'Browser viewport', value: viewport },
    { section: 'Display', label: 'Pixel ratio', value: `${window.devicePixelRatio || 1}×` },
    { section: 'Display', label: 'Color depth', value: `${screen.colorDepth}-bit` },
    { section: 'Hardware and browser capabilities', label: 'Logical processor threads', value: value(nav.hardwareConcurrency) },
    { section: 'Hardware and browser capabilities', label: 'Approximate device RAM', value: nav.deviceMemory ? `About ${nav.deviceMemory} GB (coarse estimate)` : 'Not exposed by this browser' },
    { section: 'Hardware and browser capabilities', label: 'Exact installed RAM', value: 'Not available to ordinary websites' },
    { section: 'Hardware and browser capabilities', label: 'Touch points', value: value(nav.maxTouchPoints) },
    { section: 'Hardware and browser capabilities', label: 'WebGPU', value: value('gpu' in navigator ? 'Available' : 'Not available') },
    { section: 'Hardware and browser capabilities', label: 'Cookies', value: navigator.cookieEnabled ? 'Enabled' : 'Disabled' },
    { section: 'Hardware and browser capabilities', label: 'Online status', value: navigator.onLine ? 'Online' : 'Offline' },
    { section: 'Network (browser estimate)', label: 'Connection type', value: value(connection?.effectiveType) },
    { section: 'Network (browser estimate)', label: 'Estimated downlink', value: connection?.downlink ? `About ${connection.downlink} Mbps` : 'Not exposed by this browser' },
    { section: 'Network (browser estimate)', label: 'Estimated round-trip time', value: connection?.rtt ? `About ${connection.rtt} ms` : 'Not exposed by this browser' },
    { section: 'Network (browser estimate)', label: 'Data saver', value: connection?.saveData === undefined ? 'Not exposed by this browser' : connection.saveData ? 'On' : 'Off' },
    { section: 'Network and privacy-restricted details', label: 'Local network IP address', value: 'Not exposed to ordinary websites by modern browsers' },
    { section: 'Network and privacy-restricted details', label: 'MAC address', value: 'Not exposed to websites; check device network settings or your router' },
    { section: 'Network and privacy-restricted details', label: 'Total device storage / free disk space', value: 'Not available to ordinary websites' },
  ];
}

function DeviceTests() {
  const [screenTest, setScreenTest] = useState(false);
  const [patternIndex, setPatternIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [micStarting, setMicStarting] = useState(false);
  const [micError, setMicError] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [speakerError, setSpeakerError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micContextRef = useRef<AudioContext | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    if (!screenTest) return;
    let elapsed = 0;
    const timer = window.setInterval(() => {
      elapsed += 1;
      if (elapsed >= 30) {
        window.clearInterval(timer);
        setScreenTest(false);
        setSecondsLeft(0);
        return;
      }
      setSecondsLeft(30 - elapsed);
      if (elapsed % 3 === 0) setPatternIndex(Math.floor(elapsed / 3) % SCREEN_PATTERNS.length);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screenTest]);

  useEffect(() => {
    if (videoRef.current && cameraStream) videoRef.current.srcObject = cameraStream;
  }, [cameraStream]);

  useEffect(() => {
    if (!micStream || !micAnalyserRef.current) return;
    const analyser = micAnalyserRef.current;
    const samples = new Uint8Array(analyser.fftSize);
    let frame = 0;
    let active = true;
    const readLevel = () => {
      if (!active) return;
      analyser.getByteTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, sample) => sum + ((sample - 128) / 128) ** 2, 0) / samples.length);
      setMicLevel(Math.min(100, Math.round(rms * 240)));
      frame = window.requestAnimationFrame(readLevel);
    };
    readLevel();
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      setMicLevel(0);
    };
  }, [micStream]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      micStreamRef.current?.getTracks().forEach((track) => track.stop());
      void micContextRef.current?.close();
    };
  }, []);

  const startCamera = async () => {
    setCameraStarting(true);
    setCameraError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not support camera access. Use HTTPS or localhost.');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      cameraStreamRef.current = stream;
      setCameraStream(stream);
    } catch (error) {
      if (!mountedRef.current) return;
      setCameraError(error instanceof Error ? `Camera unavailable: ${error.message}` : 'Camera permission was denied or no camera is available.');
    } finally {
      if (mountedRef.current) setCameraStarting(false);
    }
  };
  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraStream(null);
  };
  const startMicrophone = async () => {
    setMicStarting(true);
    setMicError('');
    let stream: MediaStream | null = null;
    let context: AudioContext | null = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not support microphone access. Use HTTPS or localhost.');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      context = new AudioContext();
      await context.resume();
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        await context.close();
        return;
      }
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      micStreamRef.current = stream;
      micAnalyserRef.current = analyser;
      micContextRef.current = context;
      setMicStream(stream);
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
      if (context && context.state !== 'closed') void context.close();
      if (!mountedRef.current) return;
      setMicError(error instanceof Error ? `Microphone unavailable: ${error.message}` : 'Microphone permission was denied or no microphone is available.');
    } finally {
      if (mountedRef.current) setMicStarting(false);
    }
  };
  const stopMicrophone = () => {
    micStreamRef.current?.getTracks().forEach((track) => track.stop());
    micStreamRef.current = null;
    micAnalyserRef.current = null;
    setMicStream(null);
    const context = micContextRef.current;
    micContextRef.current = null;
    if (context && context.state !== 'closed') void context.close();
  };
  const testSpeaker = async () => {
    setSpeakerError('');
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      await context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 440;
      gain.gain.value = 0.08;
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.6);
      oscillator.onended = () => { void context?.close(); };
    } catch (error) {
      if (context && context.state !== 'closed') void context.close();
      setSpeakerError(error instanceof Error ? `Speaker test unavailable: ${error.message}` : 'Audio playback is unavailable in this browser.');
    }
  };

  return <section className="space-y-4 rounded-2xl border border-line p-4">
    <div>
      <h2 className="font-bold text-ink">Screen, microphone, camera & speaker tests</h2>
      <p className="mt-1 text-sm text-muted">Tests run only when you start them. Camera and microphone need your permission and work on HTTPS or localhost; previews and audio-level checks stay in this browser.</p>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 rounded-xl bg-sunken p-4">
        <h3 className="font-semibold text-ink">Screen colors and pixel check</h3>
        <p className="text-sm text-muted">Cycles through nine solid colors for up to 30 seconds, then stops automatically. Look for stuck pixels; this is a visual check, not a hardware diagnosis.</p>
        <Button variant="secondary" onClick={() => { setPatternIndex(0); setSecondsLeft(30); setScreenTest(true); }} disabled={screenTest}>Start color check</Button>
      </div>
      <div className="space-y-2 rounded-xl bg-sunken p-4">
        <h3 className="font-semibold text-ink">Microphone</h3>
        <p className="text-sm text-muted">Speak to see the live input level. Audio is not recorded or uploaded.</p>
        {micStream
          ? <><div className="h-3 overflow-hidden rounded-full bg-line" role="meter" aria-label="Microphone input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={micLevel}><div className="h-full bg-ok transition-[width]" style={{ width: `${micLevel}%` }} /></div><p className="text-sm text-muted" aria-live="polite">Input level: {micLevel}%</p><Button variant="secondary" onClick={stopMicrophone}>Stop microphone</Button></>
          : <Button variant="secondary" onClick={() => { void startMicrophone(); }} disabled={micStarting}>{micStarting ? 'Starting microphone…' : 'Test microphone'}</Button>}
        {micError && <p className="text-sm text-danger" role="alert">{micError}</p>}
      </div>
      <div className="space-y-2 rounded-xl bg-sunken p-4">
        <h3 className="font-semibold text-ink">Camera</h3>
        <p className="text-sm text-muted">Shows a local preview only; nothing is recorded or uploaded.</p>
        {cameraStream
          ? <><video ref={videoRef} autoPlay muted playsInline className="max-h-56 w-full rounded-lg bg-black" /><Button variant="secondary" onClick={stopCamera}>Stop camera</Button></>
          : <Button variant="secondary" onClick={() => { void startCamera(); }} disabled={cameraStarting}>{cameraStarting ? 'Starting camera…' : 'Test camera'}</Button>}
        {cameraError && <p className="text-sm text-danger" role="alert">{cameraError}</p>}
      </div>
      <div className="space-y-2 rounded-xl bg-sunken p-4">
        <h3 className="font-semibold text-ink">Speaker / headphones</h3>
        <p className="text-sm text-muted">Plays a short, quiet 440 Hz tone. Lower your device volume first.</p>
        <Button variant="secondary" onClick={() => { void testSpeaker(); }}>Play test tone</Button>
        {speakerError && <p className="text-sm text-danger" role="alert">{speakerError}</p>}
      </div>
    </div>
    {screenTest && <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between p-4 text-white" style={{ backgroundColor: SCREEN_PATTERNS[patternIndex].color }}>
      <div className="flex w-full max-w-3xl items-center justify-between gap-2 rounded-xl bg-black/75 p-3 text-sm">
        <span aria-live="polite">{SCREEN_PATTERNS[patternIndex].name} · {secondsLeft}s left</span>
        <div className="flex gap-2">
          <Button className="min-h-10 px-3" variant="secondary" onClick={() => setPatternIndex((index) => (index + SCREEN_PATTERNS.length - 1) % SCREEN_PATTERNS.length)}>Previous</Button>
          <Button className="min-h-10 px-3" variant="secondary" onClick={() => setPatternIndex((index) => (index + 1) % SCREEN_PATTERNS.length)}>Next</Button>
          <Button className="min-h-10 px-3" variant="secondary" onClick={() => setScreenTest(false)}>Exit test</Button>
        </div>
      </div>
      <p className="rounded-lg bg-black/75 px-3 py-2 text-xs">Check briefly, then exit. This test cannot confirm or repair physical screen damage.</p>
    </div>}
  </section>;
}

function formatStorage(bytes: number | undefined): string {
  if (bytes === undefined || !Number.isFinite(bytes)) return 'Not exposed by this browser';
  const gib = bytes / (1024 ** 3);
  return gib >= 1 ? `About ${gib.toFixed(2)} GB` : `About ${(bytes / (1024 ** 2)).toFixed(0)} MB`;
}

async function getCompleteSystemInfo(): Promise<InfoRow[]> {
  const rows = getSystemInfo();
  try {
    const estimate = await navigator.storage?.estimate();
    if (!estimate) return rows;
    return [...rows,
      { section: 'Storage estimate', label: 'Storage used by ToolNest in this browser', value: formatStorage(estimate.usage) },
      { section: 'Storage estimate', label: 'Browser storage quota for ToolNest (not device capacity)', value: formatStorage(estimate.quota) },
    ];
  } catch { return rows; }
}

export default function SystemInfoTool() {
  const [rows, setRows] = useState<InfoRow[]>([]);
  const [publicIp, setPublicIp] = useState('');
  const [ipStatus, setIpStatus] = useState('');
  const [checkingIp, setCheckingIp] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  useEffect(() => {
    const update = () => {
      void getCompleteSystemInfo().then(setRows);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => { window.removeEventListener('resize', update); window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  const report = useMemo(() => formatSystemInfoReport(rows, publicIp), [rows, publicIp]);
  const sections = [...new Set(rows.map((row) => row.section))];
  const downloadReport = async () => {
    setDownloading(true);
    setDownloadError('');
    try {
      const bytes = await createSystemInfoPdf(rows, publicIp);
      const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `toolnest-system-info-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Could not create the System Checker PDF.', error);
      setDownloadError('The PDF could not be created. Please try again.');
    } finally {
      setDownloading(false);
    }
  };
  const checkPublicIp = async () => {
    setCheckingIp(true); setIpStatus(''); setPublicIp('');
    try {
      const response = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(10000), mode: 'cors' });
      if (!response.ok) throw new Error('The IP lookup service did not respond.');
      const data: unknown = await response.json();
      const ip = typeof data === 'object' && data !== null && 'ip' in data && typeof data.ip === 'string' ? data.ip : '';
      if (!ip) throw new Error('The service returned an unreadable response.');
      setPublicIp(ip);
    } catch { setIpStatus('Could not look up the public IP. Check your connection or privacy settings and try again.'); }
    finally { setCheckingIp(false); }
  };
  return <div className="space-y-5">
    <DeviceTests />
    <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => { void getCompleteSystemInfo().then(setRows); }}>Refresh information</Button>{rows.length > 0 && <><CopyButton text={report} label="Copy report" /><Button variant="secondary" onClick={downloadReport} disabled={downloading}><Icon name="download" size={16} />{downloading ? 'Creating PDF…' : 'Download PDF'}</Button></>}</div>
    {downloadError && <Alert tone="error">{downloadError}</Alert>}
    {sections.map((section) => <section key={section} className="overflow-hidden rounded-2xl border border-line"><h2 className="bg-sunken px-4 py-3 font-bold text-ink">{section}</h2><dl className="divide-y divide-line">{rows.filter((row) => row.section === section).map((row) => <div key={row.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(12rem,1fr)_2fr] sm:gap-4"><dt className="text-sm text-muted">{row.label}</dt><dd className="break-words text-sm font-medium text-ink">{row.value}</dd></div>)}</dl></section>)}
    <section className="space-y-3 rounded-2xl border border-line p-4"><h2 className="font-bold text-ink">Optional public IP lookup</h2><p className="text-sm text-muted">Clicking the button sends a request to <a className="underline" href="https://www.ipify.org/" target="_blank" rel="noreferrer">ipify.org</a>, which can see your public IP address. Your IP is not sent unless you choose this lookup. Browsers do not expose local IP configuration, gateway, DNS or MAC address to websites.</p><Button variant="secondary" onClick={checkPublicIp} disabled={checkingIp}>{checkingIp ? 'Checking…' : 'Check public IP'}</Button>{publicIp && <p className="font-mono text-sm text-ink" aria-live="polite">Public IP: {publicIp}</p>}{ipStatus && <p className="text-sm text-danger" role="alert">{ipStatus}</p>}</section>
  </div>;
}
