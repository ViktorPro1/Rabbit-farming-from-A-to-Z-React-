import {
  useEffect,
  useState,
  useCallback,
  useRef,
  lazy,
  Suspense,
} from "react";
import { BrowserRouter } from "react-router-dom";
import { supabase } from "./lib/supabase";
import { logError } from "./lib/logError";
import type { Session } from "@supabase/supabase-js";
import CopyProtection from "./components/CopyProtection/CopyProtection";

// Змінено: WelcomePopup, CookieConsentBanner і DonationPopup тепер lazy
// (було звичайні імпорти). Вони не потрібні для першого малювання сторінки,
// а CSS банера cookie блокував відображення (PageSpeed: ~620 мс).
// Усі три position: fixed, тому їх пізня поява не зсуває макет.
const WelcomePopup = lazy(
  () => import("./components/WelcomePopup/WelcomePopup"),
);
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
// Додано: нижня панель для телефонів
import BottomNav from "./components/BottomNav/BottomNav";
import { UpdatePrompt } from "./components/UpdatePrompt/UpdatePrompt";
import Breadcrumbs from "./components/Breadcrumbs/Breadcrumbs";
import AppRoutes from "./routes/AppRoutes";
// Змінено: було import CookieConsentBanner from "./components/CookieConsent/CookieConsent";
const CookieConsentBanner = lazy(
  () => import("./components/CookieConsent/CookieConsent"),
);
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import RouteScrollReset from "./components/RouteScrollReset/RouteScrollReset";
import { usePublicPresence } from "./hooks/usePublicPresence";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import PrintButton from "./components/PrintButton/PrintButton";
const Assistant = lazy(() => import("./components/Assistant/Assistant"));
const AssistantPromo = lazy(
  () => import("./components/AssistantPromo/AssistantPromo"),
);
// Додано: віконце "ця функція вже є в обліку" на сторінках тем.
const CabinetPromo = lazy(
  () => import("./components/CabinetPromo/CabinetPromo"),
);
// Додано: сніг на весь екран (новорічні свята). Показується автоматично
// у святковий період (див. useFestiveMode). Гірлянда рендериться окремо — всередині Hero.
const FestiveSnow = lazy(
  () => import("./components/FestiveEffects/FestiveSnow"),
);
import "./print.css";
import "./App-states.css";
import { FontSizeProvider } from "./features/font-size/FontSizeProvider";
import { useTVNavigation } from "./hooks/useTVNavigation";
// Змінено: було import DonationPopup from "./components/DonationPopup/DonationPopup";
const DonationPopup = lazy(
  () => import("./components/DonationPopup/DonationPopup"),
);
import MetaPixelTracker from "./components/MetaPixelTracker/MetaPixelTracker";
// Додано: святковий режим (автоматично за датою)
import { useFestiveMode } from "./hooks/useFestiveMode";
// Додано: реєстрація WebMCP-інструментів для ШІ-агентів (прогресивне покращення,
// без підтримки браузера нічого не робить).
import WebMCPRegistrar from "./components/WebMCPRegistrar/WebMCPRegistrar";

// ─────────────────────────────────────────────
// Фікс бага: Facebook іноді додає невидимий юнікод-символ
// (напр. U+2061 "FUNCTION APPLICATION") перед посиланням у дописі,
// щоб уникнути повторної генерації link preview. Через це браузер
// переходить не на "/", а на "/⁡", і React Router не знаходить
// такий маршрут -> показує 404. Ця функція очищує pathname
// від подібних невидимих символів ще до рендеру роутів.
function cleanInvisibleUnicodeFromPath() {
  const invisibleCharsRegex = /[\u200B-\u200D\uFEFF\u2060-\u2064\u00AD]/g;
  const { pathname, search, hash } = window.location;
  const cleanPath = pathname.replace(invisibleCharsRegex, "");

  if (cleanPath !== pathname) {
    window.history.replaceState({}, "", (cleanPath || "/") + search + hash);
  }
}

// ─────────────────────────────────────────────
function SubscriptionExpired() {
  async function handleLogout() {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      logError("SubscriptionExpired.handleLogout", error);
    }
  }

  return (
    <div className="app-state-screen">
      <div className="app-state-card app-state-card--wide">
        <div className="app-state-icon app-state-icon--lg">🔒</div>
        <h2 className="app-state-title app-state-title--lg">
          Підписка закінчилась
        </h2>

        <p className="app-state-desc app-state-desc--lg">
          Вибачте, ваша підписка була деактивована. Для поновлення доступу
          зверніться до адміністратора:
        </p>

        <p className="app-state-link-row">
          📧{" "}
          <a
            href="mailto:rabbit.farming.ua@gmail.com"
            className="app-state-link"
          >
            rabbit.farming.ua@gmail.com
          </a>
        </p>

        <p className="app-state-link-row app-state-link-row--last">
          ✈️{" "}
          <a
            href="https://t.me/Dima_freelancer_recruiting_pit"
            target="_blank"
            rel="noreferrer"
            className="app-state-link"
          >
            Telegram
          </a>
        </p>

        <button onClick={handleLogout} className="app-state-btn">
          Вийти
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Додано: сніг показується лише у святковий період;
// fallback={null} — збій ефекту не ламає сайт.
function FestiveLayer() {
  const enabled = useFestiveMode();
  if (!enabled) return null;
  return (
    <ErrorBoundary boundaryName="FestiveSnow" fallback={null}>
      <Suspense fallback={null}>
        <FestiveSnow />
      </Suspense>
    </ErrorBoundary>
  );
}

// ─────────────────────────────────────────────
function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(true);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Лічильник запитів: getSession і onAuthStateChange можуть викликати
  // checkProfile майже одночасно, застарілу відповідь ігноруємо.
  const profileRequestRef = useRef(0);

  const checkProfile = useCallback(async (userId: string) => {
    const requestId = ++profileRequestRef.current;
    try {
      // maybeSingle: відсутній профіль — це data = null без помилки,
      // а не виняток, тому його можна відрізнити від технічного збою.
      const { data, error } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .maybeSingle();

      if (requestId !== profileRequestRef.current) return;
      if (error) throw error;

      setHasProfile(!!data);
    } catch (error) {
      if (requestId !== profileRequestRef.current) return;
      logError("App.checkProfile", error);
      // Технічний збій (мережа, супабейз) не змінює попередній стан:
      // не показуємо хибний SubscriptionExpired і не відкриваємо
      // доступ, якщо профіль уже було визнано відсутнім.
    }
    setLoading(false);
  }, []);

  usePublicPresence();
  useTVNavigation();

  // Фікс 404 з невидимим символом Facebook — виконується один раз
  // на старті, до того як React Router почне обробляти шлях.
  useEffect(() => {
    cleanInvisibleUnicodeFromPath();
  }, []);

  useEffect(() => {
    if (!loading) {
      const splash = document.getElementById("splash");
      if (splash) {
        splash.classList.add("splash--hidden");
        setTimeout(() => splash.remove(), 400);
      }
    }
  }, [loading]);

  useEffect(() => {
    const updateStatus = () => setIsOffline(!navigator.onLine);

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    updateStatus();

    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoadingTimeout(true);
    }, 30000);

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        if (session) checkProfile(session.user.id);
        else setLoading(false);
      })
      .catch((error) => {
        logError("App.getSession", error);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        checkProfile(session.user.id);
      } else {
        // Вихід із акаунта: скасовуємо запит, що ще виконується
        profileRequestRef.current++;
        setHasProfile(true);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, [checkProfile]);

  if (loading && loadingTimeout) {
    return (
      <div className="app-state-screen">
        <div className="app-state-card">
          <div className="app-state-icon">📡</div>
          <h2 className="app-state-title app-state-title--sm">
            Не вдалося підключитися
          </h2>
          <p className="app-state-desc app-state-desc--lg">
            Перевірте інтернет і спробуйте ще раз.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="app-state-btn"
          >
            Оновити сторінку
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="app-state-screen app-state-screen--loading">
        Завантаження...
      </div>
    );
  }

  if (session && !hasProfile) return <SubscriptionExpired />;

  return (
    <FontSizeProvider>
      <ErrorBoundary>
        {/* Змінено: DonationPopup і CookieConsentBanner обгорнуто в Suspense
            (вони lazy). fallback={null} — поки вантажаться, нічого не показуємо. */}
        <Suspense fallback={null}>
          <DonationPopup />
        </Suspense>
        <CopyProtection />
        <Suspense fallback={null}>
          <CookieConsentBanner />
        </Suspense>
        <BrowserRouter>
          <MetaPixelTracker />
          {/* Додано: має бути всередині BrowserRouter (використовує useNavigate) */}
          <WebMCPRegistrar />
          {isOffline && (
            <div className="offline-banner" role="status">
              Немає з'єднання з інтернетом — показано збережену версію платформи
            </div>
          )}
          {/* Змінено: WelcomePopup тепер lazy, тому в Suspense */}
          <Suspense fallback={null}>
            <WelcomePopup />
          </Suspense>
          {/* Додано: сніг (лише у святковий період) */}
          <FestiveLayer />
          <ErrorBoundary boundaryName="Assistant" fallback={null}>
            <Suspense fallback={null}>
              <Assistant />
              <AssistantPromo />
            </Suspense>
          </ErrorBoundary>
          {/* Додано: віконце про функції обліку (не показується залогіненим);
              fallback={null} - збій не ламає сайт */}
          <ErrorBoundary boundaryName="CabinetPromo" fallback={null}>
            <Suspense fallback={null}>
              <CabinetPromo session={session} />
            </Suspense>
          </ErrorBoundary>
          <Header session={session} />
          <div className="breadcrumbs-wrap">
            <Breadcrumbs />
          </div>
          <RouteScrollReset />
          <AppRoutes session={session} />
          <PrintButton />
          <ScrollToTop />
          <Footer />
          {/* Додано: нижня панель (видно лише на телефонах) */}
          <BottomNav session={session} />
          <UpdatePrompt />
        </BrowserRouter>
      </ErrorBoundary>
    </FontSizeProvider>
  );
}

export default App;
