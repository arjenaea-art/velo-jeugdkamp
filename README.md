# VELO Jeugdkamp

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
| `config.js` | Adres van de opslag |
| `backend/Code.gs` | Google Apps Script: de opslag |

## Opslag opnieuw instellen
1. Ga naar script.google.com, maak een nieuw project en plak `backend/Code.gs`.
2. Voer één keer `start` uit en geef toestemming. Er komt een spreadsheet "VELO kamp-app opslag" in je Drive.
3. Kies Implementeren > Nieuwe implementatie > Web-app. Uitvoeren als: jezelf. Toegang: iedereen.
4. Zet het adres van de web-app in `config.js`.
5. Op het tabblad Instellingen staan de teamcode en het ID van de spreadsheet met aanmeldingen.

Teamcode gelekt? Pas hem aan op het tabblad Instellingen. Iedereen logt dan opnieuw in.
