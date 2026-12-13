# Versionsverlauf

## 1.2.0
- **Einkaufsliste:** Kategorien und Unterkategorien öffnen unter ihrer Kachelreihe statt in einem Popup. Die gemeinsame Kachelvorlage begrenzt die Breite und bricht Zeilen erst bei Platzmangel um.
- **Im Laden:** Tippen auf den Artikel hakt die gesamte Restmenge ab. Minus hakt ein Stück ab. Freie Teilmengen und Rückgängig bleiben verfügbar.
- **Katalogeditor:** Unterkategorien mit Inhalt zwischen Haupt- und Unterkategorien verschieben. Konflikte werden im Dialog erklärt. Einkauf, Historie und Lager behalten ihre Artikel-IDs.
- Private Einkaufsdaten oder Vorlagen mit echten Katalogeinträgen werden nicht mitgeliefert.

## 1.1.9
- **Ziellager** direkt beim Bearbeiten eines Artikels setzen oder entfernen. Neu abgehakte Mengen werden nach der Rückgängig-Frist automatisch am gewählten Ort eingelagert.
- **Eingekauft:** Käufe ohne Ziellager bleiben zur späteren Einlagerung im Lager vorgemerkt. Die Zuweisung eines Einkaufs ändert nicht den Standard des Artikels.
- **Einlagern:** Artikel über Symbolkacheln, Gruppen oder Suche statt über eine Auswahlliste wählen.

## 1.1.8
- **Lager:** Bestand nach Lagerort, Ein- und Auslagern, optionales Mindesthaltbarkeitsdatum und Reservierung. Keller ist als Startort vorhanden.
- Einkäufe für Artikel mit Ziellager werden nach der Rückgängig-Frist automatisch eingelagert. Teilmengen werden korrekt übernommen. Bestehende Einkäufe werden nicht nachträglich eingelagert.
- **Kaufhistorie:** Beim ausgewählten Artikel sind Kaufanzahl, Gesamtmenge, typischer Abstand und voraussichtlicher nächster Bedarf abrufbar. Die Prognose berücksichtigt erkennbare Wochenrhythmen und fügt nichts automatisch hinzu.
- Barcode einem Artikel zuordnen und am Lagerort ausbuchen. Reservierte Mengen bleiben beim Auslagern über die freie Menge geschützt.

## 1.1.7
- Abgeschlossene Einkäufe werden pro Artikel zusammengefasst. Maximal 25 Kauftage liefern den durchschnittlichen Abstand und eine robuste Prognose ab fünf Kauftagen.
- Datenbankgrundlage für Preisverlauf, Kassenbons und Bonpositionen. Noch keine Preis-Eingabemaske, automatische Artikelanlage oder OCR.

## 1.1.6
- „Für später“ öffnet eine chronologische Terminübersicht. Tippen auf ein Datum zeigt genau den Einkauf für diesen Termin, unabhängig vom zuletzt gewählten Laden.
- „Liste leeren“ entfernt nach Bestätigung nur die geplanten Positionen des gewählten Datums und lässt sich rückgängig machen. Ein eigener Knopf führt zum aktuellen Einkauf.

## 1.1.5
- Graue Mengen-Badges oben links addieren geplante Stückzahlen je Artikel und Gruppe. Offene Mengen bleiben separat rechts; in „Für später“ bleiben die Termine sichtbar.
- Im Laden: große Menge unter dem Artikelnamen, Häkchen für alles und kleinerer Knopf für Teilmengen.

## 1.1.4
- Fällige Einträge wechseln nach Mitternacht ohne Neuladen in die Einkaufsliste. Sehr schmale Displays zeigen Datum und Menge ohne Überlappung. Der Update-Link bleibt mit eingestellten Farben lesbar.

## 1.1.3
- Die Marketplace-Alpha bekommt einen eigenen Seitenleisten-Eintrag. Ein altes YAML-Panel kann sie damit nicht mehr verdecken. Listen und Katalog bleiben erhalten.

## 1.1.2
- Die eingestellte Schriftfarbe gilt auch auf Kacheln mit Mengen-Badge. Ausgewählte Knöpfe berücksichtigen ebenfalls die gewählte Knopffarbe; eine eigene Ladenfarbe hat weiter Vorrang.

## 1.1.1
- Reguläres Marketplace-Update ohne Vorabversions-Schalter. Die App bleibt Einkaufsliste Alpha.
- Die aktive Versionsnummer steht direkt neben Alpha. Die bereits veröffentlichten Datum- und Mengen-Badges sind in diesem Release enthalten.

## 1.1.0-alpha.7
- Der Update-Knopf öffnet bei verfügbarer Update-Entität den nativen HA-Dialog direkt. Sonst führt er zum Marketplace-Eintrag. Installation nur nach eigener Bestätigung.
- Die Einkaufsliste zeigt die vollständige Versionsnummer, identisch mit Manifest, Marketplace-Release und GitHub-Tag.

## 1.1.0-alpha.6
- Termin- und Mengen-Badges auf Artikel- und Gruppenkacheln, auch bei ausschließlich geplanten Einkäufen und bei anderem Laden als dem Standard. Gepunktete Menge kennzeichnet ausschließlich geplante Positionen.
- Panel-Version im Kopf sichtbar; eine neue Version lädt eine frische Browser-Ressource.

## 1.1.0-alpha.5
- Deutliche Warnung und Bestätigung vor dem Löschen von Artikeln und leeren Gruppen.
- Dezenter Update-Link zum offiziellen Marketplace-Eintrag der Integration.
- Artikelsymbole und Positionskommentare beim Einkauf; eigener Knopf für spätere Einkäufe, Termin links und Menge rechts.
- Ganze Position oder Teilmenge abhaken; Rest bleibt auf der Liste.
- Einstellbare Knopf-, Schrift-, Badge- und Ladenfarben, eigenständige Badge-Schriftfarbe und frei wählbare Laden-Symbole aus lokal installierten Icon-Sets.
- Artikel und leere Gruppen lassen sich im Katalog nach Bestätigung löschen. Einkaufseinträge bleiben erhalten; gefüllte Gruppen werden nicht kaskadierend gelöscht.

## 1.1.0-alpha.4
- Beim Anlegen eines Artikels werden fehlende Gruppen und Untergruppen automatisch angelegt. Bestehende Namen und Symbole bleiben unverändert. Vor der Anlage werden passende Symbole vorgeschlagen; Speichern ohne Symbol ist möglich.
- Standardanzeige, Suche und Vorschläge nutzen Home-Assistant-MDI. Bereits gespeicherte private Motive bleiben sichtbar.
- Herkunft und Lizenzen der mitgelieferten und eingebundenen Symbole dokumentiert.

## 1.1.0-alpha.3
- Erstinstallation im Home Assistant: Einrichtung über einen Dialog statt YAML.
- Lokale Datenbank, Seitenleiste und Zugang nur für Administratoren.
- Beim Entfernen der Integration bleiben Einkaufsliste und Katalog erhalten.
- Offline geprüft: Ersteinrichtung, Vermeidung doppelter Einrichtung, Laden und Entladen sowie Datenübernahme beim erneuten Einrichten.
- Einordnung: Vorabversion. Installation in einer frischen Home-Assistant-Instanz ist der nächste menschliche Test; noch keine Aufnahme in den Marketplace-Katalog.

## 1.1.0-alpha.2
- Erste getrennt installierbare Fassung mit lokalem SQLite-Speicher.
- Katalogbearbeitung, Ladenfilter, Kategorie-Zähler und Aktualisierung zwischen geöffneten Ansichten.
