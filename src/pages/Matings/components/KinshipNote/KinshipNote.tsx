import { useContext } from "react";
import { assessPair } from "../../../BreedingPlan/pairLogic";
import { KinshipContext } from "./KinshipContext";
import "./KinshipNote.css";

interface Props {
  maleId?: string | null;
  femaleId?: string | null;
}

/**
 * Спорідненість обраної пари, та сама перевірка, що й у «Плані підбору».
 * Лише попереджає і не блокує збереження: злучка могла вже статися.
 */
export default function KinshipNote({ maleId, femaleId }: Props) {
  const rabbits = useContext(KinshipContext);
  const byId = new Map(rabbits.map((r) => [r.id, r]));
  const male = maleId ? byId.get(maleId) : undefined;
  const female = femaleId ? byId.get(femaleId) : undefined;
  if (!male || !female) return null;

  const { level, text } = assessPair(female, male, byId);

  return (
    <p
      className={`kinship-note kinship-note-${level}`}
      role={level === "danger" ? "alert" : "status"}
    >
      {level === "danger" && <strong>Парувати не варто. </strong>}
      {level === "warn" && <strong>Увага, родичі. </strong>}
      {text}
    </p>
  );
}
