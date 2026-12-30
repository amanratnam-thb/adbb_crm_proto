// Everything the shared store exposes to the screens (see CrmStore.jsx).
import { createContext, useContext } from 'react';

export const CrmContext = createContext(null);
export const useCrm = () => useContext(CrmContext);
