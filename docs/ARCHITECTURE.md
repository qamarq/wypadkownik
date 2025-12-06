# Architektura Wypadkownika

Podział warstwowy aplikacji webowej

## 1. Frontend - zgłaszający

Aplikacja webowa wystawiona publicznie napisana w Next.js, służąca do wypełnienia wniosków przez ofiary wypadków.

### Chatbot

Asystent przyjmowania zgłoszenia o wypadku powinien być przedstawiony w sposób prosty,
tak by był dostępny dla obywatela, dla którego jest to pierwszy kontakt z tym zagadnieniem.
Powinien unikać specjalistycznego słownictwa i być raczej wsparciem niż ograniczeniem i
blokadą. Na przykład nie powinien blokować możliwości zgłoszenia wypadku bez jakiegoś
elementu, ale raczej sugerować zmianę i korektę. Dodatkowo powinien wspierać klienta
podczas opisywania okoliczności i przyczyn wypadku.

Wirtualny asystent powinien więc analizować zgłoszenie klienta oraz
sugerować jego uzupełnienie.

### Pytania/zbierane dane

- Miejsce wypadku
- Czas wypadku
- Szczegółowy opis okoliczności zdarzenia
- Szczegółowy opis przyczyn zdarzenia
- Inne podstawowe dane

## 2. Frontend - rozpatrujący

Element wsparcia decyzji jest przygotowany dla pracowników ZUS, którzy będą mogli użyć
go jako pomocy w swojej pracy. Powinien więc rekomendować uznanie bądź nie danego
zdarzenia za wypadek przy pracy używając dostępnej wiedzy w postaci udostępnionej bazy
zgłoszeń i kart wypadków.

- Podsumowanie danych przesłanych przez zgłaszającego
- Analiza danych wykonana przez LLMa
- AI powinien wesprzeć podjęcie decyzji o uznaniu bądź nie zdarzenia za wypadek przy pracy
- Możliwość wgrania zdarzeń testowych przez rozpatrujących poprzez formularz (bez potrzeby instalacji oprogramowania) - minimum 5 przypadków

## 3. Backend

Łącze pomiędzy frontendem dla zgłaszającego a frontendem dla rozpatrującego.

### Baza danych

Tabela zgłoszenia zawiera wszystkie dane uzyskane przez chatbota oraz jego analizę/sugestie dla danego zgłoszenia.

## Dokumenty

1. [Specyfikacja projektu](./specyfikacja.pdf)
2. [Zapis wyjaśnień poszkodowanego (przykład)](./zapis-wyjasnien-poszkodowanego.pdf)
3. [Opinia rozpatrującego (przykład)](./opinia.pdf)
