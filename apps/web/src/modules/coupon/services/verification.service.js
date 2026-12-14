import api from '../../../shared/api/api';
import { merchantOptions } from './merchant.service';

export const getCredential = (id) => api.post(`/coupon/wallet/${encodeURIComponent(id)}/credential`);
export const previewVerification = (code, storeId) => api.post('/coupon/verifications/preview', { code, storeId }, merchantOptions);
export const confirmVerification = (code, storeId, requestId) => api.post('/coupon/verifications', { code, storeId, requestId }, merchantOptions);
export const listVerifications = (storeId) => api.get('/coupon/verifications', { ...merchantOptions, params: { storeId } });
export const getVerification = (id, merchant = false) => api.get(`/coupon/verifications/${encodeURIComponent(id)}`, merchant ? merchantOptions : undefined);
export const listPendingRequests = (storeId) => api.get('/coupon/requests', { ...merchantOptions, params: { storeId } });
export const getPendingRequest = (id, merchant = false) => api.get(`/coupon/requests/${encodeURIComponent(id)}`, merchant ? merchantOptions : undefined);
export const createPendingRequest = (couponId, storeId) => api.post('/coupon/requests', { couponId, storeId });
export const confirmPendingRequest = (id, requestId) => api.post(`/coupon/requests/${encodeURIComponent(id)}/confirm`, { requestId }, merchantOptions);
