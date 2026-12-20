import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
export const Tour = createContext(null);
export const useTour = () => useContext(Tour);
export const tell = content => Toast.show({ content, duration: 1400 });
