export const taskDeviceValue = (deviceId, devices) =>
  devices.some((device) => device.id === deviceId) ? deviceId : '';
