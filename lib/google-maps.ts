import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

let configured = false;

export function getGoogleMapsApiKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  return key || undefined;
}

/** Configure + load Google Maps libraries once for the browser session. */
export async function loadGoogleMaps() {
  const key = getGoogleMapsApiKey();
  if (!key) {
    throw new Error("Google Maps API key is not configured.");
  }

  if (!configured) {
    setOptions({
      key,
      v: "weekly",
      libraries: ["places", "geocoding", "marker"],
    });
    configured = true;
  }

  const [{ Map }, { Marker }, { Geocoder }, placesLib] = await Promise.all([
    importLibrary("maps"),
    importLibrary("marker"),
    importLibrary("geocoding"),
    importLibrary("places"),
  ]);

  return {
    Map,
    Marker,
    Geocoder,
    Autocomplete: placesLib.Autocomplete,
  };
}

export function cityFromGeocoderResult(result: google.maps.GeocoderResult): string {
  const components = result.address_components ?? [];

  const pick = (...types: string[]) =>
    components.find((c) => types.every((t) => c.types.includes(t)))?.long_name;

  return (
    pick("locality") ||
    pick("administrative_area_level_3") ||
    pick("administrative_area_level_2") ||
    pick("sublocality", "political") ||
    pick("administrative_area_level_1") ||
    result.formatted_address?.split(",")[0]?.trim() ||
    ""
  );
}
