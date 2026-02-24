'use client';

import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

export interface MapLocation {
    id: string;
    latitude: number;
    longitude: number;
    title: string;
    description?: string;
}

interface FamilyMapProps {
    locations?: MapLocation[];
    selectable?: boolean;
    onLocationSelect?: (lat: number, lng: number) => void;
    defaultCenter?: [number, number];
    height?: string;
}

function LocationPicker({ onSelect }: { onSelect: (lat: number, lng: number) => void }): null {
    useMapEvents({
        click(e) {
            onSelect(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

export function FamilyMap({
    locations = [],
    selectable = false,
    onLocationSelect,
    defaultCenter = [14.0583, 108.2772], // Default to Vietnam
    height = '400px',
}: FamilyMapProps): ReactElement | null {
    const [isMounted, setIsMounted] = useState(false);
    const [selectedPos, setSelectedPos] = useState<[number, number] | null>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const handleSelect = (lat: number, lng: number) => {
        setSelectedPos([lat, lng]);
        if (onLocationSelect) {
            onLocationSelect(lat, lng);
        }
    };

    if (!isMounted) return <div style={{ height, background: '#f0f0f0' }} className="animate-pulse flex items-center justify-center rounded-md text-sm text-gray-500">Loading Map...</div>;

    return (
        <MapContainer center={defaultCenter} zoom={6} style={{ height, width: '100%', zIndex: 0 }} className="rounded-md shadow-sm border border-gray-200">
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {locations.map((loc) => (
                <Marker key={loc.id} position={[loc.latitude, loc.longitude]}>
                    <Popup>
                        <div className="text-sm font-medium">{loc.title}</div>
                        {loc.description && <div className="text-xs text-gray-500">{loc.description}</div>}
                    </Popup>
                </Marker>
            ))}

            {selectable && selectedPos && (
                <Marker position={selectedPos}>
                    <Popup>
                        <div className="text-xs">Selected Location</div>
                    </Popup>
                </Marker>
            )}

            {selectable && (
                <LocationPicker onSelect={handleSelect} />
            )}
        </MapContainer>
    );
}

export default FamilyMap;
