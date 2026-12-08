# CNCB Einkaufslisten-Integration für Home Assistant

H-designed!aiCoded

Eine lokale Einkaufsliste mit Artikelkatalog, Ladenfiltern und geräteübergreifender Aktualisierung. Die App heißt Einkaufsliste Alpha und wird regulär über den Marketplace aktualisiert. Die Lagerverwaltung ist noch nicht enthalten.

## Installation über Home Assistant Marketplace

Voraussetzung: Home Assistant ab 2026.11 und Administratorzugriff.

1. [CNCB Beta im Marketplace öffnen](https://my.home-assistant.io/redirect/marketplace_repository/?owner=xC1x&repository=CNCB_beta&category=integration). Beim ersten Mal das benutzerdefinierte Repository hinzufügen.
2. **Installieren**. Danach unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** „Einkaufsliste Alpha“ auswählen oder [Einrichtung öffnen](https://my.home-assistant.io/redirect/config_flow_start/?domain=einkauf_alpha).
3. **Bestätigen**. Anschließend links **Einkaufsliste Alpha (Marketplace)** öffnen. Ein eventuell vorhandener älterer Seitenleisten-Eintrag ist davon getrennt und wird nicht überschrieben. Unter **Katalog bearbeiten** zuerst eine Gruppe und dann einen Artikel anlegen, oder direkt **+ Freitext** verwenden.

Kein Kopieren von Dateien, kein YAML-Eintrag und keine zusätzlichen Zugangsdaten für die lokale Liste. Dieser Weg ist für eine **frische Instanz ohne vorhandene Alpha** gedacht. Home Assistant kann bei Updates oder einer bisherigen Installation einen Neustart verlangen. Der Installationslink funktioniert, sobald im Zielrepo eine Version herunterladbar ist. In der Marketplace-Suche erscheint das Projekt erst nach Aufnahme in den Katalog.

## Erstnutzer-Test

Auf einer frischen Testinstanz ohne persönliche Einkaufsdaten anfangen. Nur den Link und diese Anleitung verwenden. Drei Dinge beobachten: Wo ist der erste unklare Schritt? Wie viele Klicks bis zur sichtbaren Liste? Lässt sich anschließend ein erster Artikel hinzufügen und auf einem zweiten geöffneten Bildschirm sehen? Rückmeldung: Stelle, erwartetes Verhalten, tatsächliches Verhalten.

## Daten und Updates

Die Datenbank liegt lokal in `.storage/einkauf_alpha.sqlite`, außerhalb des von Marketplace ersetzten Komponentenordners. Das Entfernen der Integration entfernt die Sidebar; die Datenbank bleibt bestehen. Kein Upload deiner Listen oder Kataloge. Das Panel ist derzeit auf Administratoren beschränkt. Vor Updates mit bestehender Liste empfiehlt sich ein Home-Assistant-Backup.

Eine bereits manuell per YAML eingerichtete Alpha nicht zusätzlich per UI anlegen. Beim gezielten Umstieg nach einem Backup nur den alten **Alpha**-YAML-Eintrag und die alte Alpha-Panel-Registrierung entfernen; die SQLite-Datei nicht ersetzen. Eine eigene Katalogvorlage bei Bedarf aus dem alten Komponentenordner nach `.storage/einkauf_alpha_reference.json` übernehmen. Keine bestehenden Einrichtungen ungefragt migrieren.

## Entwicklung und Veröffentlichung

Entwicklung und Verlauf liegen im separaten Gitea-Projekt. Änderungen werden in kleinen nachvollziehbaren Commits einschließlich technischer Dokumentation festgehalten. Für eine Veröffentlichung nur geprüfte Commits bzw. geprüfte Änderungen auf GitHub main übernehmen und einen regulären Release mit identischer Versionsnummer veröffentlichen. Private Instanzkonfiguration, Kataloge, Datenbanken, Sicherungen und Zugangsdaten gehören nicht ins Release. Der öffentliche Code steht unter der MIT-Lizenz.

Vor einem Release: Python- und Frontendtests, Hassfest, Marketplace-Validierung sowie ein Test auf einer separaten Home-Assistant-Instanz; Manifestversion und Release-Tag abgleichen.

### Katalog, Einkauf und Anpassung

- In **Katalog bearbeiten** gibt es Löschen mit Warnung und Bestätigung. Nur leere Gruppen ohne Untergruppen sind löschbar. Bereits auf der Liste stehende oder gekaufte Positionen bleiben beim Löschen eines Katalogartikels erhalten.
- **Im Laden** zeigt Artikelsymbole, Positionskommentare und Mengen. **Für später** zeigt die geplanten Termine. Datum antippen, um dessen Liste zu öffnen. **Liste leeren** betrifft dort nur diesen Termin; **Zurück zum aktuellen Einkauf** führt zurück. Im aktuellen Einkauf kannst du mit dem Häkchen alles oder mit dem Teilmengen-Knopf einen Teil abhaken. Nach einem Fehlgriff lässt sich auch die Teilmenge wieder öffnen.
- Unter **Einstellungen** lassen sich Knopf-, Schrift-, Badge- und Badge-Schriftfarbe sowie Farben und Symbole pro Laden ändern. Ein leeres Feld verwendet den Standard. Für zusätzliche Symbole installiere das gewünschte Icon-Set selbst in Home Assistant und trage das Symbol als 'paket:name' ein. Verwende nur Symbole, die du nutzen darfst. Es werden keine externen Symbolpakete installiert, geladen oder mitgeliefert.
- **Update** neben der Versionsnummer öffnet, wenn verfügbar, direkt den nativen HA-Update-Dialog für CNCB_beta. Ansonsten öffnet es den Repository-Eintrag im Marketplace. Die vollständige Versionsnummer im Panel entspricht dem GitHub-Release; du bestätigst das Update selbst. Für reguläre Releases müssen Vorabversionen nicht aktiviert werden. Die Einkaufsliste installiert nichts automatisch.


### Einkaufshistorie und Preise
„Liste leeren“ unter **Schon gekauft** übernimmt die Positionen in Summenzähler
pro Artikel (Kaufpositionen und Stückzahl). Käufe, die bereits ausgeblendet
wurden oder seit mehr als 30 Tagen abgehakt sind, werden beim Laden oder einem
neuen Einkauf ebenfalls zusammengefasst. Es gibt kein separates Protokoll pro
Einkauf. Für die Prognose bleiben maximal die letzten 25 unterschiedlichen
Kauftage je Artikel; mehrere Käufe am selben Tag zählen dafür einmal. Intern werden
Kauftage als kompakte Tageszahlen gespeichert. Bestehende Kauftage werden beim
Upgrade automatisch übertragen. Vor einem Downgrade auf 1.1.7 die Datenbank aus
einer Sicherung vor der Migration wiederherstellen, da ältere Versionen noch das
vorherige Format erwarten. Ein
Altbestand ohne Kaufdatum erhöht nur die Summen. Offene und geplante Positionen
bleiben unberührt. Die Prognose ist ab fünf Kauftagen verfügbar und verwendet
den Median der Abstände; der statistische Durchschnitt wird getrennt berechnet.
Eine Anzeige oder automatische Übernahme auf die Liste ist noch nicht enthalten.

Die Datenbank unterstützt getrennte Preisbeobachtungen je Artikel, Laden,
Datum, Einheit und Währung sowie verknüpfbare Bonpositionen. Preise werden
als Ganzzahlen mit vier Nachkommastellen gespeichert. Ein Beleg-Fingerabdruck
verhindert doppelte Imports. Die Oberfläche und OCR-Anbindung folgen separat;
aktuell werden keine Bons gelesen, Bilder gespeichert oder Preise eingetragen.
