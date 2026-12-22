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
        reasonCode: 'unsupported',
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
          let reasonCode = 'position_unavailable';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              reasonCode = 'permission_denied';
              errorMsg = 'Location permission was denied. Alert will continue without a map link.';
              break;
            case error.POSITION_UNAVAILABLE:
              reasonCode = 'position_unavailable';
              errorMsg = 'Location information is currently unavailable on this device.';
              break;
            case error.TIMEOUT:
              reasonCode = 'timeout';
              errorMsg = 'Location request timed out. Alert will continue without a map link.';
              break;
          }
          resolve({
            success: false,
            reasonCode,
            error: errorMsg
          });
        },
        options
      );
    });
  }
}

export const locationService = new LocationService();
