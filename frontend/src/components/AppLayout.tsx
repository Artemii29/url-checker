import { useJobsStore } from '../store/jobs.store';
import { JobDetailsPanel } from './job-details/JobDetailsPanel';
import { JobCreateForm } from './jobs/JobCreateForm';
import { JobList } from './jobs/JobList';
import { ErrorAlert } from './ui/ErrorAlert';

export function AppLayout() {
  const error = useJobsStore((state) => state.error);
  const clearError = useJobsStore((state) => state.clearError);

  return (
    <div className="app">
      <header className="app__header">
        <h1>URL Checker</h1>
        <p>Асинхронная проверка списка URL</p>
      </header>

      {error && <ErrorAlert message={error} onClose={clearError} />}

      <main className="app__grid">
        <div className="app__column">
          <JobCreateForm />
          <JobList />
        </div>
        <div className="app__column">
          <JobDetailsPanel />
        </div>
      </main>
    </div>
  );
}
