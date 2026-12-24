import { appConfig } from '../config/env';
import { applicationByPath } from '../registry/applications';
import { configureApiAdapter } from '../../shared/api/api';
import { catalogMockApiAdapter } from '../../features/catalog/mocks/mockApi';

if (appConfig.useMockApi) {
  configureApiAdapter(async (config) => {
    const path = new URL(config.url, 'http://mock.local').pathname.replace(/^\/(?:app-portfolio\/)?api\//, '/');
    const application = applicationByPath.get('/' + path.split('/')[1]);
    if (application?.mock) {
      const adapter = await application.mock();
      return adapter(config);
    }
    return catalogMockApiAdapter(config);
  });
}
