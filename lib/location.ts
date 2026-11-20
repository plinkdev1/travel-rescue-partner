/**
 * Where this device is — asked for at the moment the person taps "share my
 * location", never in the background. In a browser this is the browser's own
 * permission prompt; the phone builds add the native permission flow.
 */
export function currentPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    const geolocation = typeof navigator !== "undefined" ? navigator.geolocation : undefined;
    if (!geolocation) return reject(new Error("geolocation unavailable"));
    geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      (cause) => reject(cause),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 15_000 },
    );
  });
}
