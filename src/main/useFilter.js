import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';

export default (
  keyword,
  filter,
  filterSort,
  filterMap,
  positions,
  setFilteredDevices,
  setFilteredPositions,
) => {
  const groups = useSelector((state) => state.groups.items);
  const devices = useSelector((state) => state.devices.items);

  useEffect(() => {
    const deviceGroups = (device) => {
      const groupIds = [];
      let { groupId } = device;
      while (groupId) {
        groupIds.push(groupId);
        groupId = groups[groupId]?.groupId || 0;
      }
      return groupIds;
    };

    const isDeviceActive = (device) => {
      if (!device.lastUpdate) return false;
      const fiveMinutesAgo = dayjs().subtract(5, 'minute');
      return dayjs(device.lastUpdate).isAfter(fiveMinutesAgo);
    };

    const filtered = Object.values(devices)
      .filter((device) => !filter.statuses.length || filter.statuses.includes(device.status))
      .filter(
        (device) =>
          !filter.groups.length || deviceGroups(device).some((id) => filter.groups.includes(id)),
      )
      .filter(
        (device) =>
          !filter.geofences.length ||
          (positions[device.id]?.geofenceIds || []).some((id) => filter.geofences.includes(id)),
      )
      .filter((device) => {
        const lowerCaseKeyword = keyword.toLowerCase();
        return [device.name, device.uniqueId, device.phone, device.model, device.contact].some(
          (s) => s && s.toLowerCase().includes(lowerCaseKeyword),
        );
      })
      .sort((device1, device2) => {
        const active1 = isDeviceActive(device1);
        const active2 = isDeviceActive(device2);

        if (active1 && !active2) return -1;
        if (!active1 && active2) return 1;

        if (active1 && active2) {
          return dayjs(device2.lastUpdate).valueOf() - dayjs(device1.lastUpdate).valueOf();
        }

        const hasTime1 = !!device1.lastUpdate;
        const hasTime2 = !!device2.lastUpdate;
        if (hasTime1 && !hasTime2) return -1;
        if (!hasTime1 && hasTime2) return 1;

        if (hasTime1 && hasTime2) {
          return dayjs(device2.lastUpdate).valueOf() - dayjs(device1.lastUpdate).valueOf();
        }

        return device1.name.localeCompare(device2.name);
      });

    if (filterSort === 'name') {
      filtered.sort((device1, device2) => device1.name.localeCompare(device2.name));
    } else if (filterSort === 'lastUpdate') {
      filtered.sort((device1, device2) => {
        const time1 = device1.lastUpdate ? dayjs(device1.lastUpdate).valueOf() : 0;
        const time2 = device2.lastUpdate ? dayjs(device2.lastUpdate).valueOf() : 0;
        return time2 - time1;
      });
    }
    const resultPositions = filterMap
      ? filtered.map((device) => positions[device.id]).filter(Boolean)
      : Object.values(positions);

    setFilteredDevices(filtered);
    const finalPositions = resultPositions.length > 0 ? resultPositions : Object.values(positions);
    setFilteredPositions(finalPositions);
  }, [
    keyword,
    filter,
    filterSort,
    filterMap,
    groups,
    devices,
    positions,
    setFilteredDevices,
    setFilteredPositions,
  ]);
};
