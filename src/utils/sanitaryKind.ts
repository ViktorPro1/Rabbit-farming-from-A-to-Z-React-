// Типи санітарної обробки (колонка cage_disinfections.kind)
export type SanitaryKind = "disinfection" | "disinsection" | "deratization";

export const SANITARY_LABELS: Record<SanitaryKind, string> = {
  disinfection: "Дезінфекція",
  disinsection: "Дезінсекція",
  deratization: "Дератизація",
};

// Старі записи та резервні копії можуть не мати типу: це дезінфекція
export function sanitaryLabel(kind: string | null | undefined): string {
  return SANITARY_LABELS[kind as SanitaryKind] ?? SANITARY_LABELS.disinfection;
}
