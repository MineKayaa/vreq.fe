---
trigger: always_on
---

Frontend Rules

Stack: Vite + React + TypeScript + Tailwind CSS + i18next.
Organizasyon: layer-based (tip bazlı).


1. Klasör Yapısı
src/
├── app/                   # uygulama iskeleti: router, providers, layout
│   ├── providers/         # ThemeProvider, QueryProvider, AuthProvider sarmalı
│   ├── routes/            # route tanımları, lazy sayfa import'ları
│   ├── layouts/           # AppLayout, AuthLayout, DashboardLayout
│   └── pages/             # route'lara bağlanan ince sayfa component'leri
│
├── assets/                # statik dosyalar
│   ├── fonts/
│   ├── images/
│   └── icons/             # inline SVG'ler (React component olarak)
│
├── components/            # uygulama geneli, yeniden kullanılabilir UI
│   ├── ui/                # atomik primitiveler (Button, Input, Modal, Toast)
│   ├── layout/            # Header, Sidebar, Container, PageShell
│   └── feedback/          # Loader, EmptyState, ErrorBoundary
│
├── constants/             # sabit değerler
│   ├── routes.ts          # ROUTES.HOME, ROUTES.LOGIN
│   ├── config.ts          # APP_NAME, PAGINATION_SIZE
│   └── index.ts           # re-export
│
├── context/               # React Context'leri
│   ├── AuthContext.tsx
│   ├── ThemeContext.tsx
│   └── index.ts
│
├── hooks/                 # ortak hook'lar (useDebounce, useMediaQuery, useAuth)
│
├── locales/               # i18n çeviri dosyaları
│   ├── tr/
│   │   ├── common.json
│   │   └── auth.json
│   └── en/
│       ├── common.json
│       └── auth.json
│
├── services/              # dış dünya iletişimi
│   ├── api/               # axios/fetch client + interceptor
│   │   └── client.ts
│   ├── auth.service.ts    # login, register, refreshToken
│   └── user.service.ts    # getUser, updateProfile
│
├── styles/                # global stiller
│   ├── globals.css        # tailwind direktifleri + CSS değişkenleri
│   └── fonts.css          # @font-face tanımları
│
├── types/                 # ortak TypeScript tipleri
│   ├── api.ts             # ApiResponse, ApiError
│   ├── user.ts
│   └── index.ts
│
├── utils/                 # saf yardımcı fonksiyonlar
│   ├── formatDate.ts
│   ├── cn.ts              # clsx + tailwind-merge
│   └── validation/        # zod şemaları
│
├── App.tsx                # provider'ları ve router'ı sarmalayan kök
├── i18n.ts                # i18next kurulumu
├── main.tsx               # entry point
└── vite-env.d.ts          # Vite tipleri
Katman Kuralları

app/ tek yönlüdür: diğer klasörleri kullanır, diğerleri app/'ten import etmez.
services/ ve context/ birbirini doğrudan çağırmaz. Context, servisi useEffect veya event handler üzerinden çağırır.
utils/ saf tutulur — React, DOM, context, store yok. Hook gerekiyorsa hooks/'a yazılır.
components/ui/ brand-agnostic ve veri-agnostik: fetch yok, context yok, servis çağrısı yok. Sadece prop alıp UI dönen primitiveler.
constants/ her sabiti tutar. Magic number/string component'te görünmez.
app/pages/ ince: layout + component'leri birleştirir, fetch/mutation doğrudan orada yapılmaz — hook'a veya servise taşınır.


2. İsimlendirme
TürKuralÖrnekComponent dosyasıPascalCasePrimaryButton.tsxContext dosyasıPascalCase + ContextAuthContext.tsxHook dosyasıcamelCase, use prefixuseDebounce.tsService dosyasıcamelCase + .service.tsauth.service.tsUtil dosyasıcamelCaseformatDate.tsType dosyasıcamelCaseuser.ts, api.tsLocale dosyasıküçük harf, kebabcommon.json, auth.jsonConstant değerSCREAMING_SNAKEMAX_RETRY_COUNTKlasörkebab-case veya camelCase (tutarlı kal)components/Booleanis/has/can/shouldisLoading, hasAccessEvent handlerhandle / prop'ta onhandleClick / onClick

3. Import Düzeni
tsconfig.json ve vite.config.ts'de @/* → src/* alias'ı tanımlı olmalı.
ts// 1. React / framework
import { useState, useEffect } from 'react';

// 2. 3rd party
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';

// 3. Absolute (@/...)
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { ROUTES } from '@/constants';

// 4. Relative (sadece aynı klasör)
import { LoginForm } from './LoginForm';

// 5. Tipler (type-only import)
import type { User } from '@/types';

// 6. Stiller (en son)
import './LoginPage.css';

Başka klasöre çıkmak için @/... kullan; ../../.. yasak.
Tiplerde import type { ... } tercih et.


4. Component Kuralları

Named export tercih et. Default export sadece app/pages/ altındaki lazy-loaded sayfalarda.
Props tipi component üstünde, Props veya ComponentNameProps:

tsx  type ButtonProps = {
    variant?: 'primary' | 'ghost';
    children: React.ReactNode;
  };

  export function Button({ variant = 'primary', children }: ButtonProps) { ... }

Fetch/mutation component içinde yapılmaz, hook veya servise taşınır.
Conditional render: iç içe ternary yasak, early return veya && kullan.
className birleştirme: @/utils/cn (clsx + tailwind-merge).
100+ satır component'i böl; alt parçalar aynı klasöre iner.


5. Stil Kuralları (Tailwind)
Design Token'lar
Tüm renk/spacing/font tailwind.config.ts'te tanımlı. Component'te hex/px hardcode yok.
ts// tailwind.config.ts
theme: {
  extend: {
    colors: {
      bg: 'hsl(var(--bg) / <alpha-value>)',
      fg: 'hsl(var(--fg) / <alpha-value>)',
      accent: 'hsl(var(--accent) / <alpha-value>)',
      muted: 'hsl(var(--muted) / <alpha-value>)',
      border: 'hsl(var(--border) / <alpha-value>)',
    },
    fontFamily: {
      display: ['"Your Display Font"', 'serif'],
      sans: ['"Your Body Font"', 'system-ui'],
    },
  },
}
styles/globals.css:
css@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: 0 0% 100%;
  --fg: 240 10% 10%;
  --accent: 240 80% 60%;
  --muted: 240 5% 45%;
  --border: 240 6% 90%;
  --radius: 0.5rem;
}

.dark {
  --bg: 240 10% 6%;
  --fg: 0 0% 98%;
  --accent: 240 90% 70%;
  --muted: 240 5% 60%;
  --border: 240 6% 18%;
}
Yazım Kuralları

Class sırası: layout → box model → typography → visual → interactive → responsive.
prettier-plugin-tailwindcss kurulu olmalı; sıralamayı Prettier yapar.
Mobile-first: md:, lg: override için.
Dark mode: dark: variant'ı, JS ile class değişimi değil.
Uzun class'ları cn() ile değişkene taşı:

tsx  const base = 'inline-flex items-center justify-center rounded-md font-medium transition';
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent/90',
    ghost: 'bg-transparent hover:bg-muted/10',
  };
Yapılmaz

Inline style={{ ... }} sadece dinamik değerler için (transform, hesaplanan width).
Global selector (body, *, h1) globals.css dışında yasak.
!important yerine Tailwind ! prefix'i (!mt-0) — sadece zorunlu hallerde ve yorumla.

API / Services Katmanı

services/api/client.ts tek bir axios/fetch instance'ı. Interceptor'lar burada (token ekleme, 401 handle, error normalize).
Her domain için ayrı servis: auth.service.ts, user.service.ts.
Servis fonksiyonu tek iş yapar, tek şey döner:

ts  // services/auth.service.ts
  export async function login(payload: LoginPayload): Promise<User> {
    const { data } = await apiClient.post<ApiResponse<User>>('/auth/login', payload);
    return UserSchema.parse(data.data);
  }

Response tipleri Zod ile parse edilir (utils/validation/).
Component servisi direkt çağırmaz — TanStack Query hook'u üzerinden:

ts  // hooks/useLoginMutation.ts
  export function useLoginMutation() {
    return useMutation({ mutationFn: authService.login });
  }

9. TypeScript

strict: true açık.
any yasak — unknown + type guard.
Enum yerine as const object veya string literal union:

ts  export const USER_ROLE = { ADMIN: 'admin', USER: 'user' } as const;
  export type UserRole = typeof USER_ROLE[keyof typeof USER_ROLE];

Public fonksiyonlarda return type yaz, içerde infer'a bırak.
! non-null assertion'dan kaçın — önce güvenli kontrol.


10. Environment & Config

.env.local, .env.development, .env.production commit edilmez.
Vite'ta env değişkenleri VITE_ prefix'li.
.env.example commit edilir, tüm gerekli anahtarlar placeholder değerle.
constants/env.ts içinde Zod ile parse:

ts  const envSchema = z.object({
    VITE_API_URL: z.string().url(),
    VITE_SENTRY_DSN: z.string().optional(),
  });
  export const env = envSchema.parse(import.meta.env);

11. Kod Kalitesi

ESLint + Prettier kurulu, lint ve format script'leri package.json'da.
Husky + lint-staged ile commit öncesi otomatik.
Commit: Conventional Commits (feat:, fix:, chore:, refactor:).
PR öncesi: pnpm typecheck && pnpm lint && pnpm build hepsi geçmeli.


12. Performans

Route sayfaları React.lazy + <Suspense> ile split edilir (app/routes/ içinde).
Görseller <img loading="lazy" />, mümkünse webp/avif.
useMemo/useCallback prematüre değil, profile edip eklenir.
Uzun listelerde tanstack-virtual.
Tailwind content path'leri doğru ayarlı olmalı (dead CSS budanır).


13. Erişilebilirlik (A11y)

Buton görünümlü <div> yasak — <button type="button">.
<img>'lerde alt zorunlu; dekoratifse alt="".
Form input'larına <label htmlFor> bağlı.
Focus state focus-visible: ile belirgin — default outline'ı silme.
Renk kontrastı WCAG AA (4.5:1 body, 3:1 large).
<html lang> dil değişiminde dinamik güncellenmeli.


14. Yapılmayacaklar

@ts-ignore (yerine @ts-expect-error + yorum).
console.log commit'lemek.
Hardcoded string UI metni (i18n'e girmemiş).
Commented-out kod bırakmak — git hatırlıyor.
300+ satır component — böl.
Tek utils.ts dosyasına her şeyi tıkmak — konu bazlı dosyalara ayır.
Prop drilling 3+ seviye — context'e taşı.
Servisten dönen raw response'u Zod parse etmeden kullanmak.



