export const filterTasks = (tasks, devices, search) => {
  const keyword = search.trim().toLowerCase();
  const list = Object.values(tasks);
  if (!keyword) {
    return list;
  }
  return list.filter(
    (task) =>
      task.name?.toLowerCase().includes(keyword) ||
      devices[task.deviceId]?.name?.toLowerCase().includes(keyword),
  );
};

export const cameraCoordinates = (stops, position) => {
  const coordinates = stops.map((stop) => [stop.longitude, stop.latitude]);
  if (position) {
    coordinates.push([position.longitude, position.latitude]);
  }
  return coordinates.length ? coordinates : null;
};
