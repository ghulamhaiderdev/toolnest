import { Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { getTool } from '@toolnest/shared';
import { ToolPage } from '@/components/tools/ToolPage';
import { toolComponents } from '@/tools/registry';
import NotFound from './NotFound';
import { Loading } from '@/components/ui/Loading';

export default function ToolRoute() {
  const { slug = '' } = useParams();
  const tool = getTool(slug);
  const Component = toolComponents[slug];
  if (!tool || !Component) return <NotFound />;
  return (
    <ToolPage tool={tool}>
      <Suspense fallback={<Loading message={`Loading ${tool.name}`} compact />}>
        <Component />
      </Suspense>
    </ToolPage>
  );
}
