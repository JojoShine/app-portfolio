import { createContext, useContext } from 'react';

export const MahjongContext = createContext(null);
export const useMahjong = () => useContext(MahjongContext);
