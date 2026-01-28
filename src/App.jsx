import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Locate, MapPin, Navigation, History, Trash2 } from 'lucide-react';
import L from 'leaflet';

// Components
import SearchBar from './components/SearchBar';
import MapEvents from './components/MapEvents';

// Fix for Leaflet's default icon not showing in Vite/Webpack
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: iconUrl,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const App = () => {
  // State
  const [position, setPosition] = useState([51.505, -0.09]); // Default: London
  const [markers, setMarkers] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);

  // Load saved places from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('savedPlaces');
    if (saved) setSavedPlaces(JSON.parse(saved));
  }, []);

  // Get User Location
  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const newPos = [latitude, longitude];
        setPosition(newPos);
        // Add a specialized marker for "Me"
        setMarkers((prev) => [...prev, { lat: latitude, lng: longitude, title: "My Location", id: Date.now() }]);
      },
      () => {
        setErrorMsg("Unable to retrieve your location.");
      }
    );
  };

  // Handle Map Click (Drop Pin)
  const handleMapClick = (latlng) => {
    const newMarker = {
      lat: latlng.lat,
      lng: latlng.lng,
      title: `Pinned Location`,
      id: Date.now(),
    };
    setMarkers((prev) => [...prev, newMarker]);
    setPosition([latlng.lat, latlng.lng]); // Optional: Center on click
  };

  // Handle Search Result
  const handleLocationSelect = (lat, lng, name) => {
    setPosition([lat, lng]);
    // eslint-disable-next-line react-hooks/purity
    const newMarker = { lat, lng, title: name, id: Date.now() };
    setMarkers((prev) => [...prev, newMarker]);
    savePlace(newMarker);
  };

  // Save to Local Storage
  const savePlace = (place) => {
    const updated = [...savedPlaces, place];
    setSavedPlaces(updated);
    localStorage.setItem('savedPlaces', JSON.stringify(updated));
  };

  // Clear History
  const clearHistory = () => {
    setSavedPlaces([]);
    localStorage.removeItem('savedPlaces');
    setMarkers([]);
  };

  return (
    <div className="flex flex-col h-screen md:flex-row bg-gray-100">
      
      {/* Sidebar / Overlay for Mobile */}
      <aside className="w-full md:w-1/3 lg:w-1/4 bg-white shadow-xl z-20 flex flex-col h-1/3 md:h-full">
        <div className="p-4 border-b bg-blue-600 text-white">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MapPin className="w-6 h-6" /> GeoMap Explorer
          </h1>
          <p className="text-blue-100 text-sm mt-1">Explore, Pin, and Save.</p>
        </div>

        <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1">
          {/* Controls */}
          <div className="flex gap-2">
            <button
              onClick={handleGeolocation}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition shadow-sm font-medium"
            >
              <Locate className="w-4 h-4" /> Locate Me
            </button>
            <button
              onClick={clearHistory}
              className="px-3 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
              title="Clear all markers"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {/* Current Coordinates Display */}
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm">
            <p className="font-semibold text-gray-500 mb-1">Current Center:</p>
            <div className="font-mono text-gray-800">
              Lat: {position[0].toFixed(4)} <br />
              Lng: {position[1].toFixed(4)}
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-100">
              {errorMsg}
            </div>
          )}

          {/* Saved Places List */}
          <div className="mt-2">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-3">
              <History className="w-4 h-4" /> History
            </h3>
            {savedPlaces.length === 0 ? (
              <p className="text-gray-400 text-sm italic">No saved places yet.</p>
            ) : (
              <ul className="space-y-2">
                {savedPlaces.map((place) => (
                  <li
                    key={place.id}
                    onClick={() => setPosition([place.lat, place.lng])}
                    className="p-3 bg-white border rounded-lg hover:shadow-md cursor-pointer transition flex items-start gap-2"
                  >
                    <Navigation className="w-4 h-4 text-blue-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-800 line-clamp-1">{place.title}</p>
                      <p className="text-xs text-gray-500">
                        {place.lat.toFixed(2)}, {place.lng.toFixed(2)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>

      {/* Main Map Area */}
      <main className="flex-1 relative h-2/3 md:h-full">
        
        {/* Floating Search Bar */}
        <div className="absolute top-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-[1000]">
           <SearchBar onLocationSelect={handleLocationSelect} />
        </div>

        <MapContainer
          center={position}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
          className="z-0"
        >
          {/* OpenStreetMap Tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Handle Map Events (Click, FlyTo) */}
          <MapEvents center={position} onMapClick={handleMapClick} />

          {/* Render Markers */}
          {markers.map((marker) => (
            <Marker key={marker.id} position={[marker.lat, marker.lng]}>
              <Popup>
                <div className="text-sm">
                  <strong className="block mb-1">{marker.title}</strong>
                  <span className="text-gray-500">{marker.lat.toFixed(4)}, {marker.lng.toFixed(4)}</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Optional: Simple Route Line (Polyline) between first two markers */}
          {markers.length >= 2 && (
            <Polyline
              positions={markers.slice(-2).map(m => [m.lat, m.lng])} // Connect last two
              color="blue"
              dashArray="5, 10"
            />
          )}
        </MapContainer>
      </main>
    </div>
  );
};

export default App;