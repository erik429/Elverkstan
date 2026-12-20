# Elverkstan – Svensk Elektrikersimulator

Interaktiv svensk övningstavla för enfas och trefas. Version 1.3.

## Spela

Öppna dist/index.html i en modern webbläsare eller kör `python3 -m http.server 8080 --directory dist` från projektmappen och gå till http://localhost:8080. Inga paket behöver installeras.

Välj Exempel, välj en koppling och tryck på Spänningssätt. Bryt spänningen för att bygga om. Projekt sparas lokalt i webbläsaren.

## Källkod

- dist/app.js hanterar verktyg, projekt och interaktion.
- dist/panel.js hanterar centralen med 12 moduler per rad, fasskenor och märkströmmar från B6 till B32.
- dist/wiring.js hanterar kabeldragning, avmantling och anslutning.
- dist/instruments.js innehåller mätinstrumenten.
- dist/lab.js innehåller bland annat trefaskomponenter och laster.
- dist/scene.js ritar tavlan med Three.js eller Canvas.
- dist/switches.js innehåller brytare, Plejd och exempel.
- dist/circuit.js beräknar den förenklade elektriska modellen.
- dist/three.js levereras med sin licens i dist/LICENSE.txt.
- .openai/hosting.json hör till den ursprungliga webbpubliceringen och behövs inte för lokal körning.

## Tester

Kör `node test.cjs` från projektmappen med Node.js 22 eller senare. Testerna använder en simulerad renderare.

Modeller, skydd och plintlägen är förenklade. Använd inte simulatorn för att verifiera en verklig installation.
