import { Dialog, Toast } from 'antd-mobile';

// Imperative overlays render outside .enrollment-app.
export const confirmEnrollment = (options) => Dialog.confirm({
  className: 'enrollment-dialog',
  'aria-label': options.title,
  ...options,
});

export const showEnrollmentToast = (message) => Toast.show({
  maskClassName: 'enrollment-toast',
  ...(typeof message === 'string' ? { content: message } : message),
});
