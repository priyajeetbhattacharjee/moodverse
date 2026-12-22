/**
 * MindCare - Location Service
 * Requests browser geolocation ONLY upon explicit user action inside Panic Support.
 * Never tracks background/continuous location.
 */

class LocationService {
  /**
   * Requests single-shot GPS coordinates with user permission
   */
  async getCurrentLocation() {
    if (!('geolocation' in navigator)) {
      return {
        success: false,
        error: 'Geolocation is not supported by your browser.'
      };
    }

    return new Promise((resolve) => {
      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(6);
          const lng = position.coords.longitude.toFixed(6);
          const accuracy = Math.round(position.coords.accuracy);
          const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;

          resolve({
            success: true,
            coords: {
              latitude: lat,
              longitude: lng,
              accuracy: accuracy
            },
            mapsUrl,
            timestamp: new Date(position.timestamp).toISOString()
          });
        },
        (error) => {
          let errorMsg = 'Could not obtain location.';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMsg = 'Location permission was denied. You can still send a panic alert without GPS.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMsg = 'Location information is currently unavailable on this device.';
              break;
            case error.TIMEOUT:
              errorMsg = 'Location request timed out. Please check device GPS or try again.';
              break;
          }
          resolve({
            success: false,
            error: errorMsg
          });
        },
        options
      );
    });
  }
}

export const locationService = new LocationService();
