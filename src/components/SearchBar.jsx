import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import axios from 'axios';

const SearchBar = ({ onLocationSelect }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setResults([]);

    try {
      // Using OpenStreetMap Nominatim API (Free, no key required)
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
      );
      setResults(response.data);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectLocation = (lat, lon, displayName) => {
    onLocationSelect(parseFloat(lat), parseFloat(lon), displayName);
    setResults([]);
    setQuery('');
  };

  return (
    <div className="relative w-full max-w-md z-[1000]">
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          placeholder="Search city or place..."
          className="w-full p-3 pl-10 rounded-lg shadow-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Search className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
        <button
          type="submit"
          className="absolute right-2 top-2 bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
          disabled={loading}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
        </button>
      </form>

      {/* Search Results Dropdown */}
      {results.length > 0 && (
        <ul className="absolute w-full bg-white mt-2 rounded-lg shadow-xl max-h-60 overflow-y-auto border border-gray-100">
          {results.map((item) => (
            <li
              key={item.place_id}
              onClick={() => selectLocation(item.lat, item.lon, item.display_name)}
              className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 text-sm text-gray-700 transition-colors"
            >
              {item.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;