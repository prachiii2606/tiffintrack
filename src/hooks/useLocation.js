import { useState, useEffect } from 'react';

export function useLocation() {
  const [location, setLocation] = useState({
    city: null,
    area: null,
    lat: null,
    lng: null,
    loading: true,
    error: null,
  });

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`
      );
      const data = await res.json();
      const addr = data.address || {};
      const city = addr.city || addr.town || addr.village || addr.county || 'Your City';
      const area = addr.suburb || addr.neighbourhood || addr.quarter || city;
      setLocation({ city, area, lat, lng, loading: false, error: null });
    } catch {
      setLocation(l => ({
        ...l, loading: false,
        error: 'Could not detect city',
        city: 'Your City', area: 'Your Area'
      }));
    }
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(l => ({
        ...l, loading: false,
        error: 'Geolocation not supported',
        city: 'Your City', area: 'Your Area'
      }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => reverseGeocode(pos.coords.latitude, pos.coords.longitude),
      () => setLocation(l => ({
        ...l, loading: false,
        error: 'Location access denied',
        city: 'Your City', area: 'Your Area'
      })),
      { timeout: 8000 }
    );
  }, []);

  const setManualCity = (city) => {
    setLocation(l => ({ ...l, city, area: city, loading: false, error: null }));
  };

  return { ...location, setManualCity };
}