import { useId, useEffect, useCallback, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import dayjs from 'dayjs';
import maplibregl from 'maplibre-gl';

import { map } from './core/MapView';
import fetchOrThrow from '../common/util/fetchOrThrow';

const StopPopupContent = ({ isIdle, duration, fixTime, endTime, address }) => {
  const formatDuration = (mins) => {
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const rmins = mins % 60;
    return rmins > 0 ? `${hrs} hr ${rmins} min` : `${hrs} hr`;
  };

  return (
    <div style={{ padding: '12px', minWidth: '240px', fontFamily: 'Poppins, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <img
          src={isIdle ? '/icon/idle.png' : '/icon/parking.png'}
          style={{ width: '28px', height: '28px', objectFit: 'contain' }}
          alt=""
        />
        <div style={{ fontWeight: 700, color: '#104437', fontSize: '1rem' }}>
          {isIdle ? 'Idle Stop' : 'Stop'}
        </div>
      </div>

      <div style={{ marginBottom: '12px' }}>
        <div
          style={{
            fontSize: '0.65rem',
            color: '#8a9e94',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '3px',
            fontWeight: 600,
          }}
        >
          {isIdle ? 'Idle Duration' : 'Stop Duration'}
        </div>
        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#104437', lineHeight: 1.1 }}>
          {formatDuration(duration)}
        </div>
      </div>

      <div style={{ marginBottom: '12px' }}>
        <div
          style={{
            fontSize: '0.65rem',
            color: '#8a9e94',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '3px',
            fontWeight: 600,
          }}
        >
          Date
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#104437' }}>
          {dayjs(fixTime).format('DD MMMM YYYY')}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '12px',
          background: '#f2f7f5',
          padding: '10px',
          borderRadius: '8px',
          border: '1px solid #e1ede8',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.6rem',
              color: '#8a9e94',
              textTransform: 'uppercase',
              fontWeight: 600,
            }}
          >
            Start Time
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#333' }}>
            {dayjs(fixTime).format('HH:mm')}
          </div>
        </div>
        <div>
          <div
            style={{
              fontSize: '0.6rem',
              color: '#8a9e94',
              textTransform: 'uppercase',
              fontWeight: 600,
            }}
          >
            End Time
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#333' }}>
            {dayjs(endTime).format('HH:mm')}
          </div>
        </div>
      </div>

      <div>
        <div
          style={{
            fontSize: '0.65rem',
            color: '#8a9e94',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: '5px',
            fontWeight: 600,
          }}
        >
          Location Address
        </div>
        <div
          style={{
            fontSize: '0.8rem',
            color: '#444',
            lineHeight: 1.5,
            fontWeight: 500,
            background: '#fff',
            padding: '6px 0',
          }}
        >
          {address}
        </div>
      </div>
    </div>
  );
};

const MapRouteStops = ({ stops }) => {
  const id = useId();
  const [popupInfo, setPopupInfo] = useState(null);
  const popupRef = useRef(null);
  const containerRef = useRef(null);
  const selectedStopRef = useRef(null);

  const onMouseEnter = () => (map.getCanvas().style.cursor = 'pointer');
  const onMouseLeave = () => (map.getCanvas().style.cursor = '');

  const closePopup = useCallback(() => {
    if (popupRef.current) {
      popupRef.current.remove();
      popupRef.current = null;
    }
    selectedStopRef.current = null;
    setPopupInfo(null);
  }, []);

  useEffect(() => {
    const handleClick = async (event) => {
      const feature = event.features[0];
      if (!feature) return;

      const prevStop = selectedStopRef.current;
      if (prevStop) {
        closePopup();
      }

      const { duration, fixTime, endTime, address, type } = feature.properties;
      const [longitude, latitude] = feature.geometry.coordinates;

      const isIdle = type === 'idle';
      let finalAddress = address || '';

      const isCoordinate = (str) => {
        if (!str) return true;
        return (
          /^[+-]?\d+\.\d+,\s*[+-]?\d+\.\d+$/.test(str) ||
          /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/.test(
            str,
          )
        );
      };

      if (!finalAddress || isCoordinate(finalAddress)) {
        try {
          const response = await fetchOrThrow(
            `/api/server/geocode?latitude=${latitude}&longitude=${longitude}`,
          );
          const text = await response.text();
          if (text && !isCoordinate(text)) {
            finalAddress = text;
          } else {
            throw new Error('Invalid geocode response');
          }
        } catch {
          try {
            const nomResponse = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            );
            const data = await nomResponse.json();
            finalAddress = data?.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          } catch {
            finalAddress = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          }
        }
      }

      const container = document.createElement('div');
      containerRef.current = container;

      const popup = new maplibregl.Popup({
        maxWidth: '300px',
        className: 'custom-stop-popup',
        offset: [0, -10],
        closeButton: true,
        closeOnClick: false,
      })
        .setLngLat([longitude, latitude])
        .setDOMContent(container)
        .addTo(map);

      popupRef.current = popup;
      selectedStopRef.current = { longitude, latitude };

      popup.on('close', () => {
        selectedStopRef.current = null;
        setPopupInfo(null);
        popupRef.current = null;
      });

      setPopupInfo({
        isIdle,
        duration,
        fixTime,
        endTime,
        address: finalAddress,
      });
    };

    map.addSource(id, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [],
      },
    });

    map.addLayer({
      id,
      type: 'symbol',
      source: id,
      layout: {
        'icon-image': ['match', ['get', 'type'], 'idle', 'idle-icon', 'parking-icon'],
        'icon-size': 0.55,
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
      },
    });

    map.addLayer({
      id: `${id}-hit`,
      type: 'circle',
      source: id,
      paint: {
        'circle-radius': 22,
        'circle-color': 'rgba(0,0,0,0)',
      },
    });

    map.on('mouseenter', `${id}-hit`, onMouseEnter);
    map.on('mouseleave', `${id}-hit`, onMouseLeave);
    map.on('click', `${id}-hit`, handleClick);

    const bringToFront = () => {
      if (map.getLayer(id)) map.moveLayer(id);
      if (map.getLayer(`${id}-hit`)) map.moveLayer(`${id}-hit`);
    };
    bringToFront();

    return () => {
      map.off('mouseenter', `${id}-hit`, onMouseEnter);
      map.off('mouseleave', `${id}-hit`, onMouseLeave);
      map.off('click', `${id}-hit`, handleClick);

      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }

      if (map.getLayer(id)) map.removeLayer(id);
      if (map.getLayer(`${id}-hit`)) map.removeLayer(`${id}-hit`);
      if (map.getSource(id)) map.removeSource(id);
    };
  }, [id, closePopup]);

  useEffect(() => {
    map.getSource(id)?.setData({
      type: 'FeatureCollection',
      features: stops
        .filter((s) => s.latitude !== null && s.longitude !== null)
        .map((stop) => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [stop.longitude, stop.latitude],
          },
          properties: {
            id: stop.id,
            duration: stop.duration,
            fixTime: stop.fixTime,
            endTime: stop.endTime,
            address: stop.address || '',
            type: stop.type,
          },
        })),
    });
  }, [id, stops]);

  return popupInfo && containerRef.current
    ? createPortal(
        <StopPopupContent
          isIdle={popupInfo.isIdle}
          duration={popupInfo.duration}
          fixTime={popupInfo.fixTime}
          endTime={popupInfo.endTime}
          address={popupInfo.address}
        />,
        containerRef.current,
      )
    : null;
};

export default MapRouteStops;
