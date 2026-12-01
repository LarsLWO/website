# Textstruktur und URL-Umstellung

## Zielstruktur

- `/texte/`: alle Texte, bisheriger Navigationsname „Geschriebenes“.
- `/texte/kurzgeschichten/`: Kurzgeschichten.
- `/texte/lyrik/`: Gedichte und Songtexte, einschließlich Werken mit beiden Fassungen.

Jede dieser URLs besitzt eine beim Jekyll-Build erzeugte `index.html`. Artikel liegen eine Ebene darunter. Die Quellordner `_texts/kurzgeschichten/` und `_texts/lyrik/` bestimmen die Textart und die öffentlichen Pfade; `_config.yml` ergänzt `text_category` und `text_type` über Defaults. Namen und URLs werden in `_data/text_categories.yml` gepflegt.

Es gibt zwei Ordnungsebenen: Textart und Tags. `tags` enthält höchstens drei prägende Themen oder literarische Ausrichtungen pro Text. Wiederverwendbare Tags werden bevorzugt; ein besonders passender Einzelbegriff darf bleiben. Die bisherigen Felder `genre`, `forms` und `recommendation_tags` sind in die gemeinsame Tagliste überführt. Empfehlungen werden unabhängig von den Tags manuell über die URL-Liste `recommended_texts` im jeweiligen Markdown-Front-Matter festgelegt; die Listenreihenfolge bestimmt die Anzeige. Bei einer leeren oder fehlenden Empfehlungsliste wird die ebenfalls manuell gepflegte URL-Liste `fallback_texts` unter „Lust auf was ganz anderes?“ angezeigt. Nur wenn beide Listen keine gültigen Ziele enthalten, entfällt der Bereich. `text_format` auf Artikelebene und `tabs[].text_type` für eine einzelne Textfassung sind reine Darstellungshinweise und unabhängig von den Tags. Die tatsächlichen Audiodateien werden weiterhin über `audio` eingebunden.

Die Gesamtübersicht bietet ein maximal 400 Pixel breites Suchfeld, die Textart-Auswahl und den Button „Filter löschen“ in einer gemeinsamen, gleich hohen Zeile; auf schmalen Bildschirmen wird umgebrochen. Alle Filter arbeiten im Browser ohne Seitenwechsel. Der Zustand steht im URL-Fragment (`#category=lyrik&tag=Gesellschaft`). Tags werden über die anklickbaren Stichwörter auf den Karten ausgewählt. Der aktive Tag wird oberhalb der Ergebnisse angezeigt und kann dort entfernt werden; ein Tag-Dropdown gibt es nicht. Zurücksetzen stellt auf der Gesamtübersicht sämtliche Texte wieder her; auf einer Textartseite bleibt die dortige feste Textart erhalten. Die Textartseiten dienen weiterhin als direkte URL- und Breadcrumb-Ziele und funktionieren ohne JavaScript.

Ältere Einzelfilterlinks werden auf passende, weiterhin vorhandene Tags übertragen: zum Beispiel `genre=Dystopie` auf `tag=Dystopie`. Der bisherige Filter `genre=Lyrik` wird auf die Textart Lyrik übertragen. Eine explizite `tag`-Angabe hat Vorrang. Die umbenannten Tags `Gesellschaftskritik` und `Vergänglichkeit` werden auf `Gesellschaft` beziehungsweise `Erinnerung` übertragen. Entfallene oder unbekannte Tags sowie alte Form-/Musikfilter ohne entsprechendes Tag werden zurückgesetzt, damit sie keine versteckte leere Ergebnismenge erzeugen.

Die Textart-Auswahl zeigt ausschließlich Bezeichnungen ohne Trefferzahlen. Nicht verfügbare Alternativen werden anhand des aktiven Tags und der Suche deaktiviert; eine gewählte Option bleibt bedienbar. Die Ergebnisanzeige nennt nur die Trefferzahl, etwa „7 Texte gefunden.“ oder „1 Text gefunden.“ Breadcrumb-Links verwenden die gemeinsame `link-label`-Gestaltung ohne zusätzliche Unterstreichung; Einträge und Trennzeichen sind an derselben Textgrundlinie ausgerichtet. Mobil bis 700 Pixel wird der Pfad einzeilig als Startseite, „…“-Link zur direkten übergeordneten Rubrik und aktuelle Seite dargestellt; bei nur zwei Ebenen bleiben beide ausgeschrieben. Der aktuelle Titel darf bei Platzmangel mit Auslassungspunkten gekürzt werden. Desktop-Darstellung und JSON-LD behalten alle Ebenen.

## 301-Weiterleitungen über Cloudflare

**Die Datei `cloudflare-301.csv` ist vorbereitet, aber allein durch den Jekyll-Build noch nicht aktiv.** GitHub Pages wertet keine `.htaccess` aus. Die Weiterleitungen müssen in Cloudflare importiert und durch eine Bulk Redirect Rule aktiviert werden. Es werden keine HTML-/JavaScript-Weiterleitungen als HTTP-301 ausgegeben.

Die CSV ist nach dem [offiziellen Cloudflare-Importformat](https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/csv-file-format/) aufgebaut, **ohne Kopfzeile**, in dieser Spaltenreihenfolge:

```text
SOURCE_URL,TARGET_URL,STATUS_CODE,PRESERVE_QUERY_STRING,INCLUDE_SUBDOMAINS,SUBPATH_MATCHING,PRESERVE_PATH_SUFFIX
```

Die 12 Einträge decken die bisherige Gesamtübersicht und die alten Rubrikpfade ab. Die drei Regeln mit `SUBPATH_MATCHING=TRUE` übernehmen sämtliche Artikelpfade und deren Titelslugs. Die Quell-URLs ohne Schema gelten für HTTP und HTTPS auf `www.larswollny.de`; andere Subdomains werden nicht einbezogen. Query-Parameter bleiben erhalten. Die Zieladressen enthalten kein Fragment, sodass Browser bestehende Fragmente wie `#songtext` oder `#tag=Humor` übernehmen können.

| Alte URL | Neues Ziel |
| --- | --- |
| `/stories/` | `/texte/` |
| `/texts/` | `/texte/` |
| `/texts/short/concordia/` | `/texte/kurzgeschichten/concordia/` |
| `/texts/short/gesaessbewusstsein/` | `/texte/kurzgeschichten/gesaessbewusstsein/` |
| `/texts/short/schneewartezeit/` | `/texte/kurzgeschichten/schneewartezeit/` |
| `/texts/poems/tunnelmenschen/` | `/texte/lyrik/tunnelmenschen/` |
| `/texts/songs/jeder-dussel-hat-nen-fussel/` | `/texte/lyrik/jeder-dussel-hat-nen-fussel/` |
| `/texts/songs/bits-of-fluff/` | `/texte/lyrik/bits-of-fluff/` |

Die alten Rubrikpfade selbst sowie die Varianten ohne abschließenden Schrägstrich werden ebenfalls weitergeleitet. Unbekannte Artikelslugs bleiben unbekannt und führen auch am neuen Ort zu 404.

### Aktivierung bei der Veröffentlichung

1. Neue Ausgabe lokal bauen und die drei Übersichten sowie alle sechs Artikel prüfen.
2. Im Cloudflare-Konto eine Bulk Redirect List anlegen und `docs/cloudflare-301.csv` importieren. Bestehende Listen und Regeln unverändert lassen.
3. Die neue Jekyll-Ausgabe auf GitHub Pages veröffentlichen und die zugehörige Bulk Redirect Rule für die neue Liste aktivieren. Beide Schritte müssen bei der Umstellung zusammen erfolgen: Ohne aktivierte Regeln wären alte Artikeladressen nach der Veröffentlichung nicht mehr erreichbar; vor der Veröffentlichung würden Weiterleitungen auf noch fehlende Ziele zeigen.
4. Für alle alten Artikelpfade und Übersichten prüfen: erste Antwort `301`, `Location` zeigt direkt zum passenden neuen Pfad, Endziel liefert `200`. Auch alte Rubrikpfade ohne Slash prüfen.
5. Zusätzlich im Browser `/stories/#tag=Humor` und `/texts/poems/tunnelmenschen/#songtext` öffnen. Tagfilter beziehungsweise Songtextfassung müssen am neuen Ort aktiv sein. Vor-/Zurück-Navigation und kombinierte neue Filter prüfen.

Beispiel für die HTTP-Prüfung nach Aktivierung:

```sh
curl -I https://www.larswollny.de/texts/short/gesaessbewusstsein/
curl -IL https://www.larswollny.de/texts/songs/bits-of-fluff/
```

Interne Links, Suchindex, Feed, Sitemap, Canonical-URLs, Zitatquellen und Empfehlungen verwenden bereits die neuen URLs. Bilder und MP3-Dateien behalten ihre bisherigen Asset-Adressen. Die neue Geschichte „Auf der Flucht“ ist nicht Bestandteil dieser Umstellung.
