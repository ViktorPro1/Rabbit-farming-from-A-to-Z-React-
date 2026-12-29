/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { Route } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import Auth from "../../pages/Auth/Auth";
const Home = lazy(() => import("../../pages/Home"));
import ErrorBoundary from "../../components/ErrorBoundary/ErrorBoundary";
import RequireOnline from "../../components/RequireOnline/RequireOnline";

const Admin = lazy(() => import("../../pages/Admin/Admin"));
const BeginnerGuide = lazy(
  () => import("../../pages/BeginnerGuide/BeginnerGuide"),
);
// Додано: сторінка "Види кролівництва"
const FarmingTypes = lazy(
  () => import("../../pages/FarmingTypes/FarmingTypes"),
);
const BuyingRabbit = lazy(
  () => import("../../pages/BuyingRabbit/BuyingRabbit"),
);
const FAQ = lazy(() => import("../../pages/FAQ/FAQ"));
const BeginnerMistakes = lazy(
  () => import("../../pages/BeginnerMistakes/BeginnerMistakes"),
);
const RabbitMyths = lazy(() => import("../../pages/RabbitMyths/RabbitMyths"));
const Glossary = lazy(() => import("../../pages/Glossary/Glossary"));
const RabbitAllergy = lazy(
  () => import("../../pages/RabbitAllergy/RabbitAllergy"),
);
const History = lazy(() => import("../../pages/History/History"));
const RabbitHandling = lazy(
  () => import("../../pages/RabbitHandling/RabbitHandling"),
);
const Subscription = lazy(
  () => import("../../pages/Subscription/Subscription"),
);
const Community = lazy(() => import("../../pages/Community/Community"));
const Platforms = lazy(() => import("../../pages/Platforms/Platforms"));
const GiftCertificate = lazy(
  () => import("../../pages/GiftCertificate/GiftCertificate"),
);
const RabbitPublic = lazy(
  () => import("../../pages/RabbitPublic/RabbitPublic"),
);
const FatteningPublic = lazy(
  () => import("../../pages/FatteningPublic/FatteningPublic"),
);
const Partnership = lazy(() => import("../../pages/Partnership/Partnership"));
const International = lazy(
  () => import("../../pages/International/International"),
);
const Reviews = lazy(() => import("../../pages/Reviews/Reviews"));
const NpsSurvey = lazy(() => import("../../pages/NpsSurvey/NpsSurvey"));
const Vizytka = lazy(() => import("../../pages/Vizytka/Vizytka"));
// Додано: публічна сторінка «Як працює облік»
const HowAccountingWorks = lazy(
  () => import("../../pages/HowAccountingWorks/HowAccountingWorks"),
);

/**
 * Адмінка, розділ "З чого почати" та головні сторінки.
 * Потребує session для гейтингу /admin.
 */
// Додано (майданчик, крок 3)
const Market = lazy(() => import("../../pages/Market/Market"));

export function getCoreRoutes(session: Session | null) {
  return (
    <>
      {/* — АДМІН — */}
      <Route
        path="/admin"
        element={
          session ? (
            <ErrorBoundary
              boundaryName="Admin"
              fallbackTitle="Сталася помилка в адмін-панелі. Спробуйте перезавантажити."
            >
              <RequireOnline>
                <Admin session={session} />
              </RequireOnline>
            </ErrorBoundary>
          ) : (
            <Auth />
          )
        }
      />
      {/* — З ЧОГО ПОЧАТИ — */}
      <Route path="/beginner-guide" element={<BeginnerGuide />} />
      <Route path="/buying-rabbit" element={<BuyingRabbit />} />
      {/* Додано: сторінка "Види кролівництва" */}
      <Route path="/farming-types" element={<FarmingTypes />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/beginner-mistakes" element={<BeginnerMistakes />} />
      <Route path="/rabbit-myths" element={<RabbitMyths />} />
      <Route path="/glossary" element={<Glossary />} />
      <Route path="/rabbit-allergy" element={<RabbitAllergy />} />
      <Route path="/history" element={<History />} />
      <Route path="/rabbit-handling" element={<RabbitHandling />} />
      {/* — ГОЛОВНА — */}
      {/* Змінено: було <Home />; session потрібна плитці обліку */}
      <Route path="/" element={<Home session={session} />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/subscription" element={<Subscription />} />
      <Route path="/community" element={<Community />} />
      <Route path="/platforms" element={<Platforms />} />
      <Route path="/gift-certificate" element={<GiftCertificate />} />
      <Route path="/rabbit/:id" element={<RabbitPublic />} />
      <Route path="/fattening-public/:id" element={<FatteningPublic />} />
      <Route path="/partnership" element={<Partnership />} />
      <Route path="/international" element={<International />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/nps-survey" element={<NpsSurvey />} />
      <Route path="/vizytka" element={<Vizytka />} />
      <Route path="/how-accounting-works" element={<HowAccountingWorks />} />
      <Route path="/market" element={<Market session={session} />} />
    </>
  );
}
