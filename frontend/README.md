# Lo-Fi Radio — App (Expo / React Native + Web)

Um único código para iOS, Android e web (React Native Web via Expo Router).

## Rodar

```bash
cp .env.example .env        # ajuste EXPO_PUBLIC_API_URL
npm install
npm run web                 # navegador
npm run ios | npm run android   # ou escaneie o QR com o Expo Go
npm run build:web           # export estático em dist/ (usado no Docker)
```

No celular físico, `EXPO_PUBLIC_API_URL` deve apontar para o IP da máquina (não `localhost`).

## Estrutura

- `app/` — rotas (Expo Router): `index` (boas-vindas ou rádio) e `auth/callback` (retorno do Google no web)
- `src/context/` — `AuthContext` (sessão/Google), `PlayerContext` (expo-audio, sincroniza com `/now-playing`), `FavoritesContext`
- `src/screens/`, `src/components/` — UI
- `src/theme/tokens.ts` — cores, fontes (VT323 + Space Grotesk), espaçamentos

## Login com Google no app nativo

O app abre `/api/auth/google?redirect=lofiradio://auth/callback`. O backend guarda o `redirect` na sessão
(só aceita prefixos de `APP_REDIRECT_SCHEMES`, padrão `lofiradio://,exp://`) e devolve `#token=...` para o app.
