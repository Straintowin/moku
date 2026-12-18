# КТ-4 · Доставка MOKU

## Vercel и Supabase

1. В Vercel импортировать репозиторий `Straintowin/moku` через **Add New → Project**. Выбрать корень репозитория, Next.js, Node.js 24 и Production Branch `main`. Если Vercel не видит репозиторий, владелец даёт GitHub App доступ к MOKU.
2. В **Settings → Environment Variables** задать `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` для Production и Preview. Использовать значения из панели тестового проекта Supabase. Установить переменные до сборки или повторить деплой. Аккаунты, пароли и ключ с серверными привилегиями в Vercel для приложения не нужны.
3. Из связанного каталога выполнить `supabase migration list --linked` и `supabase db push --linked --dry-run`. Миграция `20261217000100` применялась в КТ-3 к тестовому проекту. Если целевая база та же и dry-run не показывает изменений, повторного применения не требуется. Если для нового проекта есть ожидающие миграции, сверить проект и список, затем применить `supabase db push --linked` после одобрения владельца.
4. В Supabase **Authentication → URL Configuration** поставить публичный Production URL как Site URL. Добавить точный адрес `https://<production-host>/account*` и при необходимости точный адрес Preview с путём `/account*`. Локальный адрес оставить, если он нужен для репетиции.
5. Дождаться статусной проверки Vercel в PR. На Preview и Production открыть `/api/health` и выполнить живые критерии приёмки клиентом. Тест удаляет созданный им заказ. Администратором проверить доступ к очереди. В сдачу включить публичный URL и хеш из `main`.

Ссылки: [Vercel Git integration](https://vercel.com/docs/git), [переменные Vercel](https://vercel.com/docs/environment-variables), [Supabase CLI](https://supabase.com/docs/reference/cli/introduction), [Supabase Auth Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

## Проверка живого заказа на Preview и Production

В защищённом локальном процессе задать `MOKU_TEST_EMAIL` и `MOKU_TEST_PASSWORD` для выделенного клиента, а `MOKU_LIVE_URL` установить в адрес проверяемого сайта. Выполнить:

```sh
npx playwright install chromium
npx playwright test --config playwright.live.config.ts
```

Если Preview требует входа в Vercel, запустить ручной сценарий с авторизованным браузером. CI на GitHub выполняет существующий набор без подключения к базе, а живые прогоны фиксируются отдельными логами. Внешние учётные данные не вставлять в команду, историю терминала, скриншоты или Git.

## Событие мониторинга

Vercel Runtime Logs показывают серверное событие для `/account` при отсутствии конфигурации Supabase. Оно содержит текст `[MOKU /account] Supabase configuration is missing.` без адресов, ключей и идентификаторов. Приложение сохраняет существующее сообщение о недоступности кабинета. На Hobby логи хранятся час.

Для демонстрации использовать отдельный изолированный Preview с тем же кодом и без Supabase-переменных. Открыть `/account`, затем в **Logs** выбрать Preview, уровень Error и маршрут `/account`. Сохранить кадр с маршрутом, временем и сообщением в `docs/kt4-monitoring.png`. В основном проекте оставить настроенные Production и Preview. В `DECISIONS.md` зафиксировать установленную причину и действие по устранению. [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime)

## Контролируемый откат

1. После ревью и слияния PR иметь два последовательных работоспособных Production-деплоя. Записать хеши, адреса и текущее состояние Supabase. Для репетиции выбрать предыдущий деплой, совместимый с той же схемой. Публикация намеренной поломки требует отдельного решения владельца.
2. В **Deployments** открыть меню непосредственно предыдущего Production-деплоя, выбрать **Instant Rollback**, подтвердить. Сопоставить хеш на Production и проверить главную, `/api/health` и живой заказ. Базу при откате приложения не откатывать.
3. Сделать скриншот **Deployments** с подтверждённым откатом и положить в `docs/kt4-rollback.png`.
4. В **Overview** нажать **Undo Rollback**, выбрать актуальный работоспособный Production-деплой и подтвердить. Альтернатива — `vercel promote <deployment-id>`. Проверить соответствие Production хешу `main` и статус автоназначения Production. Если для доказательства нужен следующий деплой, создать только согласованный документационный коммит.
5. В `DECISIONS.md` записать фактическую дату, причину, оба хеша, проверку работы после отката и способ восстановления автодеплоя. При учебной проверке между двумя исправными версиями так и указать.

[Документация Instant Rollback](https://vercel.com/docs/instant-rollback)
