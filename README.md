# Svenska

Eine persönliche, offlinefähige Web-App zum Schwedischlernen auf A1-Niveau.

## Projektüberblick

Svenska ist eine Progressive Web App für das iPhone und andere Geräte.

### Lernbereiche
- **Karteikarten:** Schwedische Vokabeln wiederholen und den Lernstand bewerten.
- **Schreibmodus:** Übersetzungen aktiv eingeben und überprüfen.
- **Vokabelverwaltung:** Eigene Wörter hinzufügen, bearbeiten, löschen und in Ordnern organisieren.
- **Fortschritt:** Lernaktivität und Wiederholungsstatus verfolgen.

## Technischer Aufbau

| Datei / Bereich | Aufgabe |
| --- | --- |
| `index.html` | Seitenstruktur und Inhalte |
| `style.css` | Layout und Gestaltung |
| `app.js` | Navigation, Vokabeln und Lernlogik |
| `sync.js` | Direkte GitHub-Synchronisierung im Browser |
| `data/svenska.json` | Zentraler synchronisierter Lernstand |
| `sw.js` | Offline-Cache der App-Dateien |
| `assets/` | Lokale Bilddateien |

## Synchronisierung

Die App synchronisiert direkt mit der GitHub-Contents-API des Repositorys `sesqual/Svenska`, Branch `develop`. Es gibt keinen Worker, keinen separaten Server und keinen externen Synchronisierungsanbieter.

- In der App unter **Geräte-Synchronisierung** wird ein persönlicher Fine-grained GitHub-Token eingetragen.
- Der Token benötigt Zugriff nur auf dieses Repository und die Berechtigung **Contents: Read and write**.
- Der Token wird ausschließlich im lokalen Browser-Storage dieses Geräts gespeichert. Er wird nicht in App-Dateien, Commits oder GitHub-Daten geschrieben.
- Änderungen werden nach kurzer Verzögerung automatisch hochgeladen. Beim manuellen Synchronisieren werden neue GitHub-Daten heruntergeladen.
- Bei erkannten gleichzeitigen Änderungen bricht die App ab, statt stillschweigend einen Stand zu überschreiben.
- GitHub-Token im Browser sind ein Sicherheitsrisiko auf kompromittierten Geräten oder bei bösartigem JavaScript. Token nur auf eigenen Geräten eintragen und bei Verlust in GitHub widerrufen.
- Der zentrale JSON-Datenbestand ist nicht verschlüsselt. Seine Sichtbarkeit richtet sich nach den Repository-Berechtigungen.

GitHub Pages selbst bleibt statisches Hosting; Schreibzugriffe erfolgen vom Browser aus direkt zur GitHub-API.

## Entwicklung

1. Das Git-Repository ist die verbindliche Projekt- und Codequelle.
2. Änderungen erfolgen auf `develop`, nicht auf `main`.
3. Keine Zugangsschlüssel, Tokens oder persönlichen Geheimnisse committen.
4. ZIP-Dateien sind kein regulärer Entwicklungsweg.
