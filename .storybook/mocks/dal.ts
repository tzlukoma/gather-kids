import { serviceDay } from '../fixtures';
// Only mock exports are available; importing another DAL function fails the build.
export const getServiceDayIso = () => serviceDay;
