import { ADS } from '@/config/ads';
import { Button } from '@/components/ui/Button';
import { useAdConsent } from '@/lib/consent';
import { Link } from 'react-router-dom';

/** Shown only when ads are enabled in the build. Nothing from an ad network loads before "Accept ads". */
export function ConsentBanner() {
  const { consent, set } = useAdConsent();
  if (!ADS.enabled || consent !== null) return null;
  return (
    <div role="dialog" aria-label="Advertising choices" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface p-4 shadow-pop sm:p-5">
      <div className="container-page flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-muted">
          We would like to show ads from Google AdSense, which may use cookies or similar technologies to personalise ads. The tools work the same either way.{' '}
          <Link to="/privacy-policy" className="font-medium text-brand underline">Read the Privacy Policy</Link>.
        </p>
        <div className="flex shrink-0 gap-3">
          <Button variant="secondary" onClick={() => set('denied')}>Reject ads</Button>
          <Button onClick={() => set('granted')}>Accept ads</Button>
        </div>
      </div>
    </div>
  );
}
