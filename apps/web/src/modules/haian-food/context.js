import { createContext, useContext } from 'react';
import { Toast } from 'antd-mobile';
export const Food = createContext(null);
export const useFood = () => useContext(Food);
export const tell = content => Toast.show({ content, duration: 1500 });
