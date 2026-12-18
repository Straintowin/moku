"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { RequestFieldsInput } from "@/components/request-fields";
import { LightingPreview } from "@/components/lighting-preview";
import { lamps } from "@/lib/lamps";
import { getRequestFields, requestStatuses, validateRequest, type LampOption, type RequestRow, type RequestStatus } from "@/lib/requests";
import { supabase } from "@/lib/supabase";

type AccountData = { role: "client" | "admin"; lamps: LampOption[]; requests: RequestRow[] };

export function Account({ initialLamp, lampName, registration, ordering, profile }: {
  initialLamp: string;
  lampName?: string;
  registration: boolean;
  ordering: boolean;
  profile: boolean;
}) {
  const [session, setSession] = useState<Session | null | undefined>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const accountParams = new URLSearchParams();
  if (initialLamp) accountParams.set("lamp", initialLamp);
  if (ordering) accountParams.set("order", "1");
  if (profile) accountParams.set("view", "profile");
  const loginHref = accountParams.size ? `/account?${accountParams}` : "/account";
  accountParams.set("mode", "register");
  const registerHref = `/account?${accountParams}`;


  useEffect(() => {
    const location = new URL(window.location.href);
    if (location.searchParams.has("error_code") || new URLSearchParams(location.hash.slice(1)).has("error_code")) {
      setError("Ссылка подтверждения недействительна или истекла. Попробуйте зарегистрироваться снова.");
    }
    const listener = supabase?.auth.onAuthStateChange((event, nextSession) => {
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        setSession(nextSession);
      }
    });
    return () => listener?.data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && registration) window.history.replaceState(null, "", loginHref);
  }, [session, registration, loginHref]);

  async function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    setError("");
    setRegistered(false);
    if (registration && (password.length < 8 || password !== fields.get("confirmation"))) {
      setError(password.length < 8 ? "Пароль должен содержать не менее 8 символов." : "Пароли не совпадают.");
      return;
    }
    setPending(true);
    try {
      if (registration) {
        const result = await supabase!.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: new URL(loginHref, window.location.origin).href },
        });
        if (result.error) {
          setError("Не удалось начать регистрацию. Проверьте адрес и требования к паролю или повторите попытку позже.");
        } else {
          setRegistered(true);
        }
      } else {
        const result = await supabase!.auth.signInWithPassword({ email, password });
        if (result.error) {
          setError(result.error.code === "email_not_confirmed"
            ? "Подтвердите почту по ссылке из письма, затем войдите."
            : "Войти не удалось. Проверьте почту и пароль или повторите попытку позже.");
        }
      }
    } catch {
      setError("Нет связи с сервисом авторизации. Проверьте подключение и повторите попытку.");
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    setPending(true);
    setError("");
    try {
      const result = await supabase!.auth.signOut({ scope: "local" });
      if (result.error) setError("Выйти не удалось. Повторите попытку.");
      else setSession(null);
    } catch {
      setError("Выйти не удалось. Проверьте подключение и повторите попытку.");
    } finally {
      setPending(false);
    }
  }

  if (!supabase) return <p className="catalog-state">Кабинет недоступен. Подключите тестовый проект Supabase по инструкции в README.</p>;
  if (session === undefined) return <p className="catalog-state" role="status">Проверяем вход…</p>;

  if (session) return (
    <>
      {error && <p role="alert" className="account-message">{error}</p>}
      <Dashboard key={session.user.id} user={session.user} initialLamp={initialLamp} ordering={ordering} profile={profile} signingOut={pending} signOut={signOut} />
    </>
  );

  return (
    <section className="account-auth">
      <h1>{registration ? "Регистрация" : "Вход"}</h1>
      {ordering && <p>{lampName ? `Войдите или создайте аккаунт, чтобы заказать ${lampName}.` : "Войдите или создайте аккаунт, чтобы оформить заказ."}</p>}
      <form className="account-dialog-fields" onSubmit={submitCredentials}>
        {error && <p className="account-message" role="alert">{error}</p>}
        {registered && <p className="account-message" role="status">Проверьте почту. Если адрес доступен для регистрации, вы получите ссылку подтверждения.</p>}
        <label>Электронная почта<input name="email" type="email" autoComplete="username" required /></label>
        <label>Пароль
          <input name="password" id="account-password" type={showPassword ? "text" : "password"}
            autoComplete={registration ? "new-password" : "current-password"}
            minLength={registration ? 8 : undefined} aria-describedby={registration ? "password-help" : undefined} required />
        </label>
        <div className="account-password-options">
          {registration && <p id="password-help">Минимум 8 символов.</p>}
          <button type="button" className="underline" aria-controls={registration ? "account-password account-confirmation" : "account-password"} onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? "Скрыть пароль" : "Показать пароль"}
          </button>
        </div>
        {registration && <label>Подтверждение пароля<input name="confirmation" id="account-confirmation" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required /></label>}
        <Button type="submit" disabled={pending}>
          {pending ? (registration ? "Регистрируем…" : "Входим…") : (registration ? "Зарегистрироваться" : "Войти")}
        </Button>
        <a className="underline" href={registration ? loginHref : registerHref}>
          {registration ? "Уже есть аккаунт? Войти" : "Создать аккаунт"}
        </a>
      </form>
    </section>
  );
}

type DialogState = { action: "create"; lampId: string } | { action: "edit" | "delete"; request: RequestRow };

function RequestDialog({ children, title, busy, close }: {
  children: ReactNode;
  title: string;
  busy: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog
      ref={ref}
      className="account-dialog"
      aria-labelledby="request-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
    >
      <h2 id="request-dialog-title">{title}</h2>
      {children}
    </dialog>
  );
}

function Dashboard({ user, initialLamp, ordering, profile, signingOut, signOut }: {
  user: Session["user"];
  initialLamp: string;
  ordering: boolean;
  profile: boolean;
  signingOut: boolean;
  signOut: () => Promise<void>;
}) {
  const [data, setData] = useState<AccountData | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<DialogState | null>(ordering ? { action: "create", lampId: initialLamp } : null);
  const [tab, setTab] = useState<"requests" | "profile">(profile ? "profile" : "requests");
  const [profileMessage, setProfileMessage] = useState<{ text: string; error: boolean }>();
  const displayName = typeof user.user_metadata.display_name === "string"
    ? user.user_metadata.display_name.trim().slice(0, 100)
    : "";
  const [filter, setFilter] = useState<RequestStatus | "all">("all");
  const [revision, setRevision] = useState(0);
  const userId = user.id;

  useEffect(() => {
    let active = true;
    const db = supabase!;
    async function load() {
      try {
        const [profile, lamps, requests] = await Promise.all([
          db.from("profiles").select("role").eq("id", userId).single(),
          db.from("lamps").select("id,name").order("name"),
          db.from("requests").select("id,lamp_id,name,comment,status,created_at").order("created_at", { ascending: false }),
        ]);
        if (profile.error || lamps.error || requests.error) throw new Error("Load failed");
        if (active) setData({ role: profile.data.role, lamps: lamps.data, requests: requests.data });
      } catch {
        if (active) {
          setData(null);
          setError("Не удалось загрузить заказы. Проверьте подключение и обновите список.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [revision, userId]);

  function reload() {
    setError("");
    setLoading(true);
    setRevision((current) => current + 1);
  }

  function open(next: DialogState | null) {
    setError("");
    setDialog(next);
  }

  async function mutate(
    operation: () => PromiseLike<{ error: unknown; data: unknown }>,
    success: string,
    failure: string,
  ) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const result = await operation();
      if (result.error || !result.data) throw new Error("Write failed");
      closeDialog();
      setNotice(success);
      reload();
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !dialog || dialog.action === "delete") return;
    const edit = dialog.action === "edit" ? dialog.request : null;
    const fields = getRequestFields(new FormData(event.currentTarget));
    fields.name = edit?.name ?? (displayName || fields.name);
    const problem = validateRequest(fields, data.lamps);
    if (problem) {
      setError(problem);
      return;
    }
    const table = supabase!.from("requests");
    await mutate(
      async () => {
        if (edit) return table.update(fields).eq("id", edit.id).select("id").single();
        if (!displayName) {
          const result = await supabase!.auth.updateUser({ data: { display_name: fields.name } });
          if (result.error) return result;
        }
        return table.insert(fields).select("id").single();
      },
      edit ? "Заказ обновлён." : "Заказ оформлен и поступил на рассмотрение.",
      "Сохранить заказ не удалось. Проверьте данные и повторите попытку.",
    );
  }

  const admin = data?.role === "admin";
  const visible = data?.requests.filter((request) => !admin || filter === "all" || request.status === filter) ?? [];
  const title = admin ? "Все заказы" : "Мои заказы";
  const canAct = !loading && !busy && !signingOut;
  function closeDialog() {
    open(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("order")) {
      url.searchParams.delete("order");
      url.searchParams.delete("lamp");
      window.history.replaceState(null, "", url);
    }
  }

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("display_name") ?? "").trim();
    setProfileMessage(undefined);
    if (!name || name.length > 100) {
      setProfileMessage({ text: "Укажите имя длиной до 100 символов.", error: true });
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase!.auth.updateUser({ data: { display_name: name } });
      if (error) throw error;
      setProfileMessage({ text: "Имя сохранено.", error: false });
    } catch {
      setProfileMessage({ text: "Не удалось сохранить имя. Повторите попытку.", error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-dashboard">
      <header className="account-heading">
        <h1>{admin ? "Управление заказами" : displayName ? `Здравствуйте, ${displayName}` : "Добро пожаловать в MOKU"}</h1>
      </header>
      <nav className="account-tabs" aria-label="Навигация кабинета">
        <button type="button" aria-current={tab === "requests" ? "page" : undefined} onClick={() => setTab("requests")}>{title}</button>
        <button type="button" aria-current={tab === "profile" ? "page" : undefined} onClick={() => setTab("profile")}>Профиль</button>
        <button type="button" disabled={signingOut || busy} onClick={signOut}>Выйти</button>
      </nav>
      {tab === "profile" ? (
        <section className="account-panel">
          <h2>Профиль</h2>
          <dl className="account-profile">
            <dt>Электронная почта</dt><dd>{user.email}</dd>
            <dt>Роль</dt><dd>{data ? (admin ? "Администратор" : "Клиент") : (loading ? "Загрузка…" : "Недоступна")}</dd>
          </dl>
          <form className="account-dialog-fields" onSubmit={saveName}>
            <label>Имя для заказов<input key={displayName} name="display_name" defaultValue={displayName} required maxLength={100} autoComplete="name" /></label>
            <Button type="submit" disabled={!canAct}>Сохранить имя</Button>
            {profileMessage && <p role={profileMessage.error ? "alert" : "status"}>{profileMessage.text}</p>}
          </form>
          {error && <p role="alert">{error}</p>}
        </section>
      ) : (
        <section className="account-panel" aria-busy={loading}>
          <div className="account-list-heading">
            <h2>{title}</h2>
            {data && !admin && <Button type="button" disabled={!canAct} onClick={() => open({ action: "create", lampId: "" })}>Новый заказ</Button>}
          </div>
          {notice && <p className="account-message" role="status">{notice}</p>}
          {error && (!dialog || admin) && <p className="account-message" role="alert">{error}</p>}
          {loading && <p className="account-state" role="status">Загружаем заказы…</p>}
          {!loading && !data && <Button type="button" onClick={reload}>Обновить список</Button>}
          {data && (
            <>
              <div className="account-list-controls">
                {admin && (
                  <label>Фильтр по статусу
                    <select value={filter} onChange={(event) => setFilter(event.target.value as RequestStatus | "all")}>
                      <option value="all">Все статусы</option>
                      {Object.entries(requestStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                )}
                <button type="button" className="underline" disabled={!canAct} onClick={reload}>Обновить список</button>
              </div>
              {!loading && visible.length === 0 && (
                <div className="account-state">
                  <h3>{!admin ? "У вас пока нет заказов" : filter === "all" ? "Заказов пока нет" : "Заказов с таким статусом нет"}</h3>
                  <p>{!admin ? "Выберите светильник и оформите первый заказ." : "Новые заказы появятся здесь после обновления списка."}</p>
                  {!admin && <a href="/#catalog" className="underline">Открыть каталог</a>}
                  {admin && filter !== "all" && <button type="button" className="underline" onClick={() => setFilter("all")}>Сбросить фильтр</button>}
                </div>
              )}
              <div className="account-request-list">
                {visible.map((request) => {
                  const lamp = lamps.find((item) => item.slug === request.lamp_id);
                  const name = data.lamps.find((item) => item.id === request.lamp_id)?.name ?? request.lamp_id;
                  return (
                    <article key={request.id} className="account-request">
                      {lamp && (
                        <div className="account-request-photo">
                          <LightingPreview lamp={lamp} preload={false} />
                        </div>
                      )}
                      <div className="account-request-copy">
                        <div className="account-request-title">
                          <h3>{name}</h3>
                          <span className="account-status" data-status={request.status}>{requestStatuses[request.status]}</span>
                        </div>
                        <time dateTime={request.created_at}>
                          {new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(request.created_at))}
                        </time>
                        <p>{request.name}</p>
                        {request.comment && <p className="account-request-comment">{request.comment}</p>}
                      </div>
                      {admin ? (
                        <form className="account-request-actions" key={request.status} onSubmit={(event) => {
                          event.preventDefault();
                          const status = new FormData(event.currentTarget).get("status");
                          void mutate(() => supabase!.rpc("set_request_status", { request_id: request.id, new_status: status }),
                            "Статус обновлён.", "Не удалось изменить статус. Обновите список и повторите попытку.");
                        }}>
                          <label>Статус
                            <select name="status" defaultValue={request.status}>
                              {Object.entries(requestStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                          </label>
                          <Button type="submit" size="sm" variant="outline" disabled={!canAct}>Изменить статус</Button>
                        </form>
                      ) : (
                        <div className="account-request-actions">
                          <Button type="button" size="sm" variant="ghost" disabled={!canAct} onClick={() => open({ action: "edit", request })}>Редактировать</Button>
                          <Button type="button" size="sm" variant="ghost" disabled={!canAct} onClick={() => open({ action: "delete", request })}>Удалить</Button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}
      {dialog && data?.role === "client" && (
        <RequestDialog
          title={dialog.action === "delete" ? "Удалить заказ?" : dialog.action === "edit" ? "Редактировать заказ" : "Новый заказ"}
          busy={busy}
          close={closeDialog}
        >
          {error && <p role="alert" className="account-message">{error}</p>}
          {dialog.action === "delete" ? (
            <div className="account-dialog-fields">
              <p>Заказ будет удалён из списка.</p>
              <div className="account-dialog-actions">
                <Button type="button" variant="outline" disabled={busy} onClick={closeDialog}>Отмена</Button>
                <Button type="button" variant="destructive" disabled={busy} onClick={() => {
                  void mutate(() => supabase!.from("requests").delete().eq("id", dialog.request.id).select("id").single(),
                    "Заказ удалён.", "Не удалось удалить заказ. Повторите попытку.");
                }}>Удалить заказ</Button>
              </div>
            </div>
          ) : (
            <form className="account-dialog-fields" onSubmit={save}>
              <RequestFieldsInput lamps={data.lamps} showName={dialog.action === "create" && !displayName} defaults={dialog.action === "create" ? {
                lamp_id: data.lamps.some((lamp) => lamp.id === dialog.lampId) ? dialog.lampId : "",
                name: displayName,
                comment: "",
              } : dialog.request} />
              {dialog.action === "create" && <p>{displayName ? `Имя для заказа — ${displayName}.` : "Имя сохранится в профиле для следующих заказов."}</p>}
              <div className="account-dialog-actions">
                <Button type="button" variant="outline" disabled={busy} onClick={closeDialog}>Отмена</Button>
                <Button type="submit" disabled={busy}>{dialog.action === "edit" ? "Сохранить изменения" : "Оформить заказ"}</Button>
              </div>
            </form>
          )}
        </RequestDialog>
      )}
    </section>
  );
}
