import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import "./Auth.css";

// Додано режим "forgot" — відновлення пароля. Раніше було лише "login" та
// "register", тож користувач, що забув пароль, не мав способу повернути доступ.
type Mode = "login" | "register" | "forgot";

interface Props {
  returnTo?: string;
}

// Замінено: раніше returnTo за замовчуванням був "/registry" («Мої кролики»),
// тепер після входу і реєстрації за замовчуванням відкривається особистий кабінет.
export default function Auth({ returnTo = "/cabinet" }: Props) {
  // Додано: /auth?mode=register одразу відкриває вкладку «Реєстрація»
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<Mode>(
    searchParams.get("mode") === "register" ? "register" : "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Додано: перемикання видимості пароля (кнопка "око")
  const [showPassword, setShowPassword] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  // Додано: повідомлення про успіх (лист для відновлення надіслано)
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Додано: надсилає лист із посиланням для відновлення пароля.
  // Supabase повертає успіх і для неіснуючого email, тому не розкриваємо,
  // чи є такий акаунт. redirectTo веде на сторінку /reset-password (крок 2).
  async function handleForgot() {
    setError("");
    setInfo("");
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Введіть email, який ви вказували при реєстрації");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        if (error.message.toLowerCase().includes("rate limit")) {
          setError(
            "Забагато спроб. Зачекайте кілька хвилин і спробуйте ще раз",
          );
        } else {
          setError("Не вдалося надіслати лист. Спробуйте ще раз пізніше");
        }
      } else {
        setInfo(
          "Якщо такий акаунт існує, на пошту надіслано лист із посиланням для зміни пароля. Перевірте також папку Спам",
        );
      }
    } catch (err) {
      console.error("Помилка відновлення пароля:", err);
      setError(
        "Не вдалося надіслати лист. Перевірте з'єднання й спробуйте ще раз",
      );
    } finally {
      setLoading(false);
    }
  }

  // Додано: перемикання режиму з очищенням повідомлень
  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setInfo("");
    setShowPassword(false);
  }

  // Змінено: try/catch/finally — раніше виняток (напр. збій мережі) лишав
  // кнопку в стані "Завантаження..." назавжди.
  async function handleLogin() {
    setLoading(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setError(
            "Пошта ще не підтверджена. Перевірте вхідні (і папку Спам) та перейдіть за посиланням з листа",
          );
        } else {
          setError("Невірний email або пароль");
        }
      } else {
        navigate(returnTo);
      }
    } catch (err) {
      console.error("Помилка входу:", err);
      setError("Не вдалося увійти. Перевірте з'єднання й спробуйте ще раз");
    } finally {
      setLoading(false);
    }
  }

  // Змінено: інвайт-код тепер перевіряється й погашається в базі в момент
  // створення користувача (тригер handle_new_user читає його з метаданих
  // реєстрації). Раніше код перевірявся лише тут, у браузері, тому реєстрація
  // напряму через API обходила його, а збій mark_invite_code_used ігнорувався.
  // Перевірка validate_invite_code нижче лишилась лише для зрозумілих
  // повідомлень користувачу, захист забезпечує база.
  async function handleRegister() {
    setLoading(true);
    setError("");

    try {
      const cleanCode = inviteCode.trim().toUpperCase();

      if (!cleanCode) {
        setError("Введіть інвайт код");
        return;
      }

      // Крок 1: перевіряємо код через RPC-функцію (SECURITY DEFINER),
      // а не прямим SELECT — до логіну користувач анонімний, і прямий
      // SELECT з таблиці invite_codes блокується RLS, через що коди
      // завжди виглядали "неіснуючими", навіть коли існували.
      const { data: rpcData, error: codeError } = await supabase.rpc(
        "validate_invite_code",
        { code_input: cleanCode },
      );

      if (codeError) {
        setError("Помилка перевірки коду: " + codeError.message);
        return;
      }

      const codeResult = rpcData?.[0];

      if (!codeResult || !codeResult.code_exists) {
        setError(
          "Такого інвайт коду не існує. Перевірте правильність введення",
        );
        return;
      }

      if (codeResult.code_used) {
        setError("Цей інвайт код уже використаний");
        return;
      }

      // Крок 2: реєстрація. Код передається в метаданих: база перевіряє його
      // і позначає використаним атомарно разом зі створенням користувача.
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { invite_code: cleanCode } },
      });

      if (authError) {
        if (authError.message.toLowerCase().includes("database error")) {
          // База відхилила реєстрацію: код став недійсним (напр. його щойно
          // використав хтось інший) або інша помилка збереження
          setError(
            "Не вдалося зареєструватись. Можливо, інвайт код щойно використано. Спробуйте ще раз або зверніться до адміністратора",
          );
        } else {
          setError("Помилка реєстрації: " + authError.message);
        }
        return;
      }

      // Користувач створюється завжди (навіть коли потрібне підтвердження
      // пошти), тож відсутність id означає збій, а не "очікування підтвердження"
      if (!authData.user?.id) {
        setError("Не вдалося завершити реєстрацію. Спробуйте ще раз");
        return;
      }

      // Входимо одразу після реєстрації
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        setError("Зареєстровано! Тепер увійдіть вручну.");
        setMode("login");
        return;
      }

      navigate(returnTo);
    } catch (err) {
      console.error("Помилка реєстрації:", err);
      setError(
        "Не вдалося зареєструватись. Перевірте з'єднання й спробуйте ще раз",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>🐇 Облік кроликів </h1>

        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
          >
            Вхід
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => switchMode("register")}
          >
            Реєстрація
          </button>
        </div>

        <div className="auth-form">
          <input
            id="auth-email"
            name="email"
            type="email"
            placeholder="Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {/* Змінено: у режимі "forgot" поле пароля не показується; додано кнопку "око" */}
          {mode !== "forgot" && (
            <div className="auth-password-wrap">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Пароль"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="auth-eye"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Сховати пароль" : "Показати пароль"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          )}

          {mode === "register" && (
            <input
              id="auth-invite-code"
              name="inviteCode"
              type="text"
              placeholder="Інвайт код"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            />
          )}

          {error && <p className="auth-error">{error}</p>}
          {info && <p className="auth-success">{info}</p>}

          {/* Змінено: кнопка залежно від режиму (додано "forgot") */}
          <button
            className="auth-submit"
            onClick={
              mode === "login"
                ? handleLogin
                : mode === "register"
                  ? handleRegister
                  : handleForgot
            }
            disabled={loading}
          >
            {loading
              ? "Завантаження..."
              : mode === "login"
                ? "Увійти"
                : mode === "register"
                  ? "Зареєструватись"
                  : "Надіслати посилання"}
          </button>

          {/* Додано: перехід до відновлення пароля / назад до входу */}
          {mode === "login" && (
            <button
              type="button"
              className="auth-link"
              onClick={() => switchMode("forgot")}
            >
              Забули пароль?
            </button>
          )}
          {mode === "forgot" && (
            <button
              type="button"
              className="auth-link"
              onClick={() => switchMode("login")}
            >
              Назад до входу
            </button>
          )}
        </div>

        {mode === "register" && (
          <p className="auth-info">
            ℹ️ Реєстрація є платною. Для отримання інвайт-коду звертайтесь:
            <br />
            📧 <a href="mailto:rabbit.farming.ua@gmail.com">Наша пошта</a>
            <br />
            ✈️{" "}
            <a
              href="https://t.me/Dima_freelancer_recruiting_pit"
              target="_blank"
              rel="noreferrer"
            >
              Наш телеграм
            </a>
            <br />
            📋 <Link to="/subscription">Що входить у підписку →</Link>
          </p>
        )}
      </div>
    </div>
  );
}
