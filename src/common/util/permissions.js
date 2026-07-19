import { useSelector } from 'react-redux';

const emptyUser = {
  administrator: false,
  readonly: false,
  deviceReadonly: false,
  userLimit: 0,
};

const emptyServer = {
  readonly: false,
  deviceReadonly: false,
};

export const useAdministrator = () =>
  useSelector((state) => {
    const user = state.session.user || emptyUser;
    return user.administrator;
  });

export const useManager = () =>
  useSelector((state) => {
    const user = state.session.user || emptyUser;
    const admin = user.administrator;
    const manager = (user.userLimit || 0) !== 0;
    return admin || manager;
  });

export const useDeviceReadonly = () =>
  useSelector((state) => {
    const user = state.session.user || emptyUser;
    const server = state.session.server || emptyServer;
    const admin = user.administrator;
    const serverReadonly = server.readonly;
    const userReadonly = user.readonly;
    const serverDeviceReadonly = server.deviceReadonly;
    const userDeviceReadonly = user.deviceReadonly;
    return !admin && (serverReadonly || userReadonly || serverDeviceReadonly || userDeviceReadonly);
  });

export const useRestriction = (key) =>
  useSelector((state) => {
    const user = state.session.user || emptyUser;
    const server = state.session.server || emptyServer;
    const admin = user.administrator;
    const serverValue = server[key];
    const userValue = user[key];
    return !admin && (serverValue || userValue);
  });
