import { Link } from 'react-router-dom';
import { ADS } from '@/config/ads';
import { useAdConsent } from '@/lib/consent';

export function Footer() {
  const { reset } = useAdConsent();
  return (
    <footer className="mt-0 border-t border-white/10 bg-[#171e18] text-[#e5eadf]">
      <div className="container-page grid gap-8 py-9 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <Link to="/" className="text-lg font-extrabold tracking-tight">ToolNest<span className="text-[#d6f36b]">.</span></Link>
          <p className="mt-2 text-xs text-white/45">A little workbench for the everyday web.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-3 text-xs text-white/55">
          <Link to="/europe" className="hover:text-white">Europe tools</Link><Link to="/pakistan" className="hover:text-white">Pakistan tools</Link><Link to="/about" className="hover:text-white">About</Link><Link to="/contact" className="hover:text-white">Contact</Link><Link to="/privacy-policy" className="hover:text-white">Privacy</Link><Link to="/terms" className="hover:text-white">Terms</Link><Link to="/disclaimer" className="hover:text-white">Disclaimer</Link>
          {ADS.enabled && <button type="button" className="hover:text-white" onClick={reset}>Ad settings</button>}
        </nav>
        <span className="text-[11px] text-white/35 sm:col-span-2">© {new Date().getFullYear()} ToolNest · Results are estimates, not professional advice.</span>
      </div>
    </footer>
  );
}
