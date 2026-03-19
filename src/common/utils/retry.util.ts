export async function retry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; delayMs?: number; backoff?: boolean } = {},
): Promise<T> {
  const { retries = 3, delayMs = 200, backoff = true } = options;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }

      const wait = backoff ? delayMs * Math.pow(2, attempt) : delayMs;
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }

  throw new Error('Unexpected retry loop exit');
}
