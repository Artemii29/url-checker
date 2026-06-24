import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppLayout } from './components/AppLayout';
import { useInitialJobsLoad, useJobPolling } from './hooks/useJobPolling';
import './index.css';

function App() {
  useInitialJobsLoad();
  useJobPolling();

  return <AppLayout />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
