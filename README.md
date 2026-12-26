# Kampleijers

Takenapp voor de kampleiding van het VELO Jeugdkamp: taken, agenda, aanmeldingen en stand van zaken.

**App:** https://arjenaea-art.github.io/velo-jeugdkamp/ (alleen met teamcode)

In deze map staat alleen de app. Taken, namen en aanmeldingen staan **niet** op GitHub, maar in een spreadsheet in de Google Drive van de beheerder.

## Op je telefoon zetten
- **iPhone:** open de link in Safari, tik op Deel, kies "Zet op beginscherm".
- **Android:** open de link in Chrome, kies "App installeren".

## Hoe het werkt
| Bestand | Wat |
|---|---|
| `index.html` | De app |
| `opslag.js` | Inloggen, gegevens ophalen en opslaan, installeren |
| `effecten.js` | Kampvuur, confetti, tentje, vuurwerk, busje, dag en nacht |
| `gevoel.js` | Trillingen bij knoppen, indrukken, en de strakke bovenkant op iPhone |
| `pluim.js` | De teksten van Pluim, de shuttle die je herinnert |
| `meldingen.js` | Meldingen aan- en uitzetten |
| `sw.js` | Offline openen en meldingen tonen |
| `kaart/` | Tabblad Kaart: 3D-kampterrein met activiteiten per plek. `terrein.js` is het model, `kaart.js` de bediening, `data.js` hoogte en bomen (open data van PDOK), `three.min.js` en `OrbitControls.js` zijn [three.js](https://threejs.org) r128 (MIT) |
| `config.js` | Adres van de opslag |
| `backend/Code.gs` | Google Apps Script: de opslag |

## Opslag opnieuw instellen
1. Ga naar script.google.com, maak een nieuw project en plak `backend/Code.gs`.
2. Voer één keer `start` uit en geef toestemming. Er komt een spreadsheet "VELO kamp-app opslag" in je Drive, en een timer die elke dag rond 17:15 de meldingen verstuurt.
3. Kies Implementeren > Nieuwe implementatie > Web-app. Uitvoeren als: jezelf. Toegang: iedereen.
4. Zet het adres van de web-app in `config.js`.
5. Op het tabblad Instellingen staan de teamcode en het ID van de spreadsheet met aanmeldingen.

Teamcode gelekt? Pas hem aan op het tabblad Instellingen. Iedereen logt dan opnieuw in.

## Meldingen
Wie meldingen aanzet, krijgt er een 3 dagen en 1 dag voor een deadline. Via Google, Apple of Mozilla gaat alleen een leeg seintje. De app haalt de inhoud daarna zelf op met de teamcode. Op een iPhone werkt dit alleen als de app op het beginscherm staat.

Iedereen krijgt meldingen voor de eigen taken en die van Iedereen. Wie op het tabblad Instellingen in cel B4 staat, krijgt ze voor alle taken.

Nieuwe versie van `Code.gs`? Plak hem in het script, voer `start` uit en kies Implementeren > Implementaties beheren > potlood > Nieuwe versie. Het adres blijft dan gelijk.
