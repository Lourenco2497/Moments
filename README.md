# Moments · App Mobile (React Native / Expo)

Aplicação móvel **Moments** desenvolvida no âmbito do CBL do Mestrado em Comunicação e Tecnologias Web (MCTW / DeCA · Universidade de Aveiro).

## Como executar localmente

```bash
npm install
npx expo start
```

Depois de arrancar, lê o QR Code com a app **Expo Go** (Android/iOS) ou prime `a` / `w` para abrir em emulador Android / navegador Web.

## Estrutura do projeto

- `src/app/(tabs)/` — 4 separadores principais (`explorar`, `index` = Novidades, `comunidade`, `perfil`).
- `src/theme/tokens.ts` — Paleta oficial e tipografia (`Fredoka` e `Manrope`).
- `src/types/models.ts` — Contratos TypeScript alinhados para futura API REST / MongoDB.
- `src/services/` — Camada de serviços assíncrona (atualmente ligada a `src/mocks/`, pronta para trocar por `fetch` no 2.º semestre).
- `src/mocks/` — Dados simulados da região de Aveiro, incluindo o traçado real dos Passadiços da Ria de Aveiro (`passadicosTrack.ts`).
- `src/store/useAppStore.ts` — Estado global leve em Zustand (`activeWalk`, `moments`, `savedRouteIds`, `currentUser`).
