import { Suspense, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getTool } from '@toolnest/shared';
import { ToolPage } from '@/components/tools/ToolPage';
import { toolComponents } from '@/tools/registry';
import { SITE } from '@/config/site';
import NotFound from './NotFound';
import { Loading } from '@/components/ui/Loading';

export default function ToolRoute() {
  const { slug = '' } = useParams();
  const tool = getTool(slug);
  const Component = toolComponents[slug];
  const lastTrackedSlug = useRef('');
  useEffect(() => {
    if (!tool || !Component || lastTrackedSlug.current === slug) return;
    lastTrackedSlug.current = slug;
    let referrerDomain = '';
    try {
      const source = new URL(document.referrer);
      if (source.hostname.toLowerCase() !== window.location.hostname.toLowerCase()) {
        referrerDomain = source.hostname.replace(/^www\./, '').slice(0, 253);
      }
    } catch {
      referrerDomain = '';
    }
    void fetch(`${SITE.apiUrl}/api/v1/analytics/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolSlug: slug, referrerDomain }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) console.warn(`ToolNest analytics event was not recorded (HTTP ${response.status}).`);
    }).catch((error: unknown) => {
      console.warn('ToolNest analytics event could not reach the API.', error);
    });
  }, [slug, tool, Component]);
  if (!tool || !Component) return <NotFound />;
  return (
    <ToolPage tool={tool}>
      <Suspense fallback={<Loading message={`Loading ${tool.name}`} compact />}>
        <Component />
      </Suspense>
    </ToolPage>
  );
}
