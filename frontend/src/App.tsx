import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';
import { Loading } from '@/components/ui/Loading';

const Tools = lazy(() => import('@/pages/Tools'));
const Category = lazy(() => import('@/pages/Category'));
const ToolRoute = lazy(() => import('@/pages/ToolRoute'));
const Contact = lazy(() => import('@/pages/Contact'));
const About = lazy(() => import('@/pages/Info').then((m) => ({ default: m.About })));
const Privacy = lazy(() => import('@/pages/Info').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('@/pages/Info').then((m) => ({ default: m.Terms })));
const Disclaimer = lazy(() => import('@/pages/Info').then((m) => ({ default: m.Disclaimer })));
const Region = lazy(() => import('@/pages/Region'));
const Admin = lazy(() => import('@/pages/Admin'));

export default function App() {
  useEffect(() => {
    document.getElementById('app-loader')?.remove();
  }, []);

  return (
    <Suspense fallback={<Loading message="Loading ToolNest" />}>
      <Routes>
        <Route path="admin" element={<Admin />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tools" element={<Tools />} />
          <Route path="tools/:slug" element={<ToolRoute />} />
          <Route path="category/:id" element={<Category />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy-policy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="disclaimer" element={<Disclaimer />} />
          <Route path="europe" element={<Region />} />
          <Route path="pakistan" element={<Region />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
