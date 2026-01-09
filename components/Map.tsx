
import React from 'react';
import { Location } from '../types';
import { LocationMarkerIcon } from './icons/LocationMarkerIcon';

interface MapProps {
  location: Location | null;
  error: string | null;
}

export const Map: React.FC<MapProps> = ({ location, error }) => {
  return (
    <div className="relative w-full h-full bg-gray-800 overflow-hidden">
      <img
        src="https://picsum.photos/seed/map/1200/1200"
        alt="Map background"
        className="w-full h-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent"></div>
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
        {location ? (
          <>
            <LocationMarkerIcon className="w-16 h-16 text-cyan-400 drop-shadow-lg" />
            <h2 className="mt-4 text-2xl font-bold text-white">Location Detected</h2>
            <p className="mt-1 text-sm text-gray-400">
              Lat: {location.latitude.toFixed(4)}, Lon: {location.longitude.toFixed(4)}
            </p>
            <p className="mt-4 text-gray-300 max-w-sm">Ready to answer your location-based questions. Try asking "Find cafes near me".</p>
          </>
        ) : (
          <>
            <LocationMarkerIcon className="w-16 h-16 text-gray-600" />
            <h2 className="mt-4 text-2xl font-bold text-white">Location Unknown</h2>
            <p className="mt-1 text-sm text-red-400">{error || "Please enable location access to use map features."}</p>
          </>
        )}
      </div>
    </div>
  );
};
