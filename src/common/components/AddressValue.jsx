import { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Link } from '@mui/material';
import { useCatch } from '../../reactHelper';
import { formatAddress } from '../util/formatter';
import { usePreference } from '../util/preferences';
import fetchOrThrow from '../util/fetchOrThrow';

const AddressValue = ({ latitude, longitude, originalAddress, updateWhenEmpty = false }) => {
  const addressEnabled = useSelector((state) => state.session.server.geocoderEnabled);
  const coordinateFormat = usePreference('coordinateFormat');

  const [address, setAddress] = useState(originalAddress);
  const lastCoordsRef = useRef({ lat: latitude, lon: longitude });

  useEffect(() => {
    // Only reset address if coordinates changed significantly or originalAddress changed to a real address
    const distanceLat = Math.abs(lastCoordsRef.current.lat - latitude);
    const distanceLon = Math.abs(lastCoordsRef.current.lon - longitude);

    if (
      distanceLat > 0.0001 ||
      distanceLon > 0.0001 ||
      (originalAddress && originalAddress !== address)
    ) {
      setAddress(originalAddress);
      lastCoordsRef.current = { lat: latitude, lon: longitude };
    }
    // address is intentionally excluded: including it would overwrite a freshly geocoded address
    // back to originalAddress; this effect should react only to coordinate/originalAddress changes.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [latitude, longitude, originalAddress]);

  const fetchingRef = useRef(false);
  const lastGeocodeCoordsRef = useRef({ lat: null, lon: null });

  const showAddress = useCatch(async (event) => {
    if (event) event.preventDefault();
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    try {
      const query = new URLSearchParams({ latitude, longitude });
      let result = null;
      if (addressEnabled) {
        const response = await fetchOrThrow(`/api/server/geocode?${query.toString()}`);
        result = await response.text();
      } else {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        );
        const data = await response.json();
        result = data?.display_name;
      }
      if (result) {
        setAddress(result);
        lastGeocodeCoordsRef.current = { lat: latitude, lon: longitude };
      }
    } catch {
      console.error('Geocoding error');
    } finally {
      fetchingRef.current = false;
    }
  });

  useEffect(() => {
    const isCoordinate = (str) => {
      if (!str) return true;
      const regex = /^[+-]?\d+\.\d+°?,\s*[+-]?\d+\.\d+°?$/;
      return (
        regex.test(str) ||
        /^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/.test(
          str,
        )
      );
    };

    const significantMovement =
      lastGeocodeCoordsRef.current.lat === null ||
      Math.abs(lastGeocodeCoordsRef.current.lat - latitude) > 0.0001 ||
      Math.abs(lastGeocodeCoordsRef.current.lon - longitude) > 0.0001;

    if (updateWhenEmpty && (!address || isCoordinate(address)) && significantMovement) {
      showAddress();
    }
    // showAddress is recreated each render (useCatch); adding it would re-run the geocode effect
    // on every render. It is stable in behavior for the inputs already listed.
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [latitude, longitude, updateWhenEmpty, addressEnabled, address]);

  if (address && !/^[+-]?\d+\.\d+°?,\s*[+-]?\d+\.\d+°?$/.test(address)) {
    return address;
  }
  const coordinates = formatAddress({ latitude, longitude }, coordinateFormat);
  return (
    <Link
      href="#"
      onClick={showAddress}
      sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { color: '#129661' } }}
    >
      {coordinates}
    </Link>
  );
};

export default AddressValue;
