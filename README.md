# Kalistenika

Mobilní aplikace pro trénink s vlastní vahou (kalistenika). Postavená na **Expo (SDK 58) + React Native + TypeScript + Expo Router**.

## Funkce (v1)

- **Profily Obecný / Muž 50+ / Žena 50+** – přepínač na obrazovce Dnes. Mění doporučené plány a dovednosti, označuje vhodné a rizikové cviky, prodlužuje pauzy o 30 %, přidává rozcvičku a tipy.
- **Knihovna cviků** – 48 cviků (tlak, tah, nohy, střed těla, rovnováha a mobilita, dovednosti) s popisem, technikou, svaly, vybavením a odkazy na lehčí/těžší variantu.
- **Tréninkové plány** – 8 připravených plánů (z toho 4 pro 50+) + vlastní plány (série, opakování/výdrž, pauza, pořadí).
- **Běžící trénink** – odškrtávání sérií, úprava skutečného počtu, automatický časovač pauzy a odpočet výdrží.
- **Záznam a pokrok** – historie tréninků, graf tréninků po týdnech, osobní rekordy, graf vývoje u každého cviku, série týdnů v řadě.
- **Progrese dovedností** – 12 cest (první shyb, muscle-up, klik na jedné ruce, stojka, front lever, planche, L-sed, pistolový dřep). Aplikace pozná, když jsi v tréninku splnil cíl kroku.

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
  components/       sdílené UI
  data/             cviky, dovednosti, připravené plány, typy
  lib/              statistiky, pomocné funkce
  store/            stav aplikace + ukládání
```
