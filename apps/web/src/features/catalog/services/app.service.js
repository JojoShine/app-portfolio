import api from '../../../shared/api/api';
import { registeredApplicationPaths } from '../../../app/registry/applications';

export const appService = {
  list: async () => ((await api.get('/app/apps')) || []).filter((app) => app.status === 'active' && registeredApplicationPaths.has(app.path)),
};
