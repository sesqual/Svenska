# Svenska – Architektur und Synchronisierung

**Hosting:** GitHub Pages  
**Datenquelle:** GitHub-Repository `sesqual/Svenska`, Branch `develop`  
**Synchronisierung:** Direkter Browserzugriff auf die GitHub-Contents-API  
**Externe Sync-Dienste:** Keine

## Komponenten

| Komponente | Aufgabe |
| --- | --- |
| GitHub Pages | Liefert statische App-Dateien aus |
| GitHub-Repository | Speichert Code und zentrale JSON-Daten |
| `sync.js` | Liest und schreibt `data/svenska.json` direkt über die GitHub-API |
| IndexedDB / localStorage | Lokaler Lernstand und Token auf dem jeweiligen Gerät |
| Service Worker | Offline-Cache der App-Shell und Assets |

## Token-Einrichtung

Auf jedem eigenen Gerät wird ein Fine-grained Personal Access Token in der App unter **Geräte-Synchronisierung** eingetragen. Er muss auf das Repository `sesqual/Svenska` beschränkt sein und **Contents: Read and write** besitzen.

Der Token wird in `localStorage` dieses Browsers gespeichert. Er wird weder in den Quellcode noch in GitHub committed oder an einen anderen Server gesendet. Die App sendet ihn ausschließlich als Authorization-Header an `api.github.com`.

**Sicherheitshinweis:** Ein Token im Browser ist für dieses Gerät ein Geheimnis, aber nicht gegen kompromittierte Browserprofile, Erweiterungen oder bösartigen Code geschützt. Bei Verdacht den Token in GitHub widerrufen. Kein Token in Chatnachrichten, Screenshots oder Dateien teilen.

## Datenformat

`data/svenska.json` enthält Metadaten und den vollständigen lokalen App-Datenstand im Feld `appData`. So bleiben bestehende Lernfelder und tägliche Inhalte erhalten, ohne sie in ein anderes Lernmodell umzuformen.

## Synchronisierungsregeln

- Erstverbindung: vorhandene zentrale Daten werden auf ein leeres Gerät geladen; falls noch keine App-Daten vorhanden sind, wird der lokale Stand hochgeladen.
- Lokale Änderungen werden nach einer kurzen Verzögerung hochgeladen.
- Manuelle Synchronisierung prüft zuerst den aktuellen GitHub-Stand.
- Wenn beide Seiten seit dem letzten Abgleich geändert wurden, wird ein Konflikt gemeldet und nicht automatisch überschrieben.
- Die GitHub-Contents-API verwendet die Datei-SHA beim Schreiben, um veraltete Schreibvorgänge abzuweisen.
- Der Datenbestand wird nicht verschlüsselt.

## Grenzen

- Der Token muss auf jedem Gerät separat eingerichtet werden.
- Ein Fine-grained Token hat ein Ablaufdatum und muss danach erneuert werden.
- GitHub ist kein Echtzeit-Datenbankdienst; Synchronisierung erfolgt nach Änderungen beziehungsweise manuell.
- Die Konflikterkennung schützt vor stillem Überschreiben, bietet aber noch keine grafische Zusammenführung einzelner Wörter.
