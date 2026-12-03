import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, Loader2, MapPin, AlertCircle } from 'lucide-react';

// Corrige ícones padrão do Leaflet em builds Vite
const markerIcon = L.divIcon({
  className: 'custom-brasa-pin',
  html: `<div style="width:28px;height:28px;border-radius:50%;background:#f5821f;border:3px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.6);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

interface LocationPickerProps {
  addressText: string;
  lat: number | null;
  lng: number | null;
  onLocationChange: (data: {
    addressText: string;
    lat: number | null;
    lng: number | null;
  }) => void;
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=pt-BR`
    );
    if (!res.ok) return '';
    const data = await res.json();
    const addr = data.address ?? {};
    const parts = [
      addr.road || addr.pedestrian || addr.suburb,
      addr.suburb || addr.neighbourhood,
      addr.city || addr.town || addr.village,
      addr.state,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : data.display_name || '';
  } catch {
    return '';
  }
}

export function LocationPicker({
  addressText,
  lat,
  lng,
  onLocationChange,
}: LocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const addressTextRef = useRef(addressText);
  const onLocationChangeRef = useRef(onLocationChange);

  useEffect(() => {
    addressTextRef.current = addressText;
    onLocationChangeRef.current = onLocationChange;
  }, [addressText, onLocationChange]);

  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Inicializa ou atualiza o mapa Leaflet quando há coordenadas
  useEffect(() => {
    if (lat == null || lng == null || !mapContainerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current).setView([lat, lng], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: markerIcon,
      }).addTo(map);

      marker.on('dragend', async () => {
        const pos = marker.getLatLng();
        const resolved = await reverseGeocode(pos.lat, pos.lng);
        onLocationChangeRef.current({
          addressText: resolved || addressTextRef.current,
          lat: pos.lat,
          lng: pos.lng,
        });
      });

      map.on('click', async (e: L.LeafletMouseEvent) => {
        marker.setLatLng(e.latlng);
        const resolved = await reverseGeocode(e.latlng.lat, e.latlng.lng);
        onLocationChangeRef.current({
          addressText: resolved || addressTextRef.current,
          lat: e.latlng.lat,
          lng: e.latlng.lng,
        });
      });

      mapRef.current = map;
      markerRef.current = marker;
    } else {
      mapRef.current.setView([lat, lng], mapRef.current.getZoom());
      markerRef.current?.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  const handleRequestLocation = () => {
    setGeoError(null);
    setPermissionDenied(false);

    if (!('geolocation' in navigator)) {
      setGeoError('Seu navegador não suporta geolocalização. Preencha o endereço manualmente.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const newLat = position.coords.latitude;
        const newLng = position.coords.longitude;
        const resolved = await reverseGeocode(newLat, newLng);
        onLocationChange({
          addressText: resolved || addressText,
          lat: newLat,
          lng: newLng,
        });
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setPermissionDenied(true);
          setGeoError(
            'Permissão de localização negada. Sem problemas! Preencha seu endereço manualmente abaixo.'
          );
        } else {
          setGeoError(
            'Não foi possível obter sua localização agora. Preencha o endereço manualmente.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
        <div className="flex items-start gap-2.5">
          <MapPin className="h-5 w-5 shrink-0 text-[#f5821f] mt-0.5" />
          <div className="text-xs text-zinc-300">
            <p className="font-semibold text-white">Localização para entrega</p>
            <p className="text-zinc-400">
              Autorize sua localização para preencher o endereço automaticamente ou digite abaixo.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRequestLocation}
          disabled={locating}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500/15 border border-orange-500/40 px-3.5 py-2 text-xs font-bold text-[#f5821f] hover:bg-orange-500/25 disabled:opacity-50"
        >
          {locating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Localizando...
            </>
          ) : (
            <>
              <Crosshair className="h-4 w-4" />
              Usar minha localização
            </>
          )}
        </button>
      </div>

      {geoError && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
            permissionDenied
              ? 'border-amber-500/40 bg-amber-950/30 text-amber-200'
              : 'border-red-500/40 bg-red-950/30 text-red-200'
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{geoError}</span>
        </div>
      )}

      {lat != null && lng != null && (
        <div className="space-y-1.5">
          <div
            ref={mapContainerRef}
            className="h-52 w-full overflow-hidden rounded-xl border border-zinc-800 z-0"
          />
          <p className="text-[11px] text-zinc-400">
            Arraste o marcador laranja ou toque no mapa para ajustar o ponto exato da entrega.
          </p>
        </div>
      )}
    </div>
  );
}
