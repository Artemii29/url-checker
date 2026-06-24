import type { CreateJobResponse, JobDetails, JobSummary } from '../types/job.types';

const API_BASE = '/api';

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string };
    return data.message ?? `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export async function createJob(urls: string[]): Promise<CreateJobResponse> {
  const response = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ urls }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<CreateJobResponse>;
}

export async function fetchJobs(): Promise<JobSummary[]> {
  const response = await fetch(`${API_BASE}/jobs`);

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<JobSummary[]>;
}

export async function fetchJobDetails(id: string): Promise<JobDetails> {
  const response = await fetch(`${API_BASE}/jobs/${id}`);

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<JobDetails>;
}

export async function cancelJob(id: string): Promise<JobDetails> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<JobDetails>;
}
