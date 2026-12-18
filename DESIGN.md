# Визуальные правила MOKU

## Источник и тема

Источник токенов — существующий дизайн MOKU из коммита КТ-1 `dfc837f` и его реализация в `app/globals.css`. Отдельного UI-kit в Figma нет. Цвета, масштабы и размеры перенесены из действующего интерфейса. Каталог наследует шапку, подвал и карточку Shoji. Пустота и ошибка оформляются теми же разделителями, типографикой и кнопками.

Tailwind CSS v4 читает `@theme static` в `app/globals.css`. В JSX используются утилиты темы, например `bg-primary`, `text-body`, `rounded-card` и `shadow-card`. Для геометрии, зависящей от окна, CSS применяет именованные переменные. Базовый шаг Tailwind — 0.25rem, поэтому `p-4` даёт 1rem.

| Токен | Значение | Источник / назначение |
| --- | --- | --- |
| `--color-cream` | `#f2ede3` | Фон дневного режима и вечерний текст |
| `--color-beige` | `#d9c9b4` | Тёплый фон и вечерний фокус |
| `--color-wood` | `#a47b54` | Тон в вечернем режиме |
| `--color-brown` | `#251e18` | Дневной текст и вечерний фон |
| `--color-olive` | `#343d2c` | Дневной акцент |
| `--color-primary` | `var(--color-olive)` | Палитра и освещение MOKU |
| `--color-primary-hover` | `#49543e` | Палитра и освещение MOKU |
| `--color-on-primary` | `var(--color-cream)` | Палитра и освещение MOKU |
| `--color-surface` | Днём `var(--color-cream)`, вечером `var(--color-brown)` | Фон вторичного действия по палитре MOKU |
| `--color-ink` | Днём `var(--color-brown)`, вечером `var(--color-cream)` | Текст вторичного действия по палитре MOKU |
| `--color-evening-muted` | `color-mix(in srgb, var(--color-wood) 24%, var(--color-brown))` | Затемнённый фон при наведении на вторичное действие вечером |
| `--color-muted` | Днём `var(--color-beige)`, вечером `var(--color-evening-muted)` | Фон при наведении |
| `--color-secondary` | `var(--color-olive)` | Палитра и освещение MOKU |
| `--color-line` | `var(--color-beige)` | Палитра и освещение MOKU |
| `--shadow-card` | `0 5px 25px rgb(37 30 24 / 5%)` | Тень карточки из исходной темы MOKU |
| `--color-danger` | `#a52121` | Палитра MOKU, состояние danger |
| `--color-success` | `#276445` | Палитра MOKU, состояние success |
| `--font-editorial` | `Baskerville, "Times New Roman", serif` | Типографика MOKU · editorial |
| `--font-display` | `Didot, "Bodoni 72", var(--font-editorial)` | Типографика MOKU · display |
| `--radius-control` | `0` | Форма MOKU · control |
| `--radius-card` | `0` | Форма MOKU · card |
| `--text-title` | `1.5rem` | Типографика MOKU · title |
| `--text-body` | `1rem` | Типографика MOKU · body |
| `--text-caption` | `0.875rem` | Типографика MOKU · caption |
| `--font-body` | `"Helvetica Neue", Arial, sans-serif` | Типографика MOKU · body |
| `--font-description` | `"Times New Roman", serif` | Типографика MOKU · description |
| `--color-evening-primary` | `#505536` | Палитра и освещение MOKU |
| `--color-evening-hover` | `#606741` | Палитра и освещение MOKU |
| `--color-halo` | `#a15e2a42` | Палитра и освещение MOKU |
| `--color-lit-center` | `#ffbb63` | Палитра и освещение MOKU |
| `--color-lit-ambient` | `#bd672e88` | Палитра и освещение MOKU |
| `--color-lit-floor` | `#f69838ce` | Палитра и освещение MOKU |
| `--color-lit-edge` | `#d880362b` | Палитра и освещение MOKU |
| `--color-lit-shadow` | `#160b04e6` | Палитра и освещение MOKU |
| `--color-shadow-soft` | `#251e1870` | Палитра и освещение MOKU |
| `--color-shadow-deep` | `#251e18aa` | Палитра и освещение MOKU |
| `--color-mask` | `black` | Палитра и освещение MOKU |
| `--radius-pill` | `100vw` | Форма MOKU · pill |
| `--radius-circle` | `50%` | Форма MOKU · circle |
| `--text-wordmark` | `clamp(2.1rem, 2.72vw, 3.5rem)` | Типографика MOKU · wordmark |
| `--text-wordmark-mobile` | `1.65rem` | Типографика MOKU · wordmark-mobile |
| `--text-nav` | `clamp(0.7rem, 0.82vw, 1rem)` | Типографика MOKU · nav |
| `--text-nav-mobile` | `0.66rem` | Типографика MOKU · nav-mobile |
| `--text-eyebrow` | `clamp(0.85rem, 1.12vw, 1.4rem)` | Типографика MOKU · eyebrow |
| `--text-eyebrow-mobile` | `0.75rem` | Типографика MOKU · eyebrow-mobile |
| `--text-hero` | `clamp(5.5rem, min(8.3vw, 15svh), 11rem)` | Типографика MOKU · hero |
| `--text-hero-mobile` | `clamp(3.5rem, 9svh, 5rem)` | Типографика MOKU · hero-mobile |
| `--text-description` | `clamp(1.15rem, 1.47vw, 1.85rem)` | Типографика MOKU · description |
| `--text-description-mobile` | `1.1rem` | Типографика MOKU · description-mobile |
| `--text-action` | `clamp(0.9rem, 1.08vw, 1.2rem)` | Типографика MOKU · action |
| `--text-section` | `clamp(2.4rem, 4.5vw, 6rem)` | Типографика MOKU · section |
| `--text-section-copy` | `clamp(1rem, 1.25vw, 1.25rem)` | Типографика MOKU · section-copy |
| `--text-label` | `0.95rem` | Типографика MOKU · label |
| `--text-index` | `clamp(1rem, 1.05vw, 1.3rem)` | Типографика MOKU · index |
| `--text-motto` | `clamp(0.75rem, 0.9vw, 1.1rem)` | Типографика MOKU · motto |
| `--text-motto-mobile` | `clamp(0.6rem, 2.6vw, 0.8rem)` | Типографика MOKU · motto-mobile |
| `--spacing-wordmark-inset` | `0.36em` | Геометрия MOKU · wordmark-inset |
| `--spacing-nav` | `clamp(1rem, 3.3vw, 4rem)` | Геометрия MOKU · nav |
| `--spacing-nav-link` | `0.85rem` | Геометрия MOKU · nav-link |
| `--spacing-nav-compact` | `1.4vw` | Геометрия MOKU · nav-compact |
| `--spacing-switch` | `clamp(0.8rem, 2vw, 2.5rem)` | Геометрия MOKU · switch |
| `--spacing-switch-compact` | `0.65rem` | Геометрия MOKU · switch-compact |
| `--spacing-light-label` | `0.6em` | Геометрия MOKU · light-label |
| `--spacing-switch-track` | `3px` | Геометрия MOKU · switch-track |
| `--spacing-hero` | `2rem 0.5% max(6rem, 2rem + var(--header))` | Геометрия MOKU · hero |
| `--spacing-hero-mobile` | `1.5rem` | Геометрия MOKU · hero-mobile |
| `--spacing-hero-stack` | `clamp(1rem, 2svh, 1.5rem)` | Геометрия MOKU · hero-stack |
| `--spacing-hero-title` | `clamp(1rem, 3svh, 2.5rem) 0 clamp(1.8rem, 4svh, 4rem)` | Геометрия MOKU · hero-title |
| `--spacing-hero-rule` | `clamp(1.5rem, 4svh, 3rem)` | Геометрия MOKU · hero-rule |
| `--spacing-hero-action` | `clamp(2rem, 5.5svh, 4rem)` | Геометрия MOKU · hero-action |
| `--spacing-hero-action-mobile` | `1.35rem` | Геометрия MOKU · hero-action-mobile |
| `--spacing-action-gap` | `1em` | Геометрия MOKU · action-gap |
| `--spacing-action-padding` | `0.8em 2.5em` | Геометрия MOKU · action-padding |
| `--spacing-index` | `0.55em` | Геометрия MOKU · index |
| `--spacing-index-rule` | `0.75em` | Геометрия MOKU · index-rule |
| `--spacing-motto` | `0.9em` | Геометрия MOKU · motto |
| `--spacing-motto-mobile` | `0.5em` | Геометрия MOKU · motto-mobile |
| `--spacing-motto-rule` | `1.8em` | Геометрия MOKU · motto-rule |
| `--spacing-section` | `clamp(3.5rem, 7vw, 9rem)` | Геометрия MOKU · section |
| `--spacing-split` | `7vw` | Геометрия MOKU · split |
| `--spacing-card-top` | `clamp(2rem, 5vw, 5rem)` | Геометрия MOKU · card-top |
| `--spacing-stack` | `1.75rem` | Геометрия MOKU · stack |
| `--spacing-field` | `0.7rem` | Геометрия MOKU · field |
| `--spacing-footer` | `clamp(2rem, 4vw, 5rem)` | Геометрия MOKU · footer |
| `--spacing-footer-gap` | `1.25rem` | Геометрия MOKU · footer-gap |
| `--spacing-focus` | `5px` | Геометрия MOKU · focus |
| `--tracking-wordmark` | `0.36em` | Типографика MOKU · wordmark |
| `--tracking-wordmark-mobile` | `0.26em` | Типографика MOKU · wordmark-mobile |
| `--tracking-nav` | `0.09em` | Типографика MOKU · nav |
| `--tracking-label` | `0.05em` | Типографика MOKU · label |
| `--tracking-action` | `0.15em` | Типографика MOKU · action |
| `--tracking-eyebrow` | `0.11em` | Типографика MOKU · eyebrow |
| `--tracking-hero` | `-0.012em` | Типографика MOKU · hero |
| `--tracking-section` | `-0.03em` | Типографика MOKU · section |
| `--leading-description` | `1.29` | Типографика MOKU · description |
| `--leading-index` | `1.55` | Типографика MOKU · index |
| `--leading-copy` | `1.7` | Типографика MOKU · copy |

## Правила и проверяемые запреты

1. В компонентах запрещены литералы hex, RGB, HSL и классы стандартной палитры Tailwind вроде `bg-zinc-100`. Используйте семантические цвета темы.
2. Запрещены произвольные визуальные утилиты вроде `text-[15px]`, `rounded-[4px]` и `shadow-[…]`. Используйте токены категории.
3. Запрещены стандартные размеры текста, радиусы и тени Tailwind там, где у MOKU есть своя шкала. Используйте `text-body`, `text-caption`, `rounded-control`, `rounded-card` и `shadow-card`.
4. Запрещён inline `style` с цветом, типографикой, отступом, радиусом или тенью. Для повторяемых значений добавляйте токены в тему.
5. Запрещены интерактивные `div` или `span` с обработчиками. Используйте ссылку для перехода и кнопку для действия с видимым фокусом.
6. Запрещены отступы в квадратных скобках в JSX. Используйте стандартную шкалу Tailwind или токены геометрии MOKU.
7. Запрещено менять классы дополнительных экранов отдельным коммитом только со стилями. При визуальном изменении обновите также правила или токены.

## Композиция

Закреплённая шапка содержит навигацию, логотип и единственный переключатель освещения. На узком экране навигация занимает вторую строку, а возле переключателя остаются солнце и луна. У интерактивных элементов есть видимый фокус.

Первый экран сочетает название и описание слева с крупным снимком Shoji справа. Номера 01–04 ведут к началу, коллекции, рассказу о бренде и форме. На телефонах фотография располагается между заголовком и описанием. В коллекции используется крупный план решётки.

## Освещение

Два PNG 1024 × 1536 занимают одну рамку 2:3. Вечерний слой плавно проявляется поверх дневного. Маска смягчает внешние края ореола. Цвета страницы и свечение меняются за 800 мс. При включённом уменьшении движения переходы и плавная прокрутка отключаются.

## Страницы светильников

Карточки Shoji и Yuhi используют общую двухколоночную сетку и те же токены типографики, что и коллекция. В мобильной версии фотография располагается над описанием. Для Yuhi оба состояния занимают одну рамку 2:3 и используют одну маску прозрачности. Фон задаёт тема страницы, а вечерний ореол использует токен света MOKU. Маска ореола Shoji применяется только к его кадрам.

## Вход и кабинет

Ссылка кабинета в верхней навигации обозначена контурной иконкой с доступной подписью «Личный кабинет». Иконка наследует цвет навигации, размер берётся из существующего токена отступов. Вход, регистрация и кабинет используют штатные поля, кнопки и типографику MOKU.

### Кабинет и навигация

| Токен | Значение | Применение |
| --- | --- | --- |
| `--container-account-form` | `29rem` | Ширина форм входа, регистрации и модального окна. |
| `--container-account` | `66rem` | Максимальная ширина кабинета. |
| `--spacing-account-photo` | `5rem` | Колонка фотографии светильника в заявке. |
| `--text-account-heading` | `clamp(1.75rem, 3vw, 2.6rem)` | Заголовки кабинета и входа. |
| `--color-status-new` | `var(--color-line)` | Контур новой заявки. |
| `--color-status-reviewing` | `var(--color-wood)` | Контур заявки на рассмотрении. |
| `--color-status-closed` | `var(--color-secondary)`, вечером `var(--color-muted)` | Контур закрытой заявки. |

Статус всегда подписан текстом. Дневная и вечерняя фотографии карточек берутся из ресурсов каталога. Активный раздел меню обозначен тонкой линией. Текстовые разделы используют подчёркивание, а иконка кабинета — линию по нижней границе элемента.

## Коллекция на главной и кабинет

Экраны Shoji и Yuhi используют общий макет первого экрана, исходные фотографии и размеры типографики. Фотография показывается целиком в обоих режимах света. Нумерация остаётся видимой только внутри коллекции. При включённом уменьшении движения переходы выполняются без анимации.

Логотип остаётся по центру шапки. Ссылка «Мои заказы» и иконка профиля расположены рядом, иконка имеет размер `1.3em` относительно текста навигации. Формы и карточки используют существующие токены дневной и вечерней темы.
