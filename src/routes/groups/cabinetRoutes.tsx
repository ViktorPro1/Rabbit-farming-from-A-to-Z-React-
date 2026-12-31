/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { Route } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import Auth from "../../pages/Auth/Auth";
import ErrorBoundary from "../../components/ErrorBoundary/ErrorBoundary";
import RequireOnline from "../../components/RequireOnline/RequireOnline";
import AccessGuard from "../../components/AccessGuard/AccessGuard";
import type { ReactNode } from "react";

const RabbitRegistry = lazy(
  () => import("../../pages/RabbitRegistry/RabbitRegistry"),
);
const RabbitEdit = lazy(() => import("../../pages/RabbitEdit/RabbitEdit"));
const Archive = lazy(() => import("../../pages/Archive/Archive"));
const Matings = lazy(() => import("../../pages/Matings/Matings"));
const Paddocks = lazy(() => import("../../pages/Paddocks/Paddocks"));
const Fattening = lazy(() => import("../../pages/Fattening/Fattening"));
const Quarantine = lazy(() => import("../../pages/Quarantine/Quarantine"));
const Statistics = lazy(() => import("../../pages/Statistics/Statistics"));
const MyVaccinations = lazy(
  () => import("../../pages/MyVaccinations/MyVaccinations"),
);
const MyTreatments = lazy(
  () => import("../../pages/MyTreatments/MyTreatments"),
);
const DisinfectionLog = lazy(
  () => import("../../pages/DisinfectionLog/DisinfectionLog"),
);
const CageSearch = lazy(() => import("../../pages/CageSearch/CageSearch"));
const GrainCalculator = lazy(
  () => import("../../pages/GrainCalculator/GrainCalculator"),
);
const GrainRecipesHistory = lazy(
  () => import("../../pages/GrainRecipesHistory/GrainRecipesHistory"),
);
const Weighing = lazy(() => import("../../pages/Weighing/Weighing"));
const Pedigree = lazy(() => import("../../pages/Pedigree/Pedigree"));
const CalendarPage = lazy(
  () => import("../../pages/CalendarPage/CalendarPage"),
);
const FinancesPage = lazy(
  () => import("../../pages/FinancesPage/FinancesPage"),
);
const AptechkaPage = lazy(
  () => import("../../pages/AptechkaPage/AptechkaPage"),
);
const CostAnalysis = lazy(
  () => import("../../pages/CostAnalysis/CostAnalysis"),
);
// Додано: зведення 24-сг
const Report24sg = lazy(() => import("../../pages/Report24sg/Report24sg"));
// Додано: бонітування кролів
const MyGrading = lazy(() => import("../../pages/MyGrading/MyGrading"));
const FeedStockPage = lazy(
  () => import("../../pages/FeedStockPage/FeedStockPage"),
);
const BreedingPlan = lazy(
  () => import("../../pages/BreedingPlan/BreedingPlan"),
);
const NumberingPage = lazy(
  () => import("../../pages/NumberingPage/NumberingPage"),
);
const Chat = lazy(() => import("../../pages/Chat/Chat"));
const Backup = lazy(() => import("../../pages/Backup/Backup"));
// Додано: сторінка особистого кабінету (замість спливаючого вікна)
const Cabinet = lazy(() => import("../../pages/Cabinet/Cabinet"));
// Додано: сторінка встановлення нового пароля (посилання з листа відновлення)
const ResetPassword = lazy(
  () => import("../../pages/ResetPassword/ResetPassword"),
);

/**
 * Обгортає елемент сторінки кабінету власним ErrorBoundary,
 * щоб падіння однієї сторінки (напр. Statistics) не забирало
 * з собою весь застосунок — тільки цю секцію.
 *
 * AccessGuard додано тут (в одному місці), а не в кожному Route
 * окремо — тому термін доступу перевіряється для всіх кабінетних
 * сторінок автоматично, без правок нижче.
 */
function withCabinetBoundary(name: string, element: ReactNode) {
  return (
    <ErrorBoundary
      boundaryName={name}
      fallbackTitle={`Сталася помилка на сторінці «${name}». Спробуйте перезавантажити.`}
    >
      <RequireOnline>
        <AccessGuard>{element}</AccessGuard>
      </RequireOnline>
    </ErrorBoundary>
  );
}

/**
 * Додано: те саме, що withCabinetBoundary, але БЕЗ AccessGuard.
 * Лише для сторінки /cabinet: користувач із простроченим доступом має
 * бачити, що саме сталося з підпискою, а не порожній екран блокування.
 * Дані обліку на цій сторінці при простроченні не показуються (див. Cabinet.tsx).
 */
function withCabinetBoundaryOpen(name: string, element: ReactNode) {
  return (
    <ErrorBoundary
      boundaryName={name}
      fallbackTitle={`Сталася помилка на сторінці «${name}». Спробуйте перезавантажити.`}
    >
      <RequireOnline>{element}</RequireOnline>
    </ErrorBoundary>
  );
}

/**
 * Особистий кабінет — усі маршрути потребують активної сесії.
 */
export function getCabinetRoutes(session: Session | null) {
  return (
    <>
      {/* Додано: не потребує сесії на вході, сесію створює посилання з листа */}
      <Route path="/reset-password" element={<ResetPassword />} />
      {/* Додано: сторінка кабінету, відкривається з аватара в шапці */}
      <Route
        path="/cabinet"
        element={
          session ? (
            withCabinetBoundaryOpen("Cabinet", <Cabinet session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/registry"
        element={
          session ? (
            withCabinetBoundary(
              "RabbitRegistry",
              <RabbitRegistry session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/registry/edit/:id"
        element={
          session ? (
            withCabinetBoundary("RabbitEdit", <RabbitEdit session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/archive"
        element={
          session ? (
            withCabinetBoundary("Archive", <Archive session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/matings"
        element={
          session ? (
            withCabinetBoundary("Matings", <Matings session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/paddocks"
        element={
          session ? (
            withCabinetBoundary("Paddocks", <Paddocks session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/fattening"
        element={
          session ? (
            withCabinetBoundary("Fattening", <Fattening session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/quarantine"
        element={
          session ? (
            withCabinetBoundary("Quarantine", <Quarantine session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/statistics"
        element={
          session ? (
            withCabinetBoundary("Statistics", <Statistics session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/my-vaccinations"
        element={
          session ? (
            withCabinetBoundary(
              "MyVaccinations",
              <MyVaccinations session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/my-treatments"
        element={
          session ? (
            withCabinetBoundary(
              "MyTreatments",
              <MyTreatments session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/disinfection-log"
        element={
          session ? (
            withCabinetBoundary(
              "DisinfectionLog",
              <DisinfectionLog session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/cage-search"
        element={
          session ? (
            withCabinetBoundary("CageSearch", <CageSearch session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/grain-calculator"
        element={
          session ? (
            withCabinetBoundary(
              "GrainCalculator",
              <GrainCalculator session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/grain-recipes-history"
        element={
          session ? (
            withCabinetBoundary(
              "GrainRecipesHistory",
              <GrainRecipesHistory session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/weighing"
        element={
          session ? (
            withCabinetBoundary("Weighing", <Weighing session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/pedigree"
        element={
          session ? (
            withCabinetBoundary("Pedigree", <Pedigree session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/my-calendar"
        element={
          session ? (
            withCabinetBoundary(
              "CalendarPage",
              <CalendarPage session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/finances"
        element={
          session ? (
            withCabinetBoundary(
              "FinancesPage",
              <FinancesPage session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/aptechka"
        element={
          session ? (
            withCabinetBoundary(
              "AptechkaPage",
              <AptechkaPage session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/cost-analysis"
        element={
          session ? (
            withCabinetBoundary(
              "CostAnalysis",
              <CostAnalysis session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      {/* Додано: бонітування кролів */}
      <Route
        path="/my-grading"
        element={
          session ? (
            withCabinetBoundary("MyGrading", <MyGrading session={session} />)
          ) : (
            <Auth />
          )
        }
      />
      {/* Додано: зведення 24-сг */}
      <Route
        path="/report-24sg"
        element={
          session ? (
            withCabinetBoundary(
              "Report24sg",
              <Report24sg session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/feed-stock"
        element={
          session ? (
            withCabinetBoundary(
              "FeedStockPage",
              <FeedStockPage session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/breeding-plan"
        element={
          session ? (
            withCabinetBoundary(
              "BreedingPlan",
              <BreedingPlan session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/numbering"
        element={
          session ? (
            withCabinetBoundary(
              "NumberingPage",
              <NumberingPage session={session} />,
            )
          ) : (
            <Auth />
          )
        }
      />
      <Route
        path="/chat"
        element={session ? withCabinetBoundary("Chat", <Chat />) : <Auth />}
      />
      <Route
        path="/backup"
        element={
          session ? (
            <ErrorBoundary
              boundaryName="Backup"
              fallbackTitle="Сталася помилка на сторінці «Резервна копія». Спробуйте перезавантажити."
            >
              <RequireOnline>
                <Backup session={session} />
              </RequireOnline>
            </ErrorBoundary>
          ) : (
            <Auth />
          )
        }
      />
    </>
  );
}
