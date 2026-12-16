import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import { applyTheme } from './lib/theme';
import { ErrorBoundary } from './components/ErrorBoundary';
import { trackOpen } from './lib/analytics';

applyTheme();
trackOpen();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary><App /></ErrorBoundary>
  </StrictMode>,
);
