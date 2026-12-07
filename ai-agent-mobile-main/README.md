# AI Agent Platform — mobile app

The React Native / Expo version of the AI Agent Platform. It is a native app,
not a wrapped website: every screen is a real React Native view, and the
backend is consumed over the same JSON API the web app uses.

- **Framework:** React Native 0.88 + Expo SDK 58
- **Language:** TypeScript
- **Navigation:** Expo Router (file-based, in `src/app`)
- **Data:** TanStack Query v5 + axios, exactly as on the web
- **Forms:** react-hook-form + Zod, the same schemas as the web app
- **Styling:** plain `StyleSheet` with a small token file, no NativeWind

## Getting started

```bash
npm install
cp .env.example .env      # then edit EXPO_PUBLIC_API_URL
npm start                 # Expo dev server
```

`EXPO_PUBLIC_API_URL` points at the backend. It is inlined into the bundle at
build time, so it is a public value and must never hold a secret.

| Where the app runs | Address |
| --- | --- |
| Android emulator | `http://10.0.2.2:5000/api` (the computer running the backend) |
| iOS simulator | `http://localhost:5000/api` |
| Physical device | the LAN address of your computer, e.g. `http://192.168.1.20:5000/api` |

The backend must be running and MongoDB must be up. Seed it first if you have
not already:

```bash
cd ../ai-agent-backend
npm run seed
```

## How the two apps authenticate

The backend only used to accept an httpOnly session cookie, which a native app
cannot hold. The backend now accepts both:

| Client | How the token travels |
| --- | --- |
| Web app | `token` cookie, set by the server. Unchanged. |
| Mobile app | `Authorization: Bearer <jwt>` header, stored in the keychain. |

A mobile client sends `x-auth-mode: bearer` on every request. The server then
puts the JWT in the body of the login and register responses, so the app can
keep it in `expo-secure-store`. Without that header the token stays out of the
JSON body and the web app is not affected.

A `401` from anywhere clears the stored token and sends the user back to the
login screen.

## What came from the web app, and what did not

Ported as-is, because they are plain logic with no browser dependencies:

- `src/types/*` — the API shapes
- `src/lib/permissions.ts` — the role and permission matrix
- `src/lib/validations/*` — the Zod schemas
- `src/lib/dashboard.ts` — the KPI calculations
- `src/lib/errors.ts` — the error message helper
- `src/hooks/*` — the TanStack Query hooks
- `src/theme/tokens.ts` — the colour palette, converted from the web app's
  `oklch()` CSS variables to hex (React Native has no `oklch`)

Rewritten, because the web versions depend on the DOM:

| Web | Mobile |
| --- | --- |
| Tailwind class names | `StyleSheet` plus `src/theme/tokens.ts` |
| shadcn/ui on `@base-ui/react` | `src/components/ui/*`, built on React Native primitives |
| `sonner` toasts | `src/components/ui/Toast.tsx` |
| `lucide-react` | `lucide-react-native` |
| recharts | `react-native-svg` (`RunsPerDayChart`) and plain bars (`BarList`) |
| `@tanstack/react-table` | `FlatList` |
| `next-themes` | the device appearance, through `useColorScheme` |
| `localStorage` | `AsyncStorage` (`useLocalStore`), and `expo-secure-store` for the session |
| Next.js API rewrite | the real backend address, from `EXPO_PUBLIC_API_URL` |
| Next.js middleware (`proxy.ts`) | route guards in `src/app/(tabs)/_layout.tsx` and `src/app/(auth)/_layout.tsx` |
| PWA manifest and service worker | Expo app config, and deep links instead of a web app |

## Screens

| Route | Screen |
| --- | --- |
| `/login` `/register` `/forgot-password` `/reset-password` | Sign in, sign up, password reset |
| `/dashboard` | KPIs, approvals, charts, recent runs |
| `/chat` | AI assistant: ask about the workspace and watch the answer arrive |
| `/tickets` `/ticket/[id]` `/ticket/new` | Ticket queue, detail, create |
| `/workflows` `/workflow/[id]` `/workflow/new` `/workflow/[id]/edit` | Workflow list, detail, create, edit |
| `/runs` `/run/[id]` | Run history and the live step viewer with approvals |
| `/extractions` `/extraction/[id]` | Upload documents, review extracted fields, export |
| `/settings` | Profile, role requests, people, change password |
| `/more` | Menu: assistant, extractions, settings, support, legal, sign out |
| `/contact` `/legal` | Contact form, terms and privacy |

Five tabs: Home, Tickets, Flows, Runs, More. The AI assistant, data extraction,
settings, the contact form and the legal pages live inside the tab group but
have no tab of their own, so they are reached from More without losing the tab
bar.

### The AI assistant

The assistant reads the live workspace through the backend and answers as it
writes. React Native cannot read a streamed response with its own `fetch`, so
the screen uses `expo/fetch` from the `expo` package instead. The events come
from the backend as server-sent events and are parsed in
`src/lib/chat-stream.ts`.

## Password reset links

The backend can send a link that opens the app. Set `MOBILE_ORIGIN` in the
backend `.env` to the app's deep link scheme:

```
MOBILE_ORIGIN=bookmywarehouse://
```

Reset emails then carry two links: one for the web app and one that opens the
app. The scheme must match the `scheme` in `app.json`.

## Commands

```bash
npm start          # dev server
npm run android    # dev server, opening on an Android device
npm run ios        # dev server, opening on an iOS simulator
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npx expo-doctor    # dependency and config checks
```

## Notes for the next person

- The API has no push channel. Runs and extraction jobs are polled, so those
  screens poll every 1.5 to 3 seconds while they are open.
- The login endpoint allows 10 failed attempts per IP per 15 minutes. Mobile
  carriers put many users behind one address, so a shared NAT can lock
  everyone out. A `429` shows a plain error for now.
- `src/lib/legal.ts` is generated from the web app's terms and privacy pages.
  If the legal text changes on the web, copy it across again.
- The role and permission matrix is duplicated in the frontend, the mobile
  app and the backend. There is no shared package yet, so a change to one has
  to be made in all three.
