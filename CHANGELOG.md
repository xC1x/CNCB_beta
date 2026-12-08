# Versionsverlauf

## In Entwicklung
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
