# Baza wiedzy o cyberbezpieczeństwie

Aplikacja jednostronicowa bez frameworka: słownik, quiz i lista projektów. Zaczęła się jako projekt na studiach.

**[Otwórz aplikację](https://kacpero1406.github.io/spa-js-azure/)**

![Quiz z wyjaśnieniem odpowiedzi](docs/screenshot.png)

## Funkcje

- słownik 32 pojęć z wyszukiwarką, która nie zwraca uwagi na polskie znaki
- quiz z losową kolejnością i wyjaśnieniem każdej odpowiedzi
- lista moich projektów pobierana na żywo z API GitHuba
- jasny i ciemny motyw

## Uruchomienie

```bash
npm start      # serwer lokalny, potrzebny Node.js
```

## Jak to działa

- Własny router na History API. Przyciski wstecz i dalej działają, a każdą stronę można otworzyć z linku.
- Obrazy ładują się dopiero przy przewijaniu (`IntersectionObserver`), a powiększenie to element `dialog`.
- Polityka CSP pozwala łączyć się tylko z GitHubem.
- Pierwsza wersja działała na Azure Static Web Apps. Wdrożenie można uruchomić ręcznie w zakładce Actions.

## Ograniczenia

GitHub pozwala na 60 zapytań na godzinę bez logowania, dlatego lista projektów jest zapamiętywana do zamknięcia karty.

## Testy

```bash
npm test
```

## Technologie

JavaScript bez frameworka i zewnętrznych bibliotek, moduły ES, testy `node:test`, GitHub Actions, GitHub Pages. Azure Static Web Apps.

---

[Więcej moich projektów](https://github.com/Kacpero1406)
