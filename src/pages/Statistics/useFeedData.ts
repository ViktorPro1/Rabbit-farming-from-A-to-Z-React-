import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { logError } from "../../lib/logError";
import {
  computeFeedPeriods,
  toYmd,
  type FeedGrouping,
  type FeedRawData,
} from "./feedCalc";

export function useFeedData(userId: string, grouping: FeedGrouping) {
  const [raw, setRaw] = useState<FeedRawData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [recipes, rabbits, fattening, weighings] = await Promise.all([
          supabase
            .from("grain_recipes")
            .select("created_at, mode, total_kg")
            .eq("user_id", userId),
          supabase
            .from("rabbits")
            .select("id, created_at, is_active, archive_date")
            .eq("user_id", userId),
          supabase
            .from("fattening")
            .select(
              "id, cage_number, birth_date, created_at, is_active, slaughtered_at, slaughter_date, males, females, unknown",
            )
            .eq("user_id", userId),
          supabase
            .from("weighings")
            .select(
              "fattening_id, rabbit_id, weighing_date, weight_g, weighing_type",
            )
            .eq("user_id", userId),
        ]);

        const failed =
          recipes.error || rabbits.error || fattening.error || weighings.error;
        if (failed) throw failed;

        // Додано: окроли для обліку молодняку в маточнику. Окроли звичайних
        // злучок шукаються за id злучок, вольєрні мають власну таблицю.
        const matings = await supabase
          .from("matings")
          .select("id, mating_date, expected_birth, is_archived")
          .eq("user_id", userId)
          .range(0, 9999);
        if (matings.error) throw matings.error;
        const matingIds = (matings.data ?? []).map((m) => m.id);

        const [litters, paddockLitters] = await Promise.all([
          matingIds.length > 0
            ? supabase
              .from("litters")
              .select(
                "mating_id, birth_date, alive, weaned_date, weaned_males, weaned_females, weaned_males_2, weaned_females_2, litter_mating_date, litter_expected_birth, failure_type",
              )
              .in("mating_id", matingIds)
              .range(0, 9999)
            : Promise.resolve({ data: [], error: null }),
          supabase
            .from("paddock_litters")
            .select(
              "birth_date, alive, weaned_date, weaned_males, weaned_females",
            )
            .eq("user_id", userId)
            .range(0, 9999),
        ]);
        if (litters.error) throw litters.error;
        if (paddockLitters.error) throw paddockLitters.error;

        if (!cancelled) {
          setRaw({
            recipes: recipes.data ?? [],
            rabbits: rabbits.data ?? [],
            fattening: fattening.data ?? [],
            weighings: weighings.data ?? [],
            litters: [...(litters.data ?? []), ...(paddockLitters.data ?? [])],
            // Додано: злучки потрібні, щоб порахувати вагітних крільчих (feedCycles.ts)
            matings: matings.data ?? [],
          });
        }
      } catch (err) {
        logError("useFeedData.load", err);
        if (!cancelled) setError("Не вдалося завантажити дані по кормах.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const periods = useMemo(
    () => (raw ? computeFeedPeriods(raw, grouping, toYmd(new Date())) : []),
    [raw, grouping],
  );

  // Додано raw: його використовує розділ "По замісах" (feedCycles.ts), щоб не робити другий запит до бази.
  return { periods, raw, loading, error };
}