export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function simulatedFetchDelay(): number {
  return 260 + Math.floor(Math.random() * 80);
}
