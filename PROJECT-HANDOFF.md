# Moonwick Cove — Projektübergabe für den PWA-Abschluss

Stand: 23. Dezember 2026  
Arbeitsgrundlage: die vom Nutzer zuletzt hochgeladene Datei `Moonwick-Cove-Final (2).html`.  
Diese Datei ist als `index.html` unverändert in diesem Paket enthalten.

## 1. Ziel des nächsten Chats

Das Projekt soll jetzt sauber und konservativ zum Release gebracht werden. Der nächste konkrete Arbeitsschritt ist die PWA-Umsetzung und anschließende Release-Prüfung — nicht ein neues Redesign und nicht das Hinzufügen weiterer Spielmechaniken.

Zielplattform für den praktischen Test: **Samsung Galaxy S24 Ultra**.  
Hosting-Ziel: **GitHub Pages**.  
Das Spiel soll nach dem erstmaligen Laden möglichst vollständig offline funktionieren.

## 2. Inhalt dieses Übergabepakets

- `index.html` — exakt die zuletzt hochgeladene finale HTML-Datei des Nutzers, inklusive der eingebetteten Illustrationen.
- `assets/audio/moonwick-cove-theme.mp3` — die benötigte Musikdatei.
- `PROJECT-HANDOFF.md` — dieses Übergabedokument.
- `README.txt` — kurze Paketübersicht.

Die großen WAV-Masterdateien sind absichtlich **nicht** enthalten. Der Nutzer hat sie separat gesichert. Die MP3 ist die einzige Audiodatei, die in diesem Release-Paket benötigt wird.

## 3. Geprüfter Stand der finalen HTML-Datei

Dateigröße der gelieferten HTML-Datei: 4.538.520 Bytes (ca. 4,33 MiB).

### Illustrationen
Die zentrale `ASSET_REGISTRY` enthält:
- **108 Familien-/Zutatenbilder**: neun Familien mit jeweils zwölf Stufen.
- **12 Nachbarporträts**.
- Zusätzlich ein weiteres eingebettetes WebP-Bild außerhalb dieser beiden Registry-Gruppen.

Alle 121 eingebetteten WebP-Daten-URIs ließen sich dekodieren und haben gültige WebP-Header. Die 108 Familien-/Zutatenbilder haben einheitlich 160 × 160 Pixel; die zwölf Nachbarporträts sind 336 × 396 Pixel.

Die 450 Archiv-Fundbilder sind in dieser Version noch nicht als fertige Illustrationen eingebettet: Die Registry initialisiert diese Plätze weiterhin über `FINDS.map(archive => Array(archive.length).fill(null))`. Die vorhandenen Fallback-Illustrationen bleiben daher relevant. Das ist kein fehlgeschlagener Teil der 108 Familien-/Zutatenintegration, sondern ein eigener, noch offener Artwork-Bereich.

### Technische Prüfungen
- JavaScript mit `node --check`: bestanden.
- HTMLParser: ohne Parser-Ausnahme durchlaufen.
- Doppelte HTML-IDs: keine gefunden.
- Die vier CSS-Blöcke haben ausgeglichene geschweifte Klammern.
- Die MP3 wird relativ eingebunden über `assets/audio/moonwick-cove-theme.mp3`.
- Widmungsseite „The Last Page“ und Zurück-Navigation sind enthalten.

Diese Prüfungen sind statische Prüfungen. Es wurde **kein echter Browserlauf** und **kein Test auf einem Samsung Galaxy S24 Ultra** durchgeführt. Die Darstellung, Touch-Bedienung, Musik-Wiedergabe und das Verhalten im installierten PWA-Modus müssen noch praktisch geprüft werden.

## 4. PWA-Status: noch offen

Die HTML-Datei enthält aktuell:
- keine Manifest-Verknüpfung,
- keinen Service-Worker-Registrierungscode,
- keine Service-Worker-Datei,
- keine PWA-Manifestdatei.

Vorhanden sind bereits grundlegende mobile Metadaten wie `viewport`, `theme-color` und Apple-Web-App-Metadaten. Diese allein machen die Anwendung noch nicht zu einer installierbaren/offlinefähigen PWA.

### Geplanter Abschlussumfang
1. Projektstruktur und tatsächlichen GitHub-Pages-Pfad feststellen, bevor relative Pfade oder Service-Worker-Scope festgelegt werden.
2. `manifest.webmanifest` mit passendem Namen, Kurzname, Start-URL, Scope, Display-Modus, Theme-/Background-Farbe und Icons ergänzen.
3. Geeignete PWA-Icons bereitstellen (mindestens die benötigten Standardgrößen, einschließlich maskable-Variante). Vorhandenes Artwork verwenden oder eine klare, projektkonsistente Icon-Lösung wählen; nicht ungefragt Spielgrafiken ersetzen.
4. Service Worker mit einer versionierten Cache-Strategie ergänzen. Mindestens HTML, Manifest, Icons und `assets/audio/moonwick-cove-theme.mp3` müssen nach erfolgreichem Erstladen offline verfügbar sein.
5. Service-Worker-Update- und Cache-Aufräumverhalten sorgfältig gestalten. Keine aggressiven Cache-Löschungen, die Nutzerdaten oder Spielstände betreffen.
6. GitHub-Pages-Unterpfade berücksichtigen. Keine Annahme treffen, dass die App an der Domain-Wurzel liegt.
7. Installation und Offline-Verhalten testen; insbesondere MP3-Caching und Musiksteuerung.
8. Vor Release eine Sicherung des aktuellen Projektstands erstellen und anschließend die vollständige Release-Struktur dokumentieren.

## 5. Spielstand und Datenintegrität

In der HTML-Datei ist der lokale Speicher-Key `moonwick2` und `SAVE_SCHEMA_VERSION` ist `1`. Die Anwendung speichert den Spielstand im Browser (`localStorage`) und bietet im Bereich „Save & backup“ Export-/Import-Funktionen sowie Recovery-bezogene Optionen.

Wichtige Regeln für die PWA-Arbeit:
- Den Spielstand-Key `moonwick2` nicht ändern.
- `SAVE_SCHEMA_VERSION` nicht ändern, solange keine echte Save-Strukturmigration erforderlich ist.
- Keine vorhandenen Speicher-, Export-, Import- oder Recovery-Abläufe entfernen oder vereinfachen.
- Service-Worker-Cache und Spielstandspeicher sind strikt getrennte Dinge.
- Vor Änderungen an der HTML-Datei eine unveränderte Kopie behalten.
- Keine bereits vorhandenen Spielmechaniken „aufräumen“, wenn es für die PWA nicht zwingend nötig ist.

## 6. Musik

Die finale HTML-Datei referenziert:

`assets/audio/moonwick-cove-theme.mp3`

Die Musiksteuerung ist bereits implementiert:
- separate Einstellung für Musik, unabhängig von SFX,
- gespeicherte Musikpräferenz über `moonwick-cove-music-enabled-v1`,
- sanfte Fade-ins/Fade-outs,
- Pause bei Wechsel in den Hintergrund und Wiederaufnahme bei Rückkehr, sofern aktiviert.

Die MP3 muss im Service-Worker-Cache berücksichtigt werden. Die WAV-Masterdateien gehören nicht in das Projekt- oder Upload-Paket.

## 7. Gestalterische und projektbezogene Leitplanken

- Moonwick Cove ist ein persönliches Single-Player-Geschenk für die Ehefrau des Nutzers.
- Keine Monetarisierung, Werbung, Accounts, Multiplayer oder Telemetrie hinzufügen.
- Mobile-first; primäres Zielgerät ist das Samsung Galaxy S24 Ultra.
- Bestehende Gestaltung, Illustrationen, Texte und Spielmechaniken bewahren.
- Der Nutzer hat 108 Familien-/Zutatenbilder integriert; diese Arbeit nicht erneut ausführen oder überschreiben.
- Zwölf Nachbarporträts sind ebenfalls eingebettet.
- Die 450 Archiv-Fundbilder sind ein separater Artwork-Bereich und können vorerst mit den vorhandenen Fallbacks arbeiten.
- Builder-/Entwicklungswerkzeuge sollen bis zur letzten Abschlussphase erhalten bleiben und erst ganz am Ende entfernt werden.
- Die Widmung ist bereits als letzte Grimoire-Seite integriert. Der vom Nutzer gelieferte Wortlaut wurde absichtlich unverändert übernommen; keine stillschweigende Korrektur vornehmen.
- Stabilität hat Vorrang vor unnötigen Refactorings.

## 8. Empfohlener Ablauf im neuen Chat

1. Dieses ZIP entpacken und `PROJECT-HANDOFF.md` lesen.
2. Den aktuellen Repository-Stand des Nutzers erfragen bzw. anhand seiner Terminalausgabe feststellen. Nicht annehmen, dass das ZIP bereits in das richtige Repository kopiert wurde.
3. Bestehende Projektdateien und Git-Status prüfen; keine ungesicherten Dateien überschreiben.
4. PWA-Dateien und nötige minimale HTML-Anpassungen in kleinen, nachvollziehbaren Schritten implementieren.
5. Nach jedem Schritt Syntax-/Pfad-/Manifest-Prüfungen durchführen.
6. Die fertige Projektstruktur in einem möglichst kleinen ZIP zurückgeben: HTML, MP3, Manifest, Service Worker, Icons und notwendige Dokumentation — keine WAV-Master und keine unnötigen Duplikate.
7. Browser- und Samsung-Gerätetests klar von statischen Prüfungen unterscheiden und offene Tests ehrlich dokumentieren.

## 9. Bereits bestätigte Projektentscheidungen

- Hosting: GitHub Pages.
- Musikdatei: MP3 genügt; WAV-Master sind extern gesichert.
- Vollständige Offlinefähigkeit ist Ziel.
- Zielgerät für den finalen mobilen Test: Samsung Galaxy S24 Ultra.
- Die finale HTML-Datei in diesem Paket ist die aktuelle Nutzerquelle und hat Vorrang vor älteren HTML-Versionen oder früheren Zwischenpaketen.

---
**Wichtig:** Dieses Dokument beschreibt den geprüften Upload und die bekannten Projektentscheidungen. Vor jeder Implementierung den tatsächlichen Repository-Zustand prüfen; keine Änderungen allein aufgrund älterer Handoff-Dateien als bereits vorhanden voraussetzen.
