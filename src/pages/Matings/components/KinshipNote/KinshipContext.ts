import { createContext } from "react";
import type { Rabbit } from "../../types";

// Усі кролики разом з архівними: предки можуть бути вже вибулими.
export const KinshipContext = createContext<Rabbit[]>([]);
