export type LatLng = { lat: number; lng: number };

/** Great-circle distance between two points, in kilometers. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.asin(Math.sqrt(h));
}

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

export function formatDistance(km: number): string {
  if (!Number.isFinite(km) || km < 0) return "—";
  if (km < 1) {
    const meters = Math.max(1, Math.round(km * 1000));
    return `${meters} m`;
  }
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

export function googleMapsDirectionsUrl(dest: {
  lat?: number | null;
  lng?: number | null;
  label?: string | null;
}): string {
  if (dest.lat != null && dest.lng != null && Number.isFinite(dest.lat) && Number.isFinite(dest.lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`;
  }
  const q = (dest.label ?? "").trim();
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q || "cricket ground")}`;
}

export class GeolocationRequestError extends Error {
  code: "unsupported" | "denied" | "unavailable" | "timeout" | "unknown";

  constructor(code: GeolocationRequestError["code"], message: string) {
    super(message);
    this.name = "GeolocationRequestError";
    this.code = code;
  }
}

export type DetectedLocation = LatLng & { city: string | null };

function cityFromGeoFields(data: {
  city?: string | null;
  locality?: string | null;
  principalSubdivision?: string | null;
}): string | null {
  return data.city?.trim() || data.locality?.trim() || data.principalSubdivision?.trim() || null;
}

/** City-level location from the visitor IP. No GPS / Location Services. */
export async function lookupNetworkLocation(): Promise<DetectedLocation | null> {
  try {
    const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
    url.searchParams.set("localityLanguage", "en");
    const res = await fetch(url.toString());
    if (res.ok) {
      const data = (await res.json()) as {
        latitude?: number;
        longitude?: number;
        city?: string;
        locality?: string;
        principalSubdivision?: string;
      };
      if (Number.isFinite(data.latitude) && Number.isFinite(data.longitude)) {
        return {
          lat: data.latitude as number,
          lng: data.longitude as number,
          city: cityFromGeoFields(data),
        };
      }
    }
  } catch {
    // try backup
  }

  try {
    const res = await fetch("https://ipwho.is/");
    if (!res.ok) return null;
    const data = (await res.json()) as {
      success?: boolean;
      city?: string;
      region?: string;
      latitude?: number;
      longitude?: number;
    };
    if (data.success === false) return null;
    if (!Number.isFinite(data.latitude) || !Number.isFinite(data.longitude)) return null;
    return {
      lat: data.latitude as number,
      lng: data.longitude as number,
      city: data.city?.trim() || data.region?.trim() || null,
    };
  } catch {
    return null;
  }
}

/** City-level location without GPS (avoids macOS Core Location failures). */
export async function getBrowserLocation(_options?: { fresh?: boolean }): Promise<LatLng> {
  const ip = await lookupNetworkLocation();
  if (ip) return { lat: ip.lat, lng: ip.lng };

  throw new GeolocationRequestError(
    "unavailable",
    "Could not detect location automatically. Type your city instead."
  );
}

/** Reverse-geocode lat/lng to a short city/locality label (client-safe, no API key). */
export async function reverseGeocodeCity({ lat, lng }: LatLng): Promise<string | null> {
  try {
    const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
    url.searchParams.set("latitude", String(lat));
    url.searchParams.set("longitude", String(lng));
    url.searchParams.set("localityLanguage", "en");

    const res = await fetch(url.toString());
    if (!res.ok) return null;

    const data = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
    };

    return cityFromGeoFields(data);
  } catch {
    return null;
  }
}
