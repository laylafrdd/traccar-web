import { parse, stringify } from 'wellknown';
import turfCircle from '@turf/circle';
import gcoord from 'gcoord';
import { map } from './MapView';

export { hasValidBounds, hasValidCoordinates, isUsableMapPosition } from './coordinates';

const coordinateSystem = (id) => {
  switch (id) {
    case 'gcj02':
      return gcoord.GCJ02;
    default:
      return gcoord.WGS84;
  }
};

export const toMapCoordinates = (longitude, latitude) =>
  map.coordinateSystem
    ? gcoord.transform([longitude, latitude], gcoord.WGS84, coordinateSystem(map.coordinateSystem))
    : [longitude, latitude];

export const fromMapCoordinates = (longitude, latitude) =>
  map.coordinateSystem
    ? gcoord.transform([longitude, latitude], coordinateSystem(map.coordinateSystem), gcoord.WGS84)
    : [longitude, latitude];

const transformGeometry = (geometry, from, to) => ({
  ...geometry,
  coordinates: gcoord.transform(structuredClone(geometry.coordinates), from, to),
});

export const loadImage = (url) =>
  new Promise((imageLoaded, imageFailed) => {
    const image = new Image();
    image.decoding = 'sync';
    image.onload = async () => {
      try {
        if (image.decode) {
          await image.decode();
        }
      } catch {
        // decode() can reject for SVG in some browsers; the image is still usable.
      }
      imageLoaded(image);
    };
    image.onerror = () => {
      console.error('Failed to load map image:', url);
      imageFailed(new Error(`Failed to load image: ${url}`));
    };
    image.src = url;
  });

// Draws an icon on a transparent canvas without tinting or background so
// full-color 3D icons keep their original appearance. The canvas is padded so
// the (often large) source image is normalized to a consistent output size.
export const prepareIcon = (icon) => {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;

  const context = canvas.getContext('2d');
  context.clearRect(0, 0, size, size);

  const naturalWidth = icon?.naturalWidth || icon?.width || 0;
  const naturalHeight = icon?.naturalHeight || icon?.height || 0;
  if (naturalWidth && naturalHeight) {
    const scale = Math.min(size / naturalWidth, size / naturalHeight);
    const imageWidth = naturalWidth * scale;
    const imageHeight = naturalHeight * scale;
    context.drawImage(
      icon,
      (size - imageWidth) / 2,
      (size - imageHeight) / 2,
      imageWidth,
      imageHeight,
    );
  }

  return context.getImageData(0, 0, size, size);
};

export const reverseCoordinates = (it) => {
  if (!it) {
    return it;
  }
  if (Array.isArray(it)) {
    if (it.length === 2 && typeof it[0] === 'number' && typeof it[1] === 'number') {
      return [it[1], it[0]];
    }
    return it.map((it) => reverseCoordinates(it));
  }
  return {
    ...it,
    coordinates: reverseCoordinates(it.coordinates),
  };
};

export const geofenceToFeature = (theme, item) => {
  let geometry;
  if (item.area.indexOf('CIRCLE') > -1) {
    const coordinates = item.area
      .replace(/CIRCLE|\(|\)|,/g, ' ')
      .trim()
      .split(/ +/);
    const options = { steps: 32, units: 'meters' };
    const polygon = turfCircle(
      toMapCoordinates(Number(coordinates[1]), Number(coordinates[0])),
      Number(coordinates[2]),
      options,
    );
    geometry = polygon.geometry;
  } else {
    geometry = reverseCoordinates(parse(item.area));
    if (map.coordinateSystem) {
      geometry = transformGeometry(geometry, gcoord.WGS84, coordinateSystem(map.coordinateSystem));
    }
  }
  return {
    id: item.id,
    type: 'Feature',
    geometry,
    properties: {
      name: item.name,
      color: item.attributes.color || theme.palette.geometry.main,
      width: item.attributes.mapLineWidth || 2,
      opacity: item.attributes.mapLineOpacity || 1,
    },
  };
};

export const geometryToArea = (geometry) => {
  const normalized = map.coordinateSystem
    ? transformGeometry(geometry, coordinateSystem(map.coordinateSystem), gcoord.WGS84)
    : geometry;
  return stringify(reverseCoordinates(normalized));
};

export const findFonts = (map) => {
  const style = map.getStyle();
  if (!style || !style.glyphs) return ['Open Sans Regular', 'Arial Unicode MS Regular'];
  if (style.glyphs.startsWith('https://tiles.openfreemap.org')) {
    return ['Noto Sans Regular'];
  }
  return ['Open Sans Regular', 'Arial Unicode MS Regular'];
};
