import { createContext, useContext } from "react";

/** 孩子的小星獸收集越多星星，裝備越華麗、身體越大；來玩的朋友不套用 */
export const GrowthContext = createContext({ grade: 0, growth: 1 });
export const useGrowth = () => useContext(GrowthContext);
