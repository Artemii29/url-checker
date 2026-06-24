const HEAD_TIMEOUT_MS = 10_000;

function randomDelayMs(): number {
  return Math.floor(Math.random() * 10_001);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function checkUrlWithDelay(url: string): Promise<{
  httpStatus?: number;
  errorMessage?: string;
  success: boolean;
}> {
  await sleep(randomDelayMs());

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HEAD_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      redirect: 'follow',
    });

    const success = response.status >= 200 && response.status < 400;

    return {
      httpStatus: response.status,
      success,
      errorMessage: success ? undefined : `HTTP ${response.status}`,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown error during HEAD request';

    return {
      success: false,
      errorMessage: message,
    };
  } finally {
    clearTimeout(timeout);
  }
}
