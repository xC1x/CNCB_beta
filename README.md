# Einkaufsliste Alpha – Marketplace-Kandidat

H-designed, ai codet

Nicht veröffentlicht. Der Stand enthält Kategorie-Zähler, aber keine produktive Lagerverwaltung. Kein Eingriff in das laufende System.

## Testinstallation
Den Ordner custom_components/einkauf_alpha auf eine separate HA-Instanz ab Home Assistant 2026.11 kopieren, in configuration.yaml einkauf_alpha: {} ergänzen und Core neu starten. Als Administrator die Sidebar öffnen. Der Katalog startet leer. Die Original-Einkaufsliste wird nicht gelesen.

## Update und Rollback
1. Ein eigenes öffentliches GitHub-Repository für die Integration anlegen. Lizenz, Inhaber und die echten Manifest-Links documentation und issue_tracker sowie codeowners festlegen. Kein Upload aus dem produktiven Konfigurationsordner.
2. Nach bestandenen lokalen Tests, Hassfest, HACS-Validierung sowie Neuinstallation und Upgrade in einer getrennten HA-Testinstanz GitHub-Vorabrelease 1.1.0-alpha.2 erstellen. Manifestversion und Tag identisch halten. Über benutzerdefiniertes Marketplace-Repository installieren, Vorabversionen einschalten.
3. Stabilen Stand später ohne Prerelease-Kennung taggen und als Release veröffentlichen. Per Repository-Link sofort installierbar; öffentliche Auffindbarkeit separat per Katalog-PR. Updates bewusst auslösen, nicht automatisch.
4. Bestehende Alpha: SQLite konsistent sichern (SQLite-Backup oder gestoppter Core), alten Komponentenordner sichern. Optional private Vorlage vor dem Update nach .storage/einkauf_alpha_reference.json kopieren und nur alten Alpha-panel_custom-Eintrag entfernen. SQLite unter .storage/einkauf_alpha.sqlite bleibt außerhalb des ersetzten Ordners. App und Rückweg separat testen. Bei Rollback zunächst alten Code, SQLite nur bei erforderlicher Schemareparatur wiederherstellen.
5. Keine SQLite, echten Kataloge, Listen, Zugangsdaten oder privaten Infrastrukturdateien veröffentlichen.

Offen: Lagerverwaltung, externe Datenbank und frei konfigurierbare Läden. Die Testversion hat vier fest eingebaute Ladenfilter. Der Marketplace-Import und die Prüfungen im Zielrepo sind nicht ausgeführt.
https://contributors.home-assistant.io/marketplace/guides/integrations/
https://contributors.home-assistant.io/marketplace/guides/catalog/
