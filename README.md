# Kalistenika

**Webová verze:** https://mirodoubrava.github.io/Kalinestika/

Mobilní aplikace pro trénink s vlastní vahou (kalistenika). Postavená na **Expo (SDK 58) + React Native + TypeScript + Expo Router**.

## Funkce (v1)

- **Profily Obecný / Muž 50+ / Žena 50+** – přepínač na obrazovce Dnes. Mění doporučené plány a dovednosti, označuje vhodné a rizikové cviky, prodlužuje pauzy o 30 %, přidává rozcvičku a tipy.
- **Animace cviků** – každý cvik má animovanou ukázku (panáček kreslený v SVG, funguje offline). Je v detailu cviku i během tréninku pod tlačítkem s postavou. Pohyby jsou v `src/animations/exercises.ts`.
- **Knihovna cviků** – 88 cviků (tlak, tah, nohy, střed těla, rovnováha a mobilita, lymfa, pilates s pomůckami, dovednosti) s popisem, technikou, svaly, vybavením a odkazy na lehčí/těžší variantu.
- **Tréninkové plány** – 17 připravených plánů (5 pro 50+, 3 na lymfu, 5 pilates s pomůckami: střed těla, záda, horní část trupu, rotace a mobilita, protažení a uvolnění) + vlastní plány (série, opakování/výdrž, pauza, pořadí).
- **Běžící trénink** – odškrtávání sérií, úprava skutečného počtu, automatický časovač pauzy a odpočet výdrží s českým hlasovým odpočtem („tři, dva, jedna“, „Hotovo“, „Konec pauzy“) nebo jemným pípáním – přepínač Hlas / Pípání / Ticho; obrazovka během tréninku nezhasíná.
- **Záznam a pokrok** – historie tréninků, graf tréninků po týdnech, osobní rekordy, graf vývoje u každého cviku, série týdnů v řadě.
- **Progrese dovedností** – 13 cest (první shyb, muscle-up, klik na jedné ruce, stojka, front lever, planche, L-sed, pistolový dřep). Aplikace pozná, když jsi v tréninku splnil cíl kroku.

Data se ukládají lokálně v zařízení (AsyncStorage).

## Spuštění

```bash
npm install
npx expo start        # pak naskenuj QR kód v aplikaci Expo Go, nebo stiskni a / i / w
```

## Kontroly

```bash
npx tsc --noEmit
npx expo lint
```

## Struktura

```
src/
  app/              obrazovky (Expo Router)
    (tabs)/         Dnes, Cviky, Plány, Dovednosti, Pokrok
    exercise/[id]   detail cviku
    skill/[id]      cesta k dovednosti
    plan/[id]       detail plánu, plan/edit editor
    workout/[planId] běžící trénink
  animations/       model postavy (kinematika) a pohyby jednotlivých cviků
  components/       sdílené UI
  data/             cviky, dovednosti, připravené plány, typy
  lib/              statistiky, pomocné funkce
  store/            stav aplikace + ukládání
```

## iPhone zdarma: webová aplikace na ploše

Webová verze se po každém pushi do `main` automaticky zveřejní na GitHub Pages
(`.github/workflows/deploy-web.yml`).

1. Na GitHubu v repozitáři otevři **Settings → Pages** a jako **Source** zvol **GitHub Actions**.
2. Po dokončení akce bude aplikace na `https://<uživatel>.github.io/<repozitář>/`.
3. Na iPhonu ji otevři v **Safari → Sdílet → Přidat na plochu**.

Data se ukládají v telefonu (v prohlížeči). Místní sestavení: `EXPO_BASE_URL=/kalistenika npm run build:web`.
