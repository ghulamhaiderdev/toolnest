import { useEffect, useMemo, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { createSystemInfoPdf, formatSystemInfoReport } from './report';

type InfoRow = { section: string; label: string; value: string };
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
    <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => { void getCompleteSystemInfo().then(setRows); }}>Refresh information</Button>{rows.length > 0 && <><CopyButton text={report} label="Copy report" /><Button variant="secondary" onClick={downloadReport} disabled={downloading}><Icon name="download" size={16} />{downloading ? 'Creating PDF…' : 'Download PDF'}</Button></>}</div>
    {downloadError && <Alert tone="error">{downloadError}</Alert>}
    {sections.map((section) => <section key={section} className="overflow-hidden rounded-2xl border border-line"><h2 className="bg-sunken px-4 py-3 font-bold text-ink">{section}</h2><dl className="divide-y divide-line">{rows.filter((row) => row.section === section).map((row) => <div key={row.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(12rem,1fr)_2fr] sm:gap-4"><dt className="text-sm text-muted">{row.label}</dt><dd className="break-words text-sm font-medium text-ink">{row.value}</dd></div>)}</dl></section>)}
    <section className="space-y-3 rounded-2xl border border-line p-4"><h2 className="font-bold text-ink">Optional public IP lookup</h2><p className="text-sm text-muted">Clicking the button sends a request to <a className="underline" href="https://www.ipify.org/" target="_blank" rel="noreferrer">ipify.org</a>, which can see your public IP address. Your IP is not sent unless you choose this lookup.</p><Button variant="secondary" onClick={checkPublicIp} disabled={checkingIp}>{checkingIp ? 'Checking…' : 'Check public IP'}</Button>{publicIp && <p className="font-mono text-sm text-ink" aria-live="polite">Public IP: {publicIp}</p>}{ipStatus && <p className="text-sm text-danger" role="alert">{ipStatus}</p>}</section>
    <Alert tone="info"><div className="space-y-2"><p>RAM is a coarse browser-provided estimate. Websites cannot read exact installed RAM or total/free disk space. Storage details above only describe space allocated to ToolNest in this browser. Browsers also do not expose a device’s MAC address or local network IP.</p><p>For exact figures, check your device settings: Windows: Settings → System → About or Storage; Mac: Apple menu → About This Mac or System Settings → General → Storage; iPhone/iPad: Settings → General → Storage; Android: Settings → About phone or Storage. Menu names vary by device.</p></div></Alert>
  </div>;
}
