import { useId, useCallback, useEffect, useMemo, useRef } from 'react';
import { useSelector } from 'react-redux';
import { map } from './core/MapView';
import { formatTime, getStatusColor } from '../common/util/formatter';
import { mapIconKey } from './core/preloadImages';
import { useAttributePreference } from '../common/util/preferences';
import { useCatchCallback } from '../reactHelper';
import {
  findFonts,
  fromMapCoordinates,
  hasValidCoordinates,
  toMapCoordinates,
} from './core/mapUtil';

const MapPositions = ({
  positions: propPositions,
  onMapClick,
  onMarkerClick,
  showStatus,
  selectedPosition,
  titleField,
  selectedDeviceId: propSelectedDeviceId,
  iconScale: propIconScale,
  id: propId,
  disabled,
}) => {
  const uniqueId = useId();
  const id = propId || uniqueId;
  const clusters = `${id}-clusters`;
  const selected = `${id}-selected`;

  const iconScale = propIconScale !== undefined ? propIconScale : 1.0; // Locked to 1.0 for consistency

  const positionsByDevice = useSelector((state) => state.session.positions);
  const storePositions = useMemo(() => Object.values(positionsByDevice || {}), [positionsByDevice]);
  const positions = propPositions !== undefined ? propPositions : storePositions;
  const devices = useSelector((state) => state.devices.items);
  const storeSelectedDeviceId = useSelector((state) => state.devices.selectedId);
  const selectedDeviceId =
    propSelectedDeviceId !== undefined ? propSelectedDeviceId : storeSelectedDeviceId;

  const mapCluster = useAttributePreference('mapCluster', true);
  const directionType = useAttributePreference('mapDirection', 'selected');

  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  const createFeature = useCallback(
    (devices, position, selectedPositionId) => {
      const device = devices[position.deviceId];
      let showDirection;
      switch (directionType) {
        case 'none':
          showDirection = false;
          break;
        case 'all':
          showDirection = position.course > 0;
          break;
        default:
          showDirection = selectedPositionId === position.id && position.course > 0;
          break;
      }
      return {
        id: position.id,
        deviceId: position.deviceId,
        name: device.name,
        fixTime: formatTime(position.fixTime, 'seconds'),
        category: mapIconKey(device.category),
        color: showStatus ? position.attributes.color || getStatusColor(device.status) : 'neutral',
        rotation: position.course || 0,
        direction: showDirection,
      };
    },
    [directionType, showStatus],
  );

  const onMouseEnter = useCallback(() => {
    map.getCanvas().style.cursor = 'pointer';
  }, []);
  const onMouseLeave = useCallback(() => {
    map.getCanvas().style.cursor = '';
  }, []);

  const onMapClickCallback = useCallback(
    (event) => {
      if (!event.defaultPrevented && onMapClick) {
        const [longitude, latitude] = fromMapCoordinates(event.lngLat.lng, event.lngLat.lat);
        onMapClick(latitude, longitude);
      }
    },
    [onMapClick],
  );

  const onMarkerClickCallback = useCallback(
    (event) => {
      if (disabledRef.current) return;
      event.preventDefault();
      const feature = event.features[0];
      if (onMarkerClick) onMarkerClick(feature.properties.id, feature.properties.deviceId);
    },
    [onMarkerClick],
  );

  const onClusterClick = useCatchCallback(
    async (event) => {
      if (disabledRef.current) return;
      event.preventDefault();
      const features = map.queryRenderedFeatures(event.point, { layers: [clusters] });
      const clusterId = features[0].properties.cluster_id;
      const zoom = await map.getSource(id).getClusterExpansionZoom(clusterId);
      map.easeTo({ center: features[0].geometry.coordinates, zoom });
    },
    [clusters, id],
  );

  useEffect(() => {
    const init = () => {
      // 1. Mandatory Image Registration
      if (!map.hasImage('device-label-bg')) {
        const badgeW = 150,
          badgeH = 30,
          radius = 10;
        const canvas = document.createElement('canvas');
        canvas.width = badgeW;
        canvas.height = badgeH;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, badgeW, badgeH);
        ctx.fillStyle = '#5FC63F';
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(badgeW - radius, 0);
        ctx.quadraticCurveTo(badgeW, 0, badgeW, radius);
        ctx.lineTo(badgeW, badgeH - radius);
        ctx.quadraticCurveTo(badgeW, badgeH, badgeW - radius, badgeH);
        ctx.lineTo(radius, badgeH);
        ctx.quadraticCurveTo(0, badgeH, 0, badgeH - radius);
        ctx.lineTo(0, radius);
        ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        ctx.fill();
        const img = ctx.getImageData(0, 0, badgeW, badgeH);
        map.addImage('device-label-bg', {
          width: badgeW,
          height: badgeH,
          data: new Uint8Array(img.data.buffer),
        });
      }

      // 2. Sources Setup
      if (!map.getSource(id)) {
        map.addSource(id, {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
          cluster: mapCluster,
          clusterMaxZoom: 14,
          clusterRadius: 50,
        });
      }
      if (!map.getSource(selected)) {
        map.addSource(selected, {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
      }

      // 3. Layers Setup
      [id, selected].forEach((source) => {
        if (!map.getLayer(source)) {
          map.addLayer({
            id: source,
            type: 'symbol',
            source,
            filter: ['!has', 'point_count'],
            layout: {
              'icon-image': '{category}-{color}',
              'icon-size': iconScale,
              'icon-allow-overlap': true,
              'symbol-sort-key': ['get', 'id'],
              'icon-pitch-alignment': 'viewport',
              'icon-rotation-alignment': 'viewport',
            },
          });
        }
        if (!map.getLayer(`label-${source}`)) {
          map.addLayer({
            id: `label-${source}`,
            type: 'symbol',
            source,
            filter: ['!has', 'point_count'],
            layout: {
              'icon-image': 'device-label-bg',
              'icon-text-fit': 'both',
              'icon-text-fit-padding': [7, 12, 7, 12],
              'icon-allow-overlap': true,
              'icon-size': 1,
              'text-field': `{${titleField || 'name'}}`,
              'text-allow-overlap': true,
              'text-anchor': 'center',
              'text-font': findFonts(map),
              'text-size': 11,
              visibility: titleField !== false ? 'visible' : 'none',
              'icon-pitch-alignment': 'viewport',
              'icon-rotation-alignment': 'viewport',
            },
            paint: {
              'text-color': '#ffffff',
              'icon-translate': [0, 60 * iconScale],
              'text-translate': [0, 60 * iconScale],
            },
          });
        }
        if (!map.getLayer(`direction-${source}`)) {
          map.addLayer({
            id: `direction-${source}`,
            type: 'symbol',
            source,
            filter: ['all', ['!has', 'point_count'], ['==', 'direction', true]],
            layout: {
              'icon-image': 'direction',
              'icon-size': iconScale,
              'icon-allow-overlap': true,
              'icon-rotate': ['get', 'rotation'],
              'icon-rotation-alignment': 'map',
              'icon-pitch-alignment': 'viewport',
            },
          });
        }
        map.on('mouseenter', source, onMouseEnter);
        map.on('mouseleave', source, onMouseLeave);
        map.on('click', source, onMarkerClickCallback);
      });

      if (!map.getLayer(clusters)) {
        map.addLayer({
          id: clusters,
          type: 'symbol',
          source: id,
          filter: ['has', 'point_count'],
          layout: {
            'icon-image': 'background',
            'icon-size': iconScale,
            'text-field': '{point_count_abbreviated}',
            'text-font': findFonts(map),
            'text-size': 14,
            'icon-pitch-alignment': 'viewport',
            'icon-rotation-alignment': 'viewport',
          },
        });
      }
      map.on('mouseenter', clusters, onMouseEnter);
      map.on('mouseleave', clusters, onMouseLeave);
      map.on('click', clusters, onClusterClick);
      map.on('click', onMapClickCallback);
    };

    init();
    return () => {
      map.off('mouseenter', clusters, onMouseEnter);
      map.off('mouseleave', clusters, onMouseLeave);
      map.off('click', clusters, onClusterClick);
      map.off('click', onMapClickCallback);
      if (map.getLayer(clusters)) map.removeLayer(clusters);
      [id, selected].forEach((source) => {
        map.off('mouseenter', source, onMouseEnter);
        map.off('mouseleave', source, onMouseLeave);
        map.off('click', source, onMarkerClickCallback);
        if (map.getLayer(`label-${source}`)) map.removeLayer(`label-${source}`);
        if (map.getLayer(source)) map.removeLayer(source);
        if (map.getLayer(`direction-${source}`)) map.removeLayer(`direction-${source}`);
        if (map.getSource(source)) map.removeSource(source);
      });
    };
  }, [
    id,
    selected,
    mapCluster,
    clusters,
    onMarkerClickCallback,
    onClusterClick,
    onMouseEnter,
    onMouseLeave,
    onMapClickCallback,
    iconScale,
    titleField,
  ]);

  useEffect(() => {
    [id, selected].forEach((source) => {
      if (map.getLayer(source)) {
        map.setLayoutProperty(source, 'icon-size', iconScale);
      }
      if (map.getLayer(`label-${source}`)) {
        map.setLayoutProperty(`label-${source}`, 'icon-size', 1);
        map.setLayoutProperty(`label-${source}`, 'icon-text-fit-padding', [7, 12, 7, 12]);
        map.setLayoutProperty(`label-${source}`, 'text-field', `{${titleField || 'name'}}`);
        map.setLayoutProperty(
          `label-${source}`,
          'visibility',
          titleField !== false ? 'visible' : 'none',
        );
        map.setPaintProperty(`label-${source}`, 'icon-translate', [0, 60 * iconScale]);
        map.setPaintProperty(`label-${source}`, 'text-translate', [0, 60 * iconScale]);
      }
      if (map.getLayer(`direction-${source}`))
        map.setLayoutProperty(`direction-${source}`, 'icon-size', iconScale);
    });
    if (map.getLayer(clusters)) map.setLayoutProperty(clusters, 'icon-size', iconScale);
  }, [id, selected, clusters, iconScale, titleField]);

  useEffect(() => {
    [id, selected].forEach((source) => {
      const src = map.getSource(source);
      if (src) {
        src.setData({
          type: 'FeatureCollection',
          features: positions
            .filter((it) => devices.hasOwnProperty(it.deviceId))
            .filter((it) =>
              source === id
                ? Number(it.deviceId) !== Number(selectedDeviceId)
                : Number(it.deviceId) === Number(selectedDeviceId),
            )
            .filter(hasValidCoordinates)
            .map((position) => ({
              type: 'Feature',
              geometry: {
                type: 'Point',
                coordinates: toMapCoordinates(position.longitude, position.latitude),
              },
              properties: createFeature(devices, position, selectedPosition && selectedPosition.id),
            })),
        });
      }
    });
  }, [
    id,
    selected,
    mapCluster,
    clusters,
    onMarkerClick,
    onClusterClick,
    devices,
    positions,
    selectedPosition,
    selectedDeviceId,
    createFeature,
  ]);

  return null;
};

export default MapPositions;
