// Орієнтовні коефіцієнти. Замініть на свої після контрольних забоїв.
export const DEFAULT_CARCASS_PERCENT = 52; // тушка від живої ваги, %
export const DEFAULT_MEAT_PERCENT = 75; // м'ясо без кісток від ваги тушки, %

export interface CarcassEstimate {
  carcassKg: number;
  meatKg: number;
}

export function estimateCarcass(
  liveKg: number,
  carcassPercent: number = DEFAULT_CARCASS_PERCENT,
  meatPercent: number = DEFAULT_MEAT_PERCENT,
): CarcassEstimate {
  if (!Number.isFinite(liveKg) || liveKg <= 0) {
    return { carcassKg: 0, meatKg: 0 };
  }
  const carcassKg = (liveKg * carcassPercent) / 100;
  const meatKg = (carcassKg * meatPercent) / 100;
  return { carcassKg, meatKg };
}

// Власний відсоток виходу за результатами контрольних забоїв
export function calcCarcassPercent(
  samples: { liveKg: number; carcassKg: number }[],
): number | null {
  const valid = samples.filter((s) => s.liveKg > 0 && s.carcassKg > 0);
  if (valid.length === 0) return null;
  const live = valid.reduce((sum, s) => sum + s.liveKg, 0);
  const carcass = valid.reduce((sum, s) => sum + s.carcassKg, 0);
  return (carcass / live) * 100;
}
