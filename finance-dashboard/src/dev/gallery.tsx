// Entry for charts.html, a development page that shows every chart with sample data.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/theme/fonts';
import { ChartGallery } from './ChartGallery';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root is missing from charts.html');

createRoot(root).render(
  <StrictMode>
    <ChartGallery />
  </StrictMode>,
);
