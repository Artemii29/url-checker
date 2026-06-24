import { useState, type FormEvent } from 'react';
import { useJobsStore } from '../../store/jobs.store';
import { Card, CardHeader } from '../ui/Card';
import { Spinner } from '../ui/Spinner';

const DEFAULT_URLS = `https://example.com
https://httpbin.org/status/200
https://httpbin.org/status/404`;

export function JobCreateForm() {
  const [urlsText, setUrlsText] = useState(DEFAULT_URLS);
  const createJobFromText = useJobsStore((state) => state.createJobFromText);
  const isCreating = useJobsStore((state) => state.isCreating);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void createJobFromText(urlsText);
  };

  return (
    <Card>
      <CardHeader title="Новая проверка" />
      <form className="form" onSubmit={handleSubmit}>
        <label className="form__label" htmlFor="urls">
          URL (по одному на строку)
        </label>
        <textarea
          id="urls"
          className="form__textarea"
          rows={6}
          value={urlsText}
          onChange={(event) => setUrlsText(event.target.value)}
          placeholder="https://example.com"
        />
        <button className="button button--primary" type="submit" disabled={isCreating}>
          {isCreating ? (
            <>
              <Spinner size="sm" /> Запуск...
            </>
          ) : (
            'Запустить проверку'
          )}
        </button>
      </form>
    </Card>
  );
}
