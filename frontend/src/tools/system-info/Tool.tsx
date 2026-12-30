import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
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
type ScreenTestMode = 'colors' | 'touch' | null;
type CameraFacingMode = 'user' | 'environment';
type TouchProgress = { top: boolean; right: boolean; bottom: boolean; left: boolean; horizontal: boolean; vertical: boolean };

function createTouchProgress(): TouchProgress {
  return { top: false, right: false, bottom: false, left: false, horizontal: false, vertical: false };
}

function drawTouchGuides(canvas: HTMLCanvasElement) {
  const bounds = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  const context = canvas.getContext('2d');
  if (!context) return;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, bounds.width, bounds.height);
  context.strokeStyle = '#4b514a';
  context.lineWidth = 1;
  context.setLineDash([8, 8]);
  context.strokeRect(22, 22, bounds.width - 44, bounds.height - 44);
  context.beginPath();
  context.moveTo(22, bounds.height / 2);
  context.lineTo(bounds.width - 22, bounds.height / 2);
  context.moveTo(bounds.width / 2, 22);
  context.lineTo(bounds.width / 2, bounds.height - 22);
  context.stroke();
  context.setLineDash([]);
}

type DeviceTestCardProps = {
  icon: string;
  iconClassName: string;
  category: string;
  title: string;
  badge: string;
  description: string;
  artwork: ReactNode;
  artworkClassName: string;
  children: ReactNode;
};

function DeviceTestCard({ icon, iconClassName, category, title, badge, description, artwork, artworkClassName, children }: DeviceTestCardProps) {
  return (
    <article className="group flex min-w-0 flex-col gap-3.5 rounded-2xl border border-line bg-gradient-to-br from-surface via-surface to-sunken/60 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-card sm:p-5">
      <div className="flex items-start gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconClassName}`}>
          <Icon name={icon} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{category}</p>
          <h3 className="mt-0.5 break-words font-bold leading-5 text-ink">{title}</h3>
          <span className="mt-2 inline-flex max-w-full rounded-full border border-line bg-surface px-2 py-1 text-[9px] font-bold uppercase leading-3 tracking-wide text-muted sm:hidden">{badge}</span>
        </div>
        <span className="hidden shrink-0 whitespace-nowrap rounded-full border border-line bg-surface px-2 py-1 text-center text-[9px] font-bold uppercase leading-3 tracking-wide text-muted sm:inline-flex">{badge}</span>
      </div>
      <p className="min-h-10 text-sm leading-5 text-muted">{description}</p>
      <div aria-hidden="true" className={`flex min-h-12 items-center justify-center overflow-hidden rounded-xl px-3 py-2 ${artworkClassName}`}>
        {artwork}
      </div>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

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
  const [screenTestMode, setScreenTestMode] = useState<ScreenTestMode>(null);
  const [patternIndex, setPatternIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [fullscreenError, setFullscreenError] = useState('');
  const [touchProgress, setTouchProgress] = useState<TouchProgress>(createTouchProgress);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameraTestOpen, setCameraTestOpen] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<CameraFacingMode>('user');
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [micStarting, setMicStarting] = useState(false);
  const [micError, setMicError] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [speakerError, setSpeakerError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenVideoRef = useRef<HTMLVideoElement>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const micContextRef = useRef<AudioContext | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const touchCanvasRef = useRef<HTMLCanvasElement>(null);
  const touchGestureRef = useRef<{ minX: number; maxX: number; minY: number; maxY: number } | null>(null);

  const stopScreenTest = useCallback(() => {
    setScreenTestMode(null);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => setFullscreenError('Could not exit fullscreen. Press Escape to return to the page.'));
  }, []);
  const startScreenTest = (mode: Exclude<ScreenTestMode, null>) => {
    setFullscreenError('');
    setSecondsLeft(mode === 'colors' ? 30 : 60);
    setPatternIndex(0);
    setTouchProgress(createTouchProgress());
    setScreenTestMode(mode);
    if (document.fullscreenElement) return;
    if (!document.documentElement.requestFullscreen) {
      setFullscreenError('Fullscreen is not supported here; the test will run in the browser view.');
      return;
    }
    void document.documentElement.requestFullscreen().catch(() => {
      setFullscreenError('Fullscreen was blocked; the test will run in the browser view.');
    });
  };

  useEffect(() => {
    if (!screenTestMode) return;
    let elapsed = 0;
    const duration = screenTestMode === 'colors' ? 30 : 60;
    const timer = window.setInterval(() => {
      elapsed += 1;
      if (elapsed >= duration) {
        window.clearInterval(timer);
        stopScreenTest();
        setSecondsLeft(0);
        return;
      }
      setSecondsLeft(duration - elapsed);
      if (screenTestMode === 'colors' && elapsed % 3 === 0) setPatternIndex(Math.floor(elapsed / 3) % SCREEN_PATTERNS.length);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screenTestMode, stopScreenTest]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setScreenTestMode(null);
        if (cameraTestOpen) {
          cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
          cameraStreamRef.current = null;
          setCameraStream(null);
          setCameraTestOpen(false);
        }
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [cameraTestOpen]);

  useEffect(() => {
    if (screenTestMode !== 'touch' || !touchCanvasRef.current) return;
    const canvas = touchCanvasRef.current;
    const resize = () => drawTouchGuides(canvas);
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [screenTestMode]);

  const updateTouchPoint = (event: ReactPointerEvent<HTMLCanvasElement>, start = false) => {
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const context = canvas.getContext('2d');
    if (start) {
      touchGestureRef.current = { minX: x, maxX: x, minY: y, maxY: y };
      context?.beginPath();
      context?.moveTo(x, y);
      context?.setLineDash([]);
      return;
    }
    const gesture = touchGestureRef.current;
    if (!gesture) return;
    gesture.minX = Math.min(gesture.minX, x);
    gesture.maxX = Math.max(gesture.maxX, x);
    gesture.minY = Math.min(gesture.minY, y);
    gesture.maxY = Math.max(gesture.maxY, y);
    if (context) {
      context.strokeStyle = '#b8e14e';
      context.lineWidth = 4;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.lineTo(x, y);
      context.stroke();
    }
    const edge = Math.min(36, Math.min(bounds.width, bounds.height) * 0.08);
    const centerX = bounds.width / 2;
    const centerY = bounds.height / 2;
    setTouchProgress((previous) => ({
      top: previous.top || y <= edge,
      right: previous.right || x >= bounds.width - edge,
      bottom: previous.bottom || y >= bounds.height - edge,
      left: previous.left || x <= edge,
      horizontal: previous.horizontal || (
        Math.abs(y - centerY) <= bounds.height * 0.08 &&
        gesture.minX <= bounds.width * 0.2 &&
        gesture.maxX >= bounds.width * 0.8
      ),
      vertical: previous.vertical || (
        Math.abs(x - centerX) <= bounds.width * 0.08 &&
        gesture.minY <= bounds.height * 0.2 &&
        gesture.maxY >= bounds.height * 0.8
      ),
    }));
  };

  useEffect(() => {
    if (videoRef.current && cameraStream) videoRef.current.srcObject = cameraStream;
    if (fullscreenVideoRef.current && cameraStream) fullscreenVideoRef.current.srcObject = cameraStream;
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

  const startCamera = async (facingMode: CameraFacingMode = cameraFacingMode) => {
    setCameraStarting(true);
    setCameraError('');
    setCameraTestOpen(true);
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {
        if (mountedRef.current) setCameraError('Fullscreen is unavailable; camera preview will use the browser window.');
      });
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not support camera access. Use HTTPS or localhost.');
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
      setCameraStream(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode } },
        audio: false,
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const actualFacingMode = stream.getVideoTracks()[0]?.getSettings().facingMode;
      if (actualFacingMode && actualFacingMode !== facingMode) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error(`The requested ${facingMode === 'user' ? 'front' : 'back'} camera is not available on this device.`);
      }
      cameraStreamRef.current = stream;
      setCameraStream(stream);
      setCameraFacingMode(facingMode);
    } catch (error) {
      if (!mountedRef.current) return;
      setCameraError(error instanceof Error ? `Camera unavailable: ${error.message}` : 'Camera permission was denied or no camera is available.');
      setCameraTestOpen(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => setCameraError('Camera unavailable. Press Escape to leave fullscreen.'));
    } finally {
      if (mountedRef.current) setCameraStarting(false);
    }
  };
  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setCameraStream(null);
    setCameraTestOpen(false);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => setCameraError('Press Escape to leave fullscreen.'));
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
  const testSpeaker = async (volume: 'low' | 'high') => {
    setSpeakerError('');
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      await context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const notes = [523.25, 659.25, 783.99, 659.25];
      const startAt = context.currentTime + 0.02;
      const peakGain = volume === 'low' ? 0.035 : 0.1;
      gain.gain.setValueAtTime(0, context.currentTime);
      notes.forEach((frequency, index) => {
        const noteStart = startAt + index * 0.22;
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(peakGain, noteStart + 0.025);
        gain.gain.setValueAtTime(peakGain, noteStart + 0.16);
        gain.gain.linearRampToValueAtTime(0, noteStart + 0.21);
      });
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(startAt + notes.length * 0.22);
      oscillator.onended = () => { void context?.close(); };
    } catch (error) {
      if (context && context.state !== 'closed') void context.close();
      setSpeakerError(error instanceof Error ? `Speaker test unavailable: ${error.message}` : 'Audio playback is unavailable in this browser.');
    }
  };

  return <section className="overflow-hidden rounded-3xl border border-line/80 bg-surface shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-gradient-to-r from-brand-soft/70 via-surface to-sunken/60 px-4 py-4 sm:px-5">
      <div>
        <h2 className="text-lg font-bold text-ink">Device test center</h2>
        <p className="mt-1 text-sm text-muted">Run a quick check on this device. Nothing starts until you choose a test.</p>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-ok/20 bg-ok-soft px-3 py-1.5 text-xs font-semibold text-ok">
        <Icon name="shield" size={14} /> Private by default
      </span>
    </div>
    <div className="grid items-stretch gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-4">
      <DeviceTestCard
        icon="display"
        iconClassName="bg-brand-soft text-brand"
        category="01 · DISPLAY"
        title="Screen colors"
        badge="30 sec · fullscreen"
        description="Check nine colors for stuck pixels. This visual test does not diagnose or repair hardware."
        artworkClassName="bg-brand-soft/40"
        artwork={<div className="flex w-full gap-1.5">{SCREEN_PATTERNS.map((pattern) => <span key={pattern.name} title={pattern.name} className="h-3 flex-1 rounded-full border border-black/10" style={{ backgroundColor: pattern.color }} />)}</div>}
      >
        <Button variant="primary" className="w-full" onClick={() => startScreenTest('colors')} disabled={screenTestMode !== null || cameraTestOpen}>Start color check</Button>
      </DeviceTestCard>
      <DeviceTestCard
        icon="touch"
        iconClassName="bg-accent/25 text-ink"
        category="02 · TOUCH"
        title="Touch screen"
        badge="6 touch zones"
        description="Swipe all four edges, then trace the horizontal and vertical center lines."
        artworkClassName="bg-accent/10 text-ink"
        artwork={<svg viewBox="0 0 180 42" className="h-8 w-full" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="8" y="4" width="164" height="34" rx="5" strokeDasharray="4 4" /><path d="M8 21h164M90 4v34" /><circle cx="8" cy="4" r="2" fill="currentColor" /><circle cx="172" cy="4" r="2" fill="currentColor" /><circle cx="8" cy="38" r="2" fill="currentColor" /><circle cx="172" cy="38" r="2" fill="currentColor" /></svg>}
      >
        <Button variant="primary" className="w-full" onClick={() => startScreenTest('touch')} disabled={screenTestMode !== null || cameraTestOpen}>Start touch check</Button>
      </DeviceTestCard>
      <DeviceTestCard
        icon="microphone"
        iconClassName="bg-ok-soft text-ok"
        category="03 · INPUT"
        title="Microphone"
        badge={micStream ? 'Listening' : 'Permission needed'}
        description="Speak to see the input meter. Audio is not recorded or uploaded."
        artworkClassName="bg-ok-soft/40"
        artwork={<div className="flex w-full items-center justify-between gap-3"><span className="text-xs font-medium text-ok">{micStream ? 'Input signal' : 'Ready to listen'}</span><div className="flex h-7 items-center gap-1">{[8, 14, 20, 12, 24, 16, 9, 18, 11, 22, 13, 7].map((height, index) => <span key={index} className={`w-1 rounded-full ${micStream ? 'bg-ok' : 'bg-ok/35'}`} style={{ height }} />)}</div></div>}
      >
        {micStream
          ? <div className="space-y-2"><div className="h-2.5 overflow-hidden rounded-full bg-line" role="meter" aria-label="Microphone input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={micLevel}><div className="h-full rounded-full bg-ok transition-[width]" style={{ width: `${micLevel}%` }} /></div><div className="flex items-center justify-between text-xs"><p className="font-medium text-ok" aria-live="polite">Input level: {micLevel}%</p><Button variant="secondary" className="min-h-9 px-3" onClick={stopMicrophone}>Stop test</Button></div></div>
          : <Button variant="primary" className="w-full" onClick={() => { void startMicrophone(); }} disabled={micStarting}>{micStarting ? 'Starting microphone…' : 'Test microphone'}</Button>}
        {micError && <p className="mt-2 text-sm text-danger" role="alert">{micError}</p>}
      </DeviceTestCard>
      <DeviceTestCard
        icon="camera"
        iconClassName="bg-sunken text-brand"
        category="04 · CAMERA"
        title="Camera"
        badge={cameraStarting ? 'Starting…' : cameraStream ? `${cameraFacingMode === 'user' ? 'Front' : 'Back'} live` : 'Permission needed'}
        description="Preview stays on this device. Nothing is recorded or uploaded."
        artworkClassName="bg-sunken/70"
        artwork={cameraStream
          ? <video ref={videoRef} autoPlay muted playsInline aria-label="Local camera preview" className="aspect-[3/1] w-full rounded-lg bg-black object-contain" />
          : <div className="flex items-center gap-2 text-xs font-medium text-muted"><Icon name="camera" size={15} />Your camera preview will appear here</div>}
      >
        {cameraStream
          ? <Button variant="secondary" className="w-full" onClick={stopCamera}>Exit camera test</Button>
          : <Button variant="primary" className="w-full" onClick={() => { void startCamera('user'); }} disabled={cameraStarting || screenTestMode !== null}>{cameraStarting ? 'Starting camera…' : 'Test front / back camera'}</Button>}
        {cameraError && <p className="mt-2 text-sm text-danger" role="alert">{cameraError}</p>}
      </DeviceTestCard>
      <DeviceTestCard
        icon="speaker"
        iconClassName="bg-warn-soft text-warn"
        category="05 · OUTPUT"
        title="Speaker / headphones"
        badge="4-note chime"
        description="Compare two short chimes. Start low; raise device volume carefully before trying high."
        artworkClassName="bg-warn-soft/40 text-warn"
        artwork={<div className="flex w-full items-center justify-between gap-3"><span className="text-xs font-medium">Audio output</span><div className="flex h-7 items-center gap-1">{[10, 17, 24, 14, 20, 11].map((height, index) => <span key={index} className="w-1 rounded-full bg-current opacity-70" style={{ height }} />)}</div></div>}
      >
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" className="w-full px-2 text-xs sm:text-sm" onClick={() => { void testSpeaker('low'); }}><Icon name="speaker" size={15} />Low sound</Button>
          <Button variant="primary" className="w-full px-2 text-xs sm:text-sm" onClick={() => { void testSpeaker('high'); }}><Icon name="speaker" size={15} />Higher sound</Button>
        </div>
        {speakerError && <p className="mt-2 text-sm text-danger" role="alert">{speakerError}</p>}
      </DeviceTestCard>
    </div>
    {cameraTestOpen && <div className="fixed inset-0 z-[110] flex flex-col bg-[#101210] text-white" role="dialog" aria-modal="true" aria-label="Fullscreen camera test">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-black/70 p-3 sm:px-5">
        <div>
          <p className="text-sm font-bold">Camera test · {cameraFacingMode === 'user' ? 'Front camera' : 'Back camera'}</p>
          <p className="text-xs text-white/70">Live preview stays on your device. Nothing is recorded or uploaded.</p>
        </div>
        <Button variant="secondary" className="min-h-10 px-4" onClick={stopCamera}>Exit camera test</Button>
      </header>
      <div className="flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6">
        {cameraStream
          ? <video ref={fullscreenVideoRef} autoPlay muted playsInline aria-label={`${cameraFacingMode === 'user' ? 'Front' : 'Back'} camera fullscreen preview`} className="h-full max-h-[75dvh] w-full rounded-2xl bg-black object-contain" />
          : <div className="flex flex-col items-center gap-3 text-center text-sm text-white/75"><Icon name="camera" size={36} />{cameraStarting ? 'Waiting for camera permission…' : cameraError || 'Camera preview is unavailable.'}</div>}
      </div>
      <footer className="space-y-3 border-t border-white/15 bg-black/70 p-3 sm:px-5">
        <p className="text-center text-xs text-white/70">Check both available cameras. If this device has no rear camera, its browser may report that the back camera is unavailable.</p>
        <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2">
          <Button variant={cameraFacingMode === 'user' ? 'primary' : 'secondary'} className="w-full" disabled={cameraStarting || cameraFacingMode === 'user'} onClick={() => { void startCamera('user'); }}>Front camera</Button>
          <Button variant={cameraFacingMode === 'environment' ? 'primary' : 'secondary'} className="w-full" disabled={cameraStarting || cameraFacingMode === 'environment'} onClick={() => { void startCamera('environment'); }}>Back camera</Button>
        </div>
      </footer>
    </div>}
    {screenTestMode && <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden p-2 text-white sm:p-3" style={{ backgroundColor: screenTestMode === 'colors' ? SCREEN_PATTERNS[patternIndex].color : '#101210' }}>
      {screenTestMode === 'touch' && <canvas
        ref={touchCanvasRef}
        aria-label="Touch screen drawing area"
        className="absolute inset-0 h-full w-full touch-none"
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); updateTouchPoint(event, true); }}
        onPointerMove={(event) => updateTouchPoint(event)}
        onPointerUp={() => { touchGestureRef.current = null; }}
        onPointerCancel={() => { touchGestureRef.current = null; }}
      />}
      <div className="pointer-events-none relative z-10 flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-xl bg-black/80 p-2.5 text-sm sm:p-3">
        <span className="w-full text-center sm:w-auto sm:text-left" aria-live="polite">{screenTestMode === 'colors' ? `${SCREEN_PATTERNS[patternIndex].name} · ${secondsLeft}s left` : `Touch test · ${secondsLeft}s left`}</span>
        <div className="pointer-events-auto flex w-full justify-center gap-2 sm:w-auto">
          {screenTestMode === 'colors' && <>
            <Button className="min-h-11 flex-1 px-3 text-xs sm:flex-none sm:text-sm" variant="secondary" onClick={() => setPatternIndex((index) => (index + SCREEN_PATTERNS.length - 1) % SCREEN_PATTERNS.length)}>Previous</Button>
            <Button className="min-h-11 flex-1 px-3 text-xs sm:flex-none sm:text-sm" variant="secondary" onClick={() => setPatternIndex((index) => (index + 1) % SCREEN_PATTERNS.length)}>Next</Button>
          </>}
          <Button className="min-h-11 flex-1 px-3 text-xs sm:flex-none sm:text-sm" variant="secondary" onClick={stopScreenTest}>Exit test</Button>
        </div>
      </div>
      {screenTestMode === 'touch' ? <div className="pointer-events-none relative z-10 w-full max-w-3xl space-y-2 rounded-xl bg-black/80 p-3 text-center text-xs">
        <p>Swipe the four borders, then trace across each dashed center line.</p>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1" aria-live="polite">
          {([['top', 'Top'], ['right', 'Right'], ['bottom', 'Bottom'], ['left', 'Left'], ['horizontal', 'Horizontal center'], ['vertical', 'Vertical center']] as const).map(([key, label]) => <span key={key} className={touchProgress[key] ? 'text-accent' : 'text-white'}>{touchProgress[key] ? '✓ ' : '○ '}{label}</span>)}
        </div>
      </div> : <p className="relative z-10 rounded-lg bg-black/75 px-3 py-2 text-xs">Check briefly, then exit. This test cannot confirm or repair physical screen damage.</p>}
    </div>}
    {fullscreenError && <p className="text-sm text-warn" role="status">{fullscreenError}</p>}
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
