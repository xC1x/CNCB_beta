# CNCB Einkaufslisten-Integration für Home Assistant

H-designed!aiCoded

Die Idee stammt von einem Menschen. Alle Projekttexte und der gesamte Code wurden vollständig mit KI generiert.

Eine lokale Einkaufsliste mit Artikelkatalog, Ladenfiltern und geräteübergreifender Aktualisierung. In Home Assistant heißt sie **Einkaufsliste Alpha**.

## Installation über Home Assistant Marketplace

Voraussetzung: Home Assistant ab 2026.11 und Administratorzugriff.

1. [CNCB Beta im Marketplace öffnen](https://my.home-assistant.io/redirect/marketplace_repository/?owner=xC1x&repository=CNCB_beta&category=integration) und das benutzerdefinierte Repository hinzufügen.
2. **Installieren** wählen. Dann unter **Einstellungen → Geräte & Dienste → Integration hinzufügen** „Einkaufsliste Alpha“ auswählen oder [Einrichtung öffnen](https://my.home-assistant.io/redirect/config_flow_start/?domain=einkauf_alpha).
3. **Bestätigen** und links **Einkaufsliste Alpha (Marketplace)** öffnen. Unter **Katalog bearbeiten** kannst du Gruppen und Artikel anlegen, oder direkt **+ Freitext** nutzen.

Home Assistant kann nach Installation oder Update einen Neustart verlangen. Bis zur Aufnahme in den offiziellen Katalog öffnest du die Integration über den Repository-Link oben, nicht über die Marketplace-Suche.

## So nutzt du die Einkaufsliste

- **Einkaufsliste:** Eine Hauptkategorie öffnet ihren Inhalt unter der angeklickten Reihe. Unterkategorien nutzen denselben Bereich. Erneut auf die Hauptkategorie tippen, um alles zu schließen. Ein Tipp auf den Artikel oder Plus fügt ein Stück hinzu.
- **Unterkategorie verschieben:** In **Katalog bearbeiten** die Unterkategorie öffnen, **Diese Gruppe bearbeiten → Unterkategorie verschieben** wählen und mit **Speichern** bestätigen. Die lokale Datenbank verschiebt alle enthaltenen Artikel gemeinsam; ihre IDs und Einkaufsdaten bleiben unverändert. Ein externer Backend-Dienst muss die Funktion ausdrücklich unterstützen.
- **Im Laden:** Tippen auf den Artikelnamen hakt alles ab. Minus hakt ein Stück ab.

- **Katalog bearbeiten:** Artikel und Gruppen anlegen, verschieben und nach Bestätigung löschen. Nur leere Gruppen ohne Untergruppen können gelöscht werden. Vorhandene Einkaufspositionen bleiben erhalten.
- **Im Laden:** Artikel nach Laden filtern und vollständig oder in Teilmengen abhaken. Symbole, Kommentare und Mengen stehen bei den Artikeln. Einen Fehlgriff kannst du rückgängig machen.
- **Für später:** Datum auswählen, um den geplanten Einkauf zu öffnen. **Liste leeren** betrifft dort nur diesen Termin. Über **Zurück zum aktuellen Einkauf** kommst du wieder zur aktuellen Liste.
- **Einstellungen:** Farben für Knöpfe, Schrift und Badges sowie Ladenfarben und -symbole ändern. Zusätzliche Icon-Sets kannst du selbst in Home Assistant installieren und als `paket:name` verwenden. Die Integration bringt keine externen Icon-Sets mit.
- **Update** neben der Versionsnummer öffnet den Home-Assistant-Update-Dialog oder, falls er nicht verfügbar ist, den Marketplace-Eintrag.

## Daten und Updates

Listen und Katalog bleiben lokal in Home Assistant. Die Einkaufsliste ist derzeit nur für Administratoren sichtbar. Ein Update oder das Entfernen der Integration löscht die lokale Datenbank nicht. Vor Updates mit bestehender Liste empfiehlt sich ein Home-Assistant-Backup.

Wenn du bereits eine manuell eingerichtete Alpha nutzt, erstelle vor dem Umstieg ein Backup und richte nicht zusätzlich eine zweite Instanz mit derselben Datenbank ein.

Unter **Schon gekauft** werden abgeschlossene Positionen beim Leeren in Kauf- und Mengensummen je Artikel übernommen. Die Historie behält höchstens 25 unterschiedliche Kauftage pro Artikel, ohne einzelne Einkaufstouren dauerhaft zu protokollieren.

Für die **Kaufhistorie** wähle einen Artikel in der Einkaufsliste aus. Ab fünf unterschiedlichen Kauftagen erscheint ein geschätzter nächster Kaufzeitpunkt. Die Prognose ändert deine Liste nicht.

## Lager

- **Katalog bearbeiten:** Öffne einen Artikel, wähle sein **Ziellager** und speichere. Neu abgehakte Mengen werden nach der Rückgängig-Frist automatisch dort eingelagert. Mit **Kein Ziellager** kannst du den Standard wieder entfernen.
- **Lager → Eingekauft:** Hier bleiben neue Käufe ohne Ziellager, bis du sie einlagerst. Tippe auf den Einkauf und wähle nach Ablauf der Rückgängig-Frist einen Lagerort, zum Beispiel Keller oder Schrank. Bei einem Freitext-Einkauf wählst du zusätzlich den passenden Katalogartikel. Das ändert dessen Standard-Ziellager nicht. Alte Käufe werden nicht nachgebucht.
- **Lager → Einlagern:** Wähle einen Artikel über seine Symbolkachel, die Gruppen oder die Suche. Gib danach Menge und Lagerort an. Mindesthaltbarkeitsdatum und Reservierung sind optional.

Der Lagerbestand ist nach Lagerort aufgeteilt. Die Lagerverwaltung ist für die lokale Datenbank verfügbar.

## Lizenz

[MIT](LICENSE)
