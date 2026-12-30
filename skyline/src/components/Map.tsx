import { MapContainer, TileLayer, Marker, ZoomControl, useMap, useMapEvent } from 'react-leaflet'
import { icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { Coords } from '../types';
import { useLanguage } from '../i18n';
import { useEffect, useState } from 'react';
import { overlayTimestamp, type MapType } from '../lib/weatherMap';
import { useOnline } from '../lib/useOnline';
import MapLegend from './MapLegend';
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
    layer: MapType
    epoch: number
}

export default function Map ({ coords, onMapClick, layer, epoch } : Props) {
    const { language, text } = useLanguage();

    const timestamp = overlayTimestamp(epoch);
    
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
            <WeatherLayer key={`${layer}-${timestamp}`} layer={layer} timestamp={timestamp} />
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


function WeatherLayer({ layer, timestamp }: { layer: MapType; timestamp: string }) {
    const { text } = useLanguage();
    const online = useOnline();
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);

    // Skip intermediate frames when holding down an arrow key.
    useEffect(() => {
        if (!online || ready) return;
        const timer = window.setTimeout(() => setReady(true), 150);
        return () => window.clearTimeout(timer);
    }, [online, ready]);

    // Keep working tiles in place. Remount a failed overlay when the network returns.
    const showTiles = ready && (online || !failed);
    return (
        <>
            {showTiles && (
                <TileLayer
                    url={`https://weathermaps.weatherapi.com/${layer}/tiles/${timestamp}/{z}/{x}/{y}.png`}
                    maxNativeZoom={6}
                    opacity={0.45}
                    eventHandlers={{
                        loading: () => setFailed(false),
                        tileerror: () => setFailed(true),
                    }}
                />
            )}
            {failed || (!ready && !online)
                ? <p className="map-key" role="status">{text.layerUnavailable}</p>
                : <MapLegend mapType={layer} />}
        </>
    );
}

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
