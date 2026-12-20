// Додано: дані для сторінки кабінету (/cabinet). Нічого не пише в базу:
// лише читає свій рядок із profiles і рахує голови з таблиць, які власник
// і так читає (RLS: owner_*). Нових функцій і міграцій у базі не потрібно.
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { logError } from "../../lib/logError";
import type { PlanType, TariffType } from "../Admin/types";
import {
  getHerdStatus,
  getSubscriptionStatus,
  totalHerd,
  type HerdParts,
  type HerdStatus,
  type SubscriptionStatus,
} from "./cabinetStatus";

export interface CabinetProfile {
  plan_type: PlanType;
  access_until: string | null;
  tariff: TariffType;
  created_at: string | null;
}

export interface CabinetData {
  profile: CabinetProfile;
  subscription: SubscriptionStatus;
  // null, якщо доступ прострочено (облік тварин закритий, голови не рахуємо)
  // або якщо підрахунок не вдався (тоді herdError = true)
  herdParts: HerdParts | null;
  herd: HerdStatus | null;
  herdError: boolean;
  // Тариф, що застосовується до користувача: для засновника та VIP — null
  tariff: TariffType | null;
}

// Засновник і VIP не платять за тарифом, тому тарифу в кабінеті для них немає
export function effectiveTariff(
  planType: PlanType,
  tariff: TariffType,
): TariffType | null {
  return planType === "founder" || planType === "vip" ? null : tariff;
}

// "is_active is not false" — так само, як у get_user_herd_counts:
// порожнє значення (null) вважається активним записом.
const ACTIVE_FILTER = "is_active.is.null,is_active.eq.true";

async function fetchProfile(userId: string): Promise<CabinetProfile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("plan_type, access_until, tariff, created_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Профіль користувача не знайдено");
  return data as CabinetProfile;
}

// Те саме правило, що в адмінці (get_user_herd_counts) і в листі про ліміт
// (get_herd_counts_for_cron), щоб цифри збігалися.
export async function fetchHerdParts(userId: string): Promise<HerdParts> {
  const [registry, fattening, quarantine, paddocks] = await Promise.all([
    supabase
      .from("rabbits")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .or(ACTIVE_FILTER),
    supabase
      .from("fattening")
      .select("males, females, unknown")
      .eq("user_id", userId)
      .or(ACTIVE_FILTER),
    supabase
      .from("quarantine")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .is("rabbit_id", null)
      .or(ACTIVE_FILTER),
    // paddock_females не має user_id: RLS обмежує її власником через paddocks
    supabase
      .from("paddock_females")
      .select("*", { count: "exact", head: true })
      .is("rabbit_id", null),
  ]);

  for (const res of [registry, fattening, quarantine, paddocks]) {
    if (res.error) throw res.error;
  }

  const fatteningRows = (fattening.data ?? []) as {
    males: number | null;
    females: number | null;
    unknown: number | null;
  }[];
  const fatteningTotal = fatteningRows.reduce(
    (sum, r) => sum + (r.males ?? 0) + (r.females ?? 0) + (r.unknown ?? 0),
    0,
  );

  return {
    registry: registry.count ?? 0,
    fattening: fatteningTotal,
    quarantine: quarantine.count ?? 0,
    paddocks: paddocks.count ?? 0,
  };
}

// Помилка профілю — виняток (без нього кабінет нічого не покаже).
// Помилка підрахунку голів — лише herdError: підписка все одно відображається.
export async function fetchCabinetData(userId: string): Promise<CabinetData> {
  const profile = await fetchProfile(userId);
  const subscription = getSubscriptionStatus(
    profile.plan_type,
    profile.access_until,
    new Date(),
  );
  const tariff = effectiveTariff(profile.plan_type, profile.tariff);

  let herdParts: HerdParts | null = null;
  let herd: HerdStatus | null = null;
  let herdError = false;

  // Прострочений доступ: облік закритий (AccessGuard), голови не рахуємо
  if (subscription.level !== "expired") {
    try {
      herdParts = await fetchHerdParts(userId);
      herd = getHerdStatus(totalHerd(herdParts), tariff);
    } catch (err) {
      logError("Cabinet.fetchHerdParts", err);
      herdError = true;
    }
  }

  return { profile, subscription, herdParts, herd, herdError, tariff };
}

export interface CabinetState {
  loading: boolean;
  error: boolean;
  data: CabinetData | null;
  reload: () => void;
}

export function useCabinetStatus(userId: string): CabinetState {
  const [state, setState] = useState<{
    loading: boolean;
    error: boolean;
    data: CabinetData | null;
  }>({ loading: true, error: false, data: null });
  // Зміна лічильника перезапускає завантаження (кнопка "Спробувати ще раз")
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchCabinetData(userId)
      .then((data) => {
        if (!cancelled) setState({ loading: false, error: false, data });
      })
      .catch((err) => {
        logError("Cabinet.fetchCabinetData", err);
        if (!cancelled) setState({ loading: false, error: true, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: false }));
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, reload };
}
