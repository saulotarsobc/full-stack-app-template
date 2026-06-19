let inFlight = 0;

export function incrementInFlight(): void {
  inFlight++;
}

export function decrementInFlight(): void {
  inFlight = Math.max(0, inFlight - 1);
}

export function getInFlight(): number {
  return inFlight;
}
