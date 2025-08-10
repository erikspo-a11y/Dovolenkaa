# Naša Dovolenka – statická stránka (produkčná verzia)

Moderný plánovač dovoleniek pre partiu (~10 osôb). Beží zadarmo na **GitHub Pages** alebo **Netlify**. Bez backendu, s embedmi a lokálnym úložiskom.

## Nasadenie
- **GitHub Pages:** nahraj `index.html` + `app.js` do koreňa repozitára → Settings → Pages → Deploy from branch (main / root).
- **Netlify:** Add new site → Deploy manually → pretiahni celý priečinok alebo ZIP s `index.html` v koreňi.

## Použitie
Klikni na **⚙️ Nastavenia** (vpravo dole) a doplň:
- Mená partie (poradie rotácie), Začiatočný rok
- Dátum odchodu
- Embedy: Google Calendar, Forms/Tally, Sheets (voliteľné), Google Doc, Chat (Chatango / Tawk.to), Google Maps, forecast7/OpenWeather
- Albumy: rok + embed/URL

## Poznámky
- Rozpočet, úlohy a rýchle poznámky sa ukladajú **lokálne** v prehliadači. Pre spoločné zdieľanie použi Google Sheets/Docs/Calendar embedy.
- Ak pošleš konkrétne odkazy, možno pripraviť build s hardcoded embedmi.
