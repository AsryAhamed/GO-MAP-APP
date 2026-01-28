import { useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';

const MapEvents = ({ center, onMapClick }) => {
  const map = useMap();

  // Handle "FlyTo" animation when center changes (e.g., via search or geolocation)
  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom());
    }
  }, [center, map]);

  // Handle click events to drop pins
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });

  return null;
};

export default MapEvents;