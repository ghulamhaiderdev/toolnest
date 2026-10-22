import { Link } from 'react-router-dom';
import { ADS } from '@/config/ads';
import { useAdConsent } from '@/lib/consent';

export function Footer() {
  const { reset } = useAdConsent();
  return (
    <footer className="mt-0 bg-[#10231f] text-[#d7e9e5]">
      <div className="container-page flex min-h-[68px] flex-wrap items-center justify-between gap-4 py-4">
        <Link to="/" className="text-sm font-bold">ToolNest</Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#b8ccc7]">
          <Link to="/europe" className="hover:text-white">Europe tools</Link><Link to="/pakistan" className="hover:text-white">Pakistan tools</Link><Link to="/about" className="hover:text-white">About</Link><Link to="/contact" className="hover:text-white">Contact</Link><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link><Link to="/terms" className="hover:text-white">Terms</Link><Link to="/disclaimer" className="hover:text-white">Disclaimer</Link>
          {ADS.enabled && <button type="button" className="hover:text-white" onClick={reset}>Ad settings</button>}
        </nav>
        <span className="sr-only">© {new Date().getFullYear()} ToolNest. Results are estimates and not professional advice.</span>
      </div>
    </footer>
  );
}
