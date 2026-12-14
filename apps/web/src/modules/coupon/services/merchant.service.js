import api from '../../../shared/api/api';
import { appConfig } from '../../../app/config/env';
import { couponMockApiAdapter } from '../mocks/mockApi';

export const merchantDemoEnabled = appConfig.useMockApi || appConfig.publicDemo;
// 公共演示账号没有商家权限。仅商家端使用本地演示数据，用户券包仍走原接口。
export const merchantOptions = appConfig.publicDemo && !appConfig.useMockApi ? { adapter: couponMockApiAdapter } : {};
export const listDemoStores = () => api.get('/coupon/merchants', merchantOptions);
export const listMerchants = () => api.get('/coupon/merchants');
