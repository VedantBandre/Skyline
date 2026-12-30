import { MapContainer, TileLayer, Marker, ZoomControl, useMap, useMapEvent } from 'react-leaflet'
import { icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { Coords } from '../types';
import { useLanguage } from '../i18n';
import { useEffect } from 'react';
import { MaptilerLayer } from '@maptiler/leaflet-maptilersdk';

const VITE_MAPTILER_API_KEY = import.meta.env.VITE_MAPTILER_API_KEY;

const locationMarker = icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    shadowSize: [41, 41],
});

type Props = {
    coords?: Coords
    onMapClick: (lat: number, lon: number) => void
    mapType: string
    now: number
}

export default function Map ({ coords, onMapClick, mapType, now } : Props) {
    const { language, text } = useLanguage();

    const timestamp = getWeatherApiTimestamp(now);
    
    return (
        <MapContainer
            center={coords ? [coords.lat, coords.lon] : [49.2333, 7]}
            zoom={6}
            zoomControl={false}
            className="skyline-map h-full w-full overflow-hidden rounded-lg"
        >
            <ZoomControl key={`zoom-${language}`} zoomInTitle={text.zoomIn} zoomOutTitle={text.zoomOut} />
            <MapInteraction onMapClick={onMapClick} coords={coords} />
            <MapTileLayer />
            <TileLayer
                key={`${mapType}-${timestamp}`}
                url={`https://weathermaps.weatherapi.com/${mapType}/tiles/${timestamp}/{z}/{x}/{y}.png`}
                opacity={0.45}
                crossOrigin={false}
            />
            {coords && <Marker key={language} position={[coords.lat, coords.lon]} icon={locationMarker} alt={text.locationMarker} />}
        </MapContainer>
    );
}


function MapInteraction({
    onMapClick,
    coords,
}: Pick<Props, "onMapClick" | "coords">) {
    const map = useMapEvent("click", ({ latlng }) => {
        const { lat, lng } = latlng.wrap();
        onMapClick(lat, lng);
    });

    const lat = coords?.lat;
    const lon = coords?.lon;
    useEffect(() => {
        if (lat !== undefined && lon !== undefined) map.panTo([lat, lon]);
    }, [map, lat, lon]);

    useEffect(() => {
        const observer = new ResizeObserver(() => map.invalidateSize());
        observer.observe(map.getContainer());
        return () => observer.disconnect();
    }, [map]);

    return null;
}


const getWeatherApiTimestamp = (time: number) => {
    const now = new Date(time);
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const day = String(now.getUTCDate()).padStart(2, '0');
    const hour = String(now.getUTCHours()).padStart(2, '0');

    return `${year}${month}${day}${hour}`;
};


function MapTileLayer() {
    const map = useMap()

    useEffect(() => {
        const tileLayer = new MaptilerLayer({
            style: "basic-dark",
            apiKey: VITE_MAPTILER_API_KEY,
        })
        tileLayer.addTo(map)

        return () => {
            map.removeLayer(tileLayer)
        }
    }, [map])

    return null
}
