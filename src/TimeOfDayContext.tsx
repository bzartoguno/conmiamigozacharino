import { createContext, ReactNode, useContext, useState } from "react";
import "./shopSearch.css";

export const timesOfDay = ["Dawn", "Day", "Dusk", "Night"] as const;
export type TimeOfDay = typeof timesOfDay[number];
const TimeOfDayContext = createContext<{ timeOfDay: TimeOfDay; setTimeOfDay: (time: TimeOfDay) => void }>({ timeOfDay: "Day", setTimeOfDay: () => {} });

export function TimeOfDayProvider({ children }: { children: ReactNode }) {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("Day");
  return <TimeOfDayContext.Provider value={{ timeOfDay, setTimeOfDay }}>{children}</TimeOfDayContext.Provider>;
}
export function useTimeOfDay() { return useContext(TimeOfDayContext); }
export function TimeOfDaySelector() {
  const { timeOfDay, setTimeOfDay } = useTimeOfDay();
  return <div className="shop-search shop-time-selector"><label>Time of day<select value={timeOfDay} onChange={e => setTimeOfDay(e.target.value as TimeOfDay)}>{timesOfDay.map(time => <option key={time}>{time}</option>)}</select></label><p>Comedy Gold activities change with the selected time.</p></div>;
}
