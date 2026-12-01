# larswollny.de – Technische Dokumentation

Statische Autorenwebsite für Kurzgeschichten, Gedichte und Songtexte. Die Inhalte werden beim Build in fertige HTML-Seiten umgewandelt. Suche, Filter und weitere Interaktionen laufen anschließend im Browser.

## Technische Basis

| Bereich | Umsetzung |
| --- | --- |
| Seitengenerator | Jekyll |
| Templates | Liquid, HTML und YAML-Front-Matter |
| Texte | Markdown; kramdown mit GFM-Eingabeformat und `hard_wrap: true` |
| Gestaltung | Eigenes CSS, responsive Layouts, Systemschriften und SVG-Icons |
| Interaktionen | JavaScript ohne Frontend-Framework oder npm-Build |
| Medien | Lokale Bilder, WebP-Varianten und MP3-Dateien |
| Datenhaltung | Dateien im Repository; keine Anwendungsdatenbank |
| Sprache und Zeitzone | `de-DE`, `Europe/Berlin` |
| Öffentliche Basis-URL | `https://www.larswollny.de` |

Der Betrieb benötigt einen statischen Webserver. Ruby und Jekyll werden für die Generierung gebraucht, nicht für die Auslieferung der fertigen Website.

## Projektstruktur

```text
_config.yml                 Jekyll-Konfiguration und Ausschlüsse beim Build
_data/
  author.yml                Angaben für die Autorenvorstellung
  legal.yml                 Kontakt- und Anbieterangaben
  literary_quotes.yml       Manuell gepflegte Zitate für „Herausgegriffen.“
  text_categories.yml       Textarten und öffentliche Pfade
_layouts/
  magazine.html             Gemeinsames Seitengerüst
  story.html                Artikelansicht, eingebettet in magazine.html
_includes/                  Wiederverwendbare Liquid-/HTML-Komponenten
_texts/
  kurzgeschichten/          Kurzgeschichten
  lyrik/                    Gedichte und Songtexte
assets/
  css/                      Stylesheets
  js/                       Browser-Skripte
  images/stories/           Artikelbilder als Bild-Fallbacks
  images/optimized/         Vorbereitete responsive Bildvarianten
  audio/                    MP3-Dateien
index.html                  Startseite mit Textkarussell
stories.html                Gesamtübersicht unter /texte/ mit Suche und Filtern
texte/kurzgeschichten/      Eigene Übersicht der Kurzgeschichten
texte/lyrik/                Eigene Übersicht für Gedichte und Songtexte
docs/                      Nicht veröffentlichte Dokumentation und Cloudflare-301-Import
ueber-mich.html              Autorenvorstellung und Kontakt
impressum.html              Impressum
datenschutz.html            Datenschutzerklärung
404.html                    Fehlerseite
search-index.json           Liquid-Vorlage für den Volltextindex
feed.xml                    Liquid-Vorlage für den RSS-Feed
sitemap.xml                 Liquid-Vorlage für die Sitemap
robots.txt                  Crawler-Hinweise und Sitemap-Verweis
CNAME                       Domainangabe www.larswollny.de
_resources/                 Lokales Arbeitsmaterial; ignoriert und ausgeschlossen
_site/                      Generierte Website; nicht versioniert
```

`_config.yml` schließt außerdem lokale Werkzeuge, Caches und Dokumentation wie diese `readme.md` von der veröffentlichten Ausgabe aus. `.gitignore` regelt separat, welche lokalen Dateien nicht in Git aufgenommen werden.

## Layouts und gemeinsame Komponenten

`_layouts/magazine.html` enthält Dokumentkopf, Navigation, Hauptbereich, Footer, globale Skripte und die zentrale Wiedergabeerfassung. `_layouts/story.html` ergänzt Artikelkopf, Text, Medien, Werkzeugleisten und Empfehlungen.

| Komponente in `_includes/` | Aufgabe |
| --- | --- |
| `story-card.html` | Artikelkarte für die Startseite |
| `story-card-actions.html` | Kartenaktionen: Audiowiedergabe, Songtext-Link und Teilen |
| `story-share.html` | Gemeinsames Teilen-Menü mit E-Mail, WhatsApp, Linkkopie und nativer Teilen-Funktion |
| `story-toolbar.html` | Teilen und Drucken in der Artikelansicht |
| `page-actions.html` | Teilen am Seitenende, aktiviert über `footer_actions: share` |
| `copy-confirmation.html` | Gemeinsame Kopierbestätigung und Screenreader-Meldung |
| `song-player.html` | HTML-Audioplayer, Informationsdialog und Fallback-Text |
| `responsive-image.html` | Artikelbilder mit WebP-`srcset`, Größenangaben und Ladepriorität |
| `author-portrait.html` | Autorenporträt mit Bildvarianten |
| `story-recommendations.html` | Manuelle Empfehlungen aus `recommended_texts`, ersatzweise `fallback_texts`, jeweils in Listenreihenfolge |
| `story-recommendation-card.html` | Darstellung eines empfohlenen Textes |
| `story-classification.html` | Textart des Werks |
| `text-overview.html` | Gemeinsame Gesamt- und Rubrikübersichten mit Suche und Filtern |
| `breadcrumbs.html`, `breadcrumb-items.html` | Sichtbarer Seitenpfad und dieselben Einträge für JSON-LD |
| `story-description.html` | Beschreibung mit optionalem Verweis auf einen anderen Text |
| `story-date.html`, `story-card-dates.html` | Datumsdarstellung |
| `story-publication.html` | Hinweise auf externe Veröffentlichungen |
| `tagged-text-links.html` | Verweise auf nach Schlagwort gefilterte Texte |
| `selected-quote.html` | Zitatbereich „Herausgegriffen.“ auf „Hinter den Worten“, gespeist aus `literary_quotes.yml` |
| `contact-email.html` | E-Mail-Darstellung mit JavaScript-Aufbereitung und Noscript-Fallback |
| `elapsed-years.html` | Beim Build berechnete Jahresangabe |
| `seo.html` | Metadaten, Canonical-URL, Social-Metadaten und Favicons |
| `structured-data.html` | Schema.org-Daten als JSON-LD |

Die gemeinsame Textübersicht in `_includes/text-overview.html`, eingebunden durch `stories.html` und die beiden Rubrikseiten, besitzt eigenes Karten-Markup mit Suchmetadaten und Filterelementen. Sie verwendet dabei dieselben Includes für Bilder, Klassifikation, Datum, Beschreibung und Kartenaktionen wie andere Ansichten.

Das Teilen-Menü ist im Quellprojekt zentral gepflegt. Dass es im fertigen HTML pro Karte erscheint, ist das Ergebnis der statischen Generierung und erfordert keine mehrfachen Änderungen am Quelltext.

## JavaScript und CSS

Alle folgenden Skripte liegen in `assets/js/`. `page-hero.js` wird direkt hinter der Navigation synchron geladen, damit deren Höhe vor dem Aufbau des Heros feststeht. Die übrigen Skripte werden mit `defer` eingebunden.

| Datei | Aufgabe und Einbindung |
| --- | --- |
| `stories.js` | Global: Teilen, Linkkopie mit Fallback, Kopierbestätigung, Drucken, Wechsel zwischen Textfassungen und Quellenangaben beim Kopieren von Textauszügen |
| `contact.js` | Global: E-Mail-Adresse aus den vorbereiteten Daten zusammensetzen |
| `story-card-audio.js` | Global: Audiowiedergabe über Kartenaktionen steuern |
| `story-carousel.js` | Startseite: Navigation durch Textkarten |
| `page-hero.js` | Global: misst die Navigation vor dem Hero-Aufbau, aktualisiert die Höhe bei Größenänderungen und bindet die Weiterlese-Links nach dem DOM-Aufbau |
| `image-parallax.js` | Global: Scrollbewegung der Hero-, Bildband- und Artikelbilder im vorhandenen Bildüberstand; Desktop-Heros haben bei Bedarf eine kleine Reserve mit höchstens 5 % zusätzlichem Zoom; berücksichtigt reduzierte Bewegung und aktualisiert nur sichtbare Bilder |
| `story-search.js` | Textübersichten: Volltextsuche, Textart- und Tagfilter, Trefferanzeige, Vorschau und URL-Zustand; alle Filter ohne Seitenwechsel |
| `song-player.js` | Seiten mit Audio: Informationsdialog zum Song öffnen und schließen |
| `elapsed-years.js` | Autorenseite: Jahresangaben im Browser aktualisieren |
| `selected-quote.js` | Autorenseite: bei jedem Laden zufällig einen Eintrag aus der Zitatliste anzeigen |

`assets/css/magazine.css` enthält das zentrale Design, responsive Anpassungen, Fokusdarstellung, Regeln für reduzierte Bewegung und Druckansichten. `assets/css/no-script.css` wird auf der Textübersicht innerhalb von `<noscript>` geladen.

Die Grundinhalte sind bereits im HTML vorhanden. Ohne JavaScript bleiben Texte, Links, E-Mail-/WhatsApp-Teilen und der native Audioplayer nutzbar; Suche und weitere Komfortfunktionen benötigen JavaScript. Native Teilen- und Clipboard-Funktionen werden abhängig von Browserunterstützung und Verfügbarkeit aktiviert.

## Inhalte und Front-Matter

Jekyll verarbeitet `_texts/` als Collection `texts`. Die Unterordner `kurzgeschichten` und `lyrik` bestimmen die öffentliche Rubrik. Die URL folgt dem in `_config.yml` definierten Muster `/texte/:path/`, beispielsweise `/texte/kurzgeschichten/concordia/`. Defaults setzen `text_category` und `text_type` passend zum Quellordner. Die Gesamtübersicht liegt unter `/texte/`; beide Rubrikpfade besitzen eigene statische Übersichtsseiten.

`_data/text_categories.yml` enthält Namen und URLs der Textarten für Navigation und Breadcrumbs. `_includes/text-overview.html` erzeugt die drei Übersichten. Breadcrumbs erscheinen sichtbar und als JSON-LD. Einzelheiten und der Cloudflare-Import für die bisherigen URLs stehen in [docs/URL-MIGRATION.md](docs/URL-MIGRATION.md). Die CSV muss bei der Veröffentlichung separat in Cloudflare aktiviert werden.

Bis 700 Pixel Bildschirmbreite bleiben Breadcrumbs einzeilig: Bei mehr als zwei Ebenen zeigt die Navigation Startseite, einen mit „…“ beschrifteten Link zur direkten übergeordneten Rubrik und die aktuelle Seite. Sehr lange aktuelle Titel werden bei Platzmangel mit Auslassungspunkten gekürzt. Am Desktop und in den strukturierten Daten bleibt der vollständige Pfad erhalten. Im Startseitenkarussell sind die äußeren Bildkanten eckig: links in der linken Spalte, rechts in der rechten Spalte und mobil auf beiden Seiten. Bei den thematischen Textlinks auf „Hinter den Worten“ erscheinen die Punkttrenner nur zwischen Einträgen derselben Zeile.

### Einen neuen Text anlegen

1. Eine neue `.md`-Datei im passenden Ordner anlegen: `_texts/kurzgeschichten/` für Kurzgeschichten oder `_texts/lyrik/` für Gedichte und Songtexte.
2. Einen dauerhaften Dateinamen mit Kleinbuchstaben und Bindestrichen wählen, beispielsweise `mein-neuer-text.md`. Umlaute im Dateinamen als `ae`, `oe`, `ue` und `ß` als `ss` schreiben. Der Titel darf normale Umlaute und Großschreibung enthalten.
3. Die folgende Vorlage einfügen und Titel, Datum, Beschreibung und Tags anpassen. Die Einstellungen zwischen den beiden `---`-Zeilen heißen YAML-Front-Matter; darunter steht der eigentliche Text.
4. Bei Bedarf Bilder, Audio, weitere Textfassungen und manuelle Empfehlungen ergänzen. Die Felder dafür sind unten erklärt.
5. In der lokalen Jekyll-Vorschau die Textseite, die Übersicht unter `/texte/`, die passende Textartseite und die Startseite prüfen. Auch Bild, Zeilenumbrüche, Empfehlungen und gegebenenfalls Tabs und Audio kontrollieren.
6. Falls ein Auszug unter „Herausgegriffen.“ erscheinen soll, ihn zusätzlich in `_data/literary_quotes.yml` eintragen; siehe [Zitate pflegen](#zitate-für-herausgegriffen-pflegen).
7. Für die öffentliche Website die Änderungen einschließlich aller Medien veröffentlichen und einen neuen Jekyll-Build ausliefern lassen. Speichern in der lokalen Vorschau veröffentlicht den Text noch nicht auf der Domain.

Kopiervorlage ohne eigene Medien:

```markdown
---
layout: story
title: "Titel des Textes"
date: "2026-12-01"
published: true
show_on_home: true
description: "Kurze Beschreibung für Übersicht und Metadaten."
tags:
  - Gesellschaft
  - Freundschaft
recommended_texts: []
fallback_texts: []
---

Hier beginnt der Text.

Eine Leerzeile beginnt einen neuen Absatz.
```

Aus `_texts/kurzgeschichten/mein-neuer-text.md` entsteht `/texte/kurzgeschichten/mein-neuer-text/`. Der Dateiname und der Ordner bestimmen die URL; eine spätere Änderung des Titels allein ändert diese Adresse nicht. Beim Umbenennen oder Verschieben die Verweise in Empfehlungen, Zitaten und Beschreibungen sowie nötige 301-Weiterleitungen berücksichtigen.

YAML mit Leerzeichen statt Tabs einrücken. Wahrheitswerte als `true` oder `false` ohne Anführungszeichen schreiben. Datumsangaben im Format `"JJJJ-MM-TT"` und Texte mit Doppelpunkten oder besonderen Zeichen in Anführungszeichen setzen. Listen werden wie bei `tags` mit `-` geschrieben. Im Markdown bewirkt durch `hard_wrap: true` bereits ein einzelner Zeilenumbruch einen sichtbaren Umbruch; eine Leerzeile trennt Absätze beziehungsweise Strophen. Der Werktitel wird automatisch als Hauptüberschrift ausgegeben und braucht im Textkörper keine zweite `#`-Überschrift.

### Felder im Textkopf

Für jeden Text `layout`, `title`, `date` und `description` pflegen. Die übrigen Angaben sind optional oder werden über den Quellordner vorbelegt. Medienfelder gehören nur in die Datei, wenn die zugehörigen Medien tatsächlich vorhanden sind.

#### Grundangaben und Sichtbarkeit

| Feld | Bedeutung und Verhalten |
| --- | --- |
| `layout` | Für Texte immer `story`; verwendet die Artikelansicht mit Titel, Text, Werkzeugleisten und Empfehlungen. |
| `title` | Sichtbarer Werktitel; wird auch für Karten, Verlinkungen und als Grundlage der Metadaten verwendet. |
| `date` | Veröffentlichungsdatum, zum Beispiel `"2026-12-01"`. Steuert die Reihenfolge auf Übersichten und Startseite sowie Datumsangaben und Feed. Sichtbar wird derzeit Monat und Jahr ausgegeben. |
| `description` | Klartext für den Teaser, standardmäßig auch die Einleitung der Textseite sowie Such- und Social-Metadaten. Keine Markdown-Formatierung. |
| `published` | Ohne Angabe oder mit `true` veröffentlicht Jekyll den Text im normalen Build. `false` blendet das Werk vollständig aus: keine Detailseite, keine Teaserkarten und keine Einträge in Suche, Feed, Sitemap, Empfehlungen oder der Zitat-Auswahl. Anleitung unter [Einen Text vollständig ausblenden](#einen-text-vollständig-ausblenden). |
| `show_on_home` | `true`: Karte auf der Startseite anzeigen. `false`: nur aus dem Startseitenkarussell ausblenden. Ohne Angabe gilt ebenfalls „anzeigen“. Details siehe unten. |
| `tags` | Höchstens drei aussagekräftige Schlagwörter als Liste. Werden angezeigt und für Suche, Tagfilter, thematische Verweise auf „Hinter den Worten“ und strukturierte Metadaten verwendet. Sie bestimmen keine Empfehlungen. |

#### Textart, Sprache und Einleitung

| Feld | Bedeutung und Verhalten |
| --- | --- |
| `text_type` | Über den Ordner vorbelegt: `Kurzgeschichte` oder `Lyrik`. Sichtbare Textart, außerdem Grundlage für Darstellung, Teilen und strukturierte Daten. Für einen Song innerhalb von Lyrik `text_format` verwenden. |
| `text_category` | Ebenfalls über den Ordner vorbelegt: `kurzgeschichten` oder `lyrik`. Steuert Rubrikzuordnung und Breadcrumbs. Normalerweise nicht manuell überschreiben; Ordner und Rubrik sollen zusammenpassen. |
| `text_format` | Optionaler Darstellungshinweis wie `"Songtext"`, unabhängig von den Tags und der Textart. Beeinflusst die Textformatierung, erzeugt aber keine neue Rubrik oder URL. |
| `title_lang` | Sprache des Titels als Sprachcode, etwa `en-GB`. Ergänzt das Sprachkennzeichen an den Titelüberschriften. Ohne Angabe wird die deutsche Seitensprache geerbt. |
| `text_lang` | Sprache des eigentlichen Textes, etwa `en-GB`. Gilt auch für die Inhalte der Textfassungen und für die Sprachangabe des Werks in den strukturierten Daten. |
| `show_description` | `false` blendet die Beschreibung vor dem eigentlichen Text auf der Detailseite aus. Auf Karten und in Metadaten bleibt `description` erhalten. Ohne Angabe wird sie auf der Detailseite angezeigt. |
| `reading_note` | Optionaler Klartext-Hinweis vor dem Werk; wird mit dem Präfix „Hinweis:“ ausgegeben. |
| `description_link_text` | Exakter Ausschnitt aus `description`, der als Link erscheinen soll, zum Beispiel `Fusselsong`. Nur zusammen mit `description_link_url` verwenden. |
| `description_link_url` | Ziel des verlinkten Beschreibungsausschnitts, etwa `/texte/lyrik/jeder-dussel-hat-nen-fussel/`. In den Metadaten bleibt die Beschreibung Klartext. |

#### Bilder

| Feld | Bedeutung und Verhalten |
| --- | --- |
| `image` | Pfad des Artikelbilds, zum Beispiel `/assets/images/stories/beispiel.jpeg` oder eine WebP-Datei. Wird als Bild-Fallback, für die große Detailansicht und für Metadaten verwendet. Ohne eigenes Bild nutzen Karten das Standardmotiv; das große Bild auf der Textseite entfällt. |
| `image_alt` | Sachliche Beschreibung des Bildinhalts für das eigene Artikelbild; immer zusammen mit `image` pflegen. |
| `image_width` | Tatsächliche Breite der Datei aus `image` in Pixeln, als Zahl ohne `px`, zum Beispiel `1280`. Dient der Platzreservierung und den Bildmetadaten. |
| `image_height` | Tatsächliche Höhe der Datei aus `image` in Pixeln, zum Beispiel `853`. Zusammen mit `image_width` angeben. |
| `image_webp_base` | Gemeinsamer Pfad der responsiven WebP-Varianten ohne Größenendung und Dateiendung, etwa `/assets/images/optimized/beispiel`. Dazu müssen `beispiel-480.webp`, `beispiel-800.webp` und `beispiel-1280.webp` existieren. Ohne dieses Feld wird nur `image` verwendet. |

Beispiel für einen Text mit eigenen Bildern:

```yaml
image: /assets/images/stories/beispiel.jpeg
image_alt: "Eine leere Bank unter einer verschneiten Linde."
image_width: 1280
image_height: 853
image_webp_base: /assets/images/optimized/beispiel
```

#### Audio, Textfassungen und Veröffentlichungen

| Feld | Bedeutung und Verhalten |
| --- | --- |
| `audio` | Pfad einer lokalen MP3-Datei, zum Beispiel `/assets/audio/beispiel.mp3`. Erzeugt den Player und den Abspielbutton auf Karten. Bei Tabs dient diese Angabe als Ersatz für eine fehlende MP3 im ersten Tab. |
| `audio_duration` | Optionale Dauer für die strukturierten Audiodaten im ISO-8601-Format: `"PT3M58S"` bedeutet 3 Minuten und 58 Sekunden. Steuert nicht die tatsächliche Abspieldauer. |
| `song_idea_credit` | Zusätzlicher Hinweis zur Entstehung, zum Beispiel ein Dank an Mitwirkende. Erscheint in den Songinformationen zusätzlich zu den allgemeinen Angaben. |
| `tabs` | Liste mehrerer Fassungen desselben Werks. Jeder Eintrag kann Titel, Kennung, Inhalt, Darstellungshinweis und eigene Audiodaten enthalten; vollständige Anleitung unter [Mehrere Textfassungen als Tabs](#mehrere-textfassungen-als-tabs). |
| `publication_title` | Titel einer externen Veröffentlichung, zum Beispiel einer Anthologie. Aktiviert den Hinweis „Erschienen in:“ auf der Textseite und den Karten. |
| `publication_shop_name` | Beschriftung des externen Shoplinks, zum Beispiel `Bei Amazon ansehen`. Ohne Shopname und Shopadresse erscheint nur der Veröffentlichungstitel. |
| `publication_shop_url` | Vollständige externe Zieladresse einschließlich `https://`. Zusammen mit `publication_shop_name` und `publication_title` verwenden. |

#### Empfehlungen und Metadaten

| Feld | Bedeutung und Verhalten |
| --- | --- |
| `recommended_texts` | Manuelle Liste von Text-URLs für „Das könnte dir auch gefallen.“, in der gewünschten Reihenfolge. |
| `fallback_texts` | Manuelle Liste bewusst anderer Texte für „Lust auf was ganz anderes?“, wenn keine gültigen `recommended_texts` vorhanden sind. Details unter [Empfehlungen manuell festlegen](#empfehlungen-manuell-festlegen). |
| `seo_title` | Optionaler vollständiger Titel für Browser und Suchmaschinen. Ohne Angabe gilt `title` gefolgt von ` \| Lars Wollny`. Beeinflusst nicht den sichtbaren Werktitel und nicht automatisch den Social-Titel. |
| `seo_description` | Eigene Beschreibung für Suchmaschinen. Ohne Angabe wird `description` verwendet. Der sichtbare Teaser wird dadurch nicht geändert. |
| `social_title` | Eigener Titel für Open Graph und Twitter-/X-Metadaten. Ohne Angabe gilt wie beim Standard-SEO-Titel `title` gefolgt vom Seitennamen. |
| `social_description` | Eigene Beschreibung für Social-Metadaten. Ohne Angabe wird `description` verwendet. |
| `modified_on` | Datum einer tatsächlichen Überarbeitung im Format `"JJJJ-MM-TT"`; wird als `lastmod` in der Sitemap ausgegeben. Ändert weder das Veröffentlichungsdatum noch die Sortierung der Texte. |
| `noindex` | `true` setzt `noindex, follow`, entfernt die Seite aus der Sitemap und unterdrückt ihre JSON-LD-Daten. Die Seite bleibt veröffentlicht, verlinkbar und auf Übersichten sichtbar. Ohne Angabe oder mit `false` wird keine Indexierungssperre gesetzt. |
| `sitemap` | `false` lässt die Seite aus der Sitemap weg. Das allein setzt kein `noindex` und blendet den Text auf keiner Übersicht aus. Ohne Angabe wird ein veröffentlichter Text in die Sitemap aufgenommen, sofern `noindex` nicht gesetzt ist. |

Die technischen Werte `url`, `path`, `collection` und `content` erzeugt Jekyll selbst. Sie müssen nicht im Textkopf gepflegt werden. Autor und Website-Domain kommen aus der zentralen Konfiguration beziehungsweise dem gemeinsamen Layout.

### Anzeige auf der Startseite steuern

In jeder vorhandenen Markdown-Datei steht derzeit:

```yaml
show_on_home: true
```

Zum Ausblenden der Karte auf der Startseite genügt:

```yaml
show_on_home: false
```

Der Text bleibt auf seiner eigenen Seite, in der Gesamt- und Textartübersicht, in der Suche, im Feed sowie gegebenenfalls in Sitemap, Zitaten und manuell gewählten Empfehlungen verfügbar. Die Startseite sortiert die angezeigten Texte weiterhin nach `date`, neueste zuerst. Fehlt `show_on_home`, erscheint der veröffentlichte Text ebenfalls auf der Startseite. Wenn alle Texte ausgeblendet sind, entfällt das gesamte Karussell; der Weiterlesepfeil im Hero führt dann zur Autorenvorstellung auf derselben Seite.

`show_on_home: false` ist also nur die Startseitenauswahl. Für einen Entwurf `published: false` verwenden. `noindex: true` steuert dagegen die Indexierungsanweisung für eine weiterhin veröffentlichte Seite; `sitemap: false` allein nur ihre Aufnahme in die Sitemap.

### Einen Text vollständig ausblenden

Im YAML-Kopf der Markdown-Datei setzen:

```yaml
published: false
```

Beim normalen Jekyll-Build wird die Detailseite nicht ausgegeben. Der Text entfällt außerdem aus Startseite, Textübersichten, Suche, Feed, Sitemap, thematischen Verweisen, Empfehlungen und „Herausgegriffen.“. Die Markdown-Datei bleibt im Projekt erhalten. Ein eventuell vorhandenes `show_on_home: true` hebt `published: false` nicht auf.

Empfehlungslisten und Zitat-Einträge dürfen gespeichert bleiben; die Ausgabe überspringt unveröffentlichte Ziele automatisch. Mit `published: true` wird der Text beim nächsten Build wieder berücksichtigt.

Auf der öffentlichen Website wirkt die Änderung erst nach einem neuen Build und dessen Veröffentlichung. Die alte HTML-Ausgabe muss dabei ersetzt werden; gegebenenfalls müssen zwischengespeicherte Versionen erneuert werden. Die frühere Detailadresse liefert anschließend 404. Zugehörige Bild- und Audiodateien unter `assets/` werden durch dieses Feld nicht entfernt oder gesperrt.

Für die Prüfung einen normalen Build ohne `--unpublished` verwenden. Dieser Jekyll-Schalter ist ausdrücklich für eine Vorschau einschließlich unveröffentlichter Texte gedacht und darf für diesen Ausblendungsfall nicht im Veröffentlichungsprozess aktiviert sein.

`tags` sind die einzige Verschlagwortung. Sie dienen der sichtbaren Kennzeichnung, der Suche und dem Tagfilter. Empfehlungen werden unabhängig davon manuell über `recommended_texts` und ersatzweise `fallback_texts` festgelegt. Es gibt keine getrennten Genre- oder Empfehlungstags. Beim Umbenennen oder Verschieben einer Quelldatei mögliche URL-Änderungen und bestehende Verweise beachten.

Neue Kurzgeschichten liegen in `_texts/kurzgeschichten/`, neue Gedichte und Songtexte in `_texts/lyrik/`. Der Quellordner bestimmt die Textart und den URL-Pfad. Für die Tags gilt: maximal drei pro Text, wiederverwendbare inhaltliche Begriffe bevorzugen und prägende Einzelzuordnungen zulassen. Beispiel für „Tunnelmenschen“:

```yaml
tags:
  - Gesellschaft
  - Entfremdung
```

Die Tags steuern weder die Textformatierung noch die Audiowiedergabe. Songtexte erhalten bei Bedarf `text_format: "Songtext"`; für eine einzelne Tabfassung bleibt `tabs[].text_type` verfügbar. Die tatsächliche MP3 wird weiterhin über `audio` auf Artikel- oder Tabebene eingebunden.

### Zitate für „Herausgegriffen.“ pflegen

Die Zitate auf „Hinter den Worten“ werden ausschließlich in `_data/literary_quotes.yml` gepflegt. Sie werden nicht automatisch aus den Markdown-Dateien der Texte übernommen. Für ein neues Zitat einen weiteren Eintrag an die vorhandene YAML-Liste anhängen:

```yaml
- text: '„Nein. Du wartest darauf, dass ich aufhöre zu reden.“'
  title: Concordia
  url: /texte/kurzgeschichten/concordia/
```

- `text`: Der genaue Wortlaut des Zitats als Klartext. Markdown und HTML werden nicht formatiert.
- `title`: Der angezeigte Werktitel unter dem Zitat.
- `url`: Der öffentliche Pfad des zugehörigen Textes, ohne Domain, mit führendem und abschließendem `/`.

Für Gedichte oder andere mehrzeilige Auszüge `text: |-` verwenden und alle Zitatzeilen gleichmäßig einrücken. Die Zeilenumbrüche bleiben in der Anzeige erhalten:

```yaml
- text: |-
    nur diese menschen
    die durch diesen tunnel hetzen
    als wären sie noch lebendig
  title: Tunnelmenschen
  url: /texte/lyrik/tunnelmenschen/
```

Die Bindestriche vor `text` beginnen jeweils einen neuen Eintrag; `title` und `url` gehören auf derselben Einrückungsebene zum jeweiligen Zitat. Mehrere Zitate aus demselben Werk sind möglich. Zum Bearbeiten den bestehenden Eintrag ändern; zum Entfernen den gesamten Eintrag einschließlich `title` und `url` löschen. Wird die ganze Liste entfernt, die Datei als leere YAML-Liste `[]` speichern: Dann entfällt der Zitatbereich samt Überschrift.

Nach dem Speichern übernimmt die laufende Jekyll-Vorschau die Änderung beim Neuaufbau; für die öffentliche Website sind ein neuer Build und die Veröffentlichung erforderlich. Zum Prüfen `/ueber-mich/#herausgegriffen` öffnen. Bei einem neuen oder geänderten `url`-Eintrag zusätzlich den Link zur Quelle prüfen. Änderungen an Include oder JavaScript sind für neue Zitate nicht erforderlich.

`_includes/selected-quote.html` erzeugt die Darstellung und die verfügbaren Zitatvorlagen. Berücksichtigt werden nur Einträge, deren `url` zu einem vorhandenen, veröffentlichten Text gehört; Zitate von Texten mit `published: false` oder mit einer unbekannten Quelladresse entfallen automatisch. Bleibt kein gültiges Zitat übrig, wird der gesamte Bereich ausgeblendet. `assets/js/selected-quote.js` wählt bei jedem Laden zufällig einen gültigen Eintrag aus. Jeder gültige Eintrag hat dieselbe Auswahlwahrscheinlichkeit; Werke mit mehreren Zitaten sind dadurch insgesamt häufiger vertreten. Es gibt keine feste Rotation, Wiederholungen sind möglich. Ohne JavaScript erscheint der erste gültige Eintrag in Dateireihenfolge.

### Empfehlungen manuell festlegen

Im YAML-Front-Matter jeder Markdown-Datei bestimmt `recommended_texts`, welche Texte unter „Das könnte dir auch gefallen.“ erscheinen:

```yaml
recommended_texts:
  - /texte/kurzgeschichten/concordia/
  - /texte/lyrik/nur-dein-bestes/
```

Die Pfade beginnen mit `/texte/` und enden mit `/`. Sie entsprechen dem Pfad aus der Browseradresse ohne Domain. Der erste Eintrag erscheint zuerst; Tags, Textart und Veröffentlichungsdatum beeinflussen die Auswahl und Reihenfolge nicht. Empfehlungen gelten nur für den Text, in dessen Datei sie stehen; eine Gegenempfehlung muss in der anderen Datei separat eingetragen werden.

Wenn `recommended_texts` fehlt, leer ist oder keine gültigen Ziele enthält, wird stattdessen `fallback_texts` verwendet. Diese zweite Liste erscheint unter „Lust auf was ganz anderes?“ und wird ebenfalls manuell gepflegt:

```yaml
recommended_texts: []
fallback_texts:
  - /texte/kurzgeschichten/concordia/
  - /texte/kurzgeschichten/gesaessbewusstsein/
```

Die Website wählt automatisch zwischen den beiden Listen, ermittelt aber selbst keine zusätzlichen Texte. Sobald mindestens eine gültige Empfehlung in `recommended_texts` steht, wird ausschließlich diese Liste angezeigt; es wird nicht mit `fallback_texts` aufgefüllt. Doppelte Einträge, der eigene Text, nicht vorhandene Zieladressen und unveröffentlichte Texte werden in beiden Listen übersprungen. Nur wenn beide Listen keine gültigen Einträge enthalten, entfällt der gesamte Bereich. Zum vollständigen Ausblenden beide Listen leeren oder weglassen. Bei URL-Änderungen die Einträge in den anderen Markdown-Dateien mit anpassen.

### Mehrere Textfassungen als Tabs

Die folgenden Felder stehen innerhalb eines einzelnen Eintrags der Liste `tabs`:

| Feld im Tab | Bedeutung und Verhalten |
| --- | --- |
| `title` | Sichtbare Beschriftung der Fassung; für jeden Tab angeben. |
| `id` | Stabile, eindeutige Kennung wie `songtext`, ohne `#`. Daraus entstehen Direktlinks wie `#songtext`. Ohne Angabe wird sie aus `title` abgeleitet. |
| `content` | Markdown-Inhalt dieser Fassung als eingerückter Block mit `content: |`. Beim ersten Tab darf das Feld fehlen; dann wird der normale Textkörper der Datei verwendet. Weitere Tabs benötigen eigenen Inhalt. |
| `text_type` | Darstellung nur dieser Fassung, zum Beispiel `Songtext` oder `Gedicht`. Ohne Angabe gilt `text_format` des Artikels, ersatzweise dessen `text_type`. Ändert weder Rubrik noch URL des Werks. |
| `audio` | Eigene MP3 dieser Fassung. Beim ersten Tab wird ohne Angabe gegebenenfalls `audio` des Artikels übernommen; spätere Tabs übernehmen diese MP3 nicht. |
| `audio_duration` | ISO-8601-Dauer der MP3 dieser Fassung für die strukturierten Daten, zum Beispiel `"PT3M39S"`. |
| `song_idea_credit` | Zusätzlicher Entstehungshinweis zu dieser Fassung; ohne eigene Angabe wird der Hinweis des Artikels verwendet. |

Mit `tabs` im YAML-Front-Matter entstehen die Tabs automatisch in der angegebenen Reihenfolge, ohne feste Obergrenze:

```yaml
tabs:
  - title: "Gedicht"
    id: gedicht
  - title: "Songtext"
    id: songtext
    text_type: "Songtext"
    content: |
      [Strophe 1]
      Hier steht der Songtext.
      Die nächste Zeile.

      [Refrain]
      Hier steht der Refrain.
  - title: "English version"
    id: english
    text_type: "Songtext"
    content: |
      Here goes another version.
```

`title` ist die sichtbare Tab-Beschriftung. `id` ist die eindeutige, stabile Linkkennung innerhalb des Textes, etwa `#songtext`; dafür Kleinbuchstaben, Ziffern und Bindestriche verwenden. Ohne `id` wird die Kennung aus dem Titel erzeugt. Jeder Tab braucht eine andere Kennung.

Beim ersten Tab kann `content` entfallen: Er zeigt dann den normalen Markdown-Text unterhalb des abschließenden `---`. Weitere Tabs enthalten ihren Markdown-Text unter `content: |`; alle Inhaltszeilen müssen wie im Beispiel eingerückt sein. Auch der erste Tab kann einen eigenen `content`-Block haben.

`text_type` steuert die Darstellung (`Songtext`, `Gedicht` oder `Lyrik`) und übernimmt ohne eigene Angabe die `text_format`-Angabe des Artikels, ersatzweise dessen `text_type`. Tabs mit ausdrücklich gesetztem `text_type: "Songtext"` erhalten außerdem einen Direktlink auf den Artikelkarten. Alle Fassungen werden in die Volltextsuche aufgenommen. Ohne `tabs` wird der normale Markdown-Text wie bisher angezeigt. Ein vollständiges Beispiel ist `_texts/lyrik/tunnelmenschen.md`.

#### Eigene MP3 pro Tab

Jeder Tab kann `audio`, `audio_duration` und optional `song_idea_credit` erhalten:

```yaml
tabs:
  - title: "Original"
    id: original
    audio: /assets/audio/original.mp3
    audio_duration: "PT3M39S"
  - title: "Alternative"
    id: alternative
    audio: /assets/audio/alternative.mp3
    audio_duration: "PT4M12S"
    content: |
      Hier steht die alternative Textfassung.
```

Der Player steht innerhalb des zugehörigen Tabs. Beim Wechsel wird der verlassene Player pausiert; der neue startet erst durch Betätigung des Players. Tabs ohne `audio` haben keinen Player. Die Teaser-Kachel spielt die MP3 des ersten Tabs ab; zusätzliche MP3-Dateien erzeugen keine weiteren Kachelbuttons.

Bisherige `audio`-Angaben auf Artikelebene funktionieren weiterhin: Ohne Tabs erscheint der normale Player, bei Tabs gilt die Angabe als Ersatz für eine fehlende MP3 im ersten Tab. Weitere Tabs übernehmen diese MP3 nicht. `song_idea_credit` auf Artikelebene gilt als gemeinsamer Hinweis, den ein Tab überschreiben kann. `audio_duration` ist optional und beschreibt die Dauer für die strukturierten Metadaten.

## Caching und Cache-Aktualisierung

Alle lokalen CSS- und JavaScript-Einbindungen verwenden einheitlich den Jekyll-Build-Zeitstempel als Versionsparameter:

```liquid
{{ '/assets/css/magazine.css' | relative_url }}?v={{ site.time | date: '%s' }}
```

`site.time` liefert die Zeit des Builds; `%s` formatiert sie als Unix-Zeitstempel in Sekunden. Innerhalb desselben Builds erhalten die Einbindungen denselben Wert. Ein späterer Build mit neuem Zeitstempel erzeugt neue Asset-URLs, sodass Browser bei üblicher Cache-Konfiguration die neue Version anfordern.

Das Verfahren gilt auch für unveränderte CSS-/JavaScript-Dateien: Es ist eine Versionierung pro Build, kein Hash des Dateiinhalts. Manuelle Versionsnamen oder Datumskennungen sind nicht nötig. Neue CSS-/JavaScript-Einbindungen sollten dasselbe Muster verwenden.

Weitere Grenzen und Cache-Ebenen:

- Bilder, Audio, Favicons und `search-index.json` haben derzeit keinen solchen Versionsparameter. Bei Medienänderungen kann ein neuer Dateiname verwendet werden; andernfalls gelten die Cache-Regeln des ausliefernden Servers.
- HTTP-Cache-Header, Cache-Laufzeiten und CDN-Regeln sind im Repository nicht konfiguriert. Diese Dokumentation trifft keine Aussage über die tatsächlich beim Hosting gesetzten Header. Ein CDN muss Query-Parameter bei seinen Cache-Schlüsseln berücksichtigen, damit diese Versionierung dort wirkt.
- Die HTML-Seiten selbst müssen ebenfalls entsprechend den Hosting-Regeln aktualisiert werden, damit Besucher die neuen Asset-URLs erhalten.
- Es gibt keinen Service Worker und keinen Anwendungscache in Local Storage oder Session Storage.
- Der Suchindex wird bei Bedarf geladen und über ein Promise im Arbeitsspeicher der geöffneten Seite wiederverwendet. Bei Ladefehlern ist ein erneuter Versuch möglich; das ist getrennt vom HTTP-Caching.
- Lokale Jekyll-Caches wie `.jekyll-cache` dienen dem Build und sind keine Browser-Caches.

## Build und lokale Vorschau

Beim Build verarbeitet Jekyll Konfiguration, YAML-Daten, Markdown, Liquid und Layouts zu statischen Dateien in `_site/`. Auch Suchindex, Feed und Sitemap entstehen dabei aus ihren Vorlagen. Medien und andere statische Assets werden in die Ausgabe übernommen.

Voraussetzung ist eine lokal installierte, kompatible Ruby-/Jekyll-Umgebung einschließlich kramdown und GFM-Unterstützung. Das Repository enthält derzeit **keine `Gemfile`, keinen Lockfile und keine festgeschriebene Ruby-/Jekyll-Version**. Es gibt auch keine `package.json` oder versionierte CI-/Deployment-Pipeline. Die genaue produktive Build-Umgebung lässt sich daraus nicht rekonstruieren.

Wenn `jekyll` verfügbar ist, im Projektverzeichnis ausführen:

```sh
# Lokale Vorschau mit automatischem Neuaufbau
jekyll serve --host 127.0.0.1

# Produktionsausgabe erzeugen
JEKYLL_ENV=production jekyll build

# Jekyll-Diagnose
jekyll doctor
```

Die Vorschau ist standardmäßig unter `http://127.0.0.1:4000` erreichbar. Nach Änderungen an `_config.yml` den Vorschauprozess neu starten. Die Liquid-Quelldateien sollten nicht direkt über `file://` oder einen einfachen Dateiserver geöffnet werden; dafür zuerst Jekyll ausführen.

Für reproduzierbare Builds sollte die tatsächlich genutzte Umgebung über Ruby-Version, `Gemfile` und `Gemfile.lock` festgehalten werden. Änderungen am Textkopf mit `jekyll build --strict_front_matter` prüfen, damit fehlerhaftes YAML den Build mit einer Fehlermeldung abbricht.

## Hosting und Veröffentlichung

`CNAME` enthält `www.larswollny.de`; `_config.yml` definiert die absolute Basis-URL. Eine `CNAME`-Datei allein belegt weder den aktiven Hosting-Anbieter noch den Auslöser eines Deployments. Die konkrete Hosting-Konfiguration liegt nicht im Repository vor.

Bei einer Veröffentlichung der lokal erzeugten Ausgabe wird der Inhalt von `_site/` auf einem statischen Hosting bereitgestellt. Alternativ kann ein Hosting-Dienst den Jekyll-Build selbst ausführen. Welcher Weg produktiv verwendet wird, ist hier nicht festgelegt.

## Suche, SEO und Medien

- **Suche:** `search-index.json` enthält URLs und bereinigte Textinhalte einschließlich zusätzlicher Songtexte. `story-search.js` lädt den Index erst bei einer Suchanfrage. Bei einem Ladefehler bleiben Metadatentreffer möglich. Suchbegriff, Textart und Tag werden im URL-Fragment nach `#` gespeichert und daraus eingelesen. Textart und angeklickte Tags filtern die vorhandenen Karten im Browser ohne Seitenwechsel. Ein Tag-Dropdown gibt es nicht. Suchfeld, Textart-Auswahl und „Filter löschen“ stehen am Desktop in einer Zeile mit gleicher Feldhöhe. Die Textart-Auswahl enthält keine Zahlen; die Trefferanzeige lautet beispielsweise „7 Texte gefunden.“ Frühere Genre- und Formlinks werden auf passende Tags übertragen, soweit diese noch vorhanden sind. Entfallene oder unbekannte Tags werden beim Öffnen eines Filterlinks zurückgesetzt.
- **SEO:** `seo.html` erzeugt Titel, Beschreibungen, Canonical-Links, Open-Graph- und Twitter-Metadaten. `structured-data.html` ergänzt unter anderem Website, Autor, Seite, literarisches Werk und gegebenenfalls Audio als JSON-LD.
- **Sitemap und Feed:** Eigene Liquid-Vorlagen; der RSS-Feed enthält bis zu 20 Texte, nach Datum absteigend. Die Sitemap berücksichtigt die vorgesehenen Ausschlussfelder und Bildangaben.
- **Bilder:** Das Artikelbild-Include erwartet bei gesetztem `image_webp_base` WebP-Dateien mit den Endungen `-480.webp`, `-800.webp` und `-1280.webp`. Wichtige Bilder laden priorisiert, weitere verzögert. Die Varianten liegen fertig im Repository; ein automatischer Bildkonverter ist nicht enthalten.
- **Texte ohne eigenes Bild:** Karten und Empfehlungen verwenden das in `_config.yml` hinterlegte Standardmotiv mit dessen Alternativtext und Abmessungen. Die Artikelansicht zeigt in diesem Fall kein großes Artikelbild.
- **Hero-Bilder und Bildbänder:** Die Motive liegen unter `assets/images/optimized/hero/` als `hero-large-*.webp` mit 1774 × 887 Pixeln (2:1). Home und „Hinter den Worten“ verwenden aktuell die Herbstvarianten; die Auswahl steht in `magazine.css`. Die beiden Bildbänder in `ueber-mich.html` verwenden die `stock`-Motive. Ihre sichtbaren Rahmen haben am Desktop 2,4:1 und bis 850 Pixel Bildschirmbreite 2,3:1. Ab 600 Pixel sichtbarer Fensterhöhe füllen die drei Einstiegsheros mindestens die verbleibende Höhe unter der Navigation (`100dvh` abzüglich der von `page-hero.js` gemessenen Headerhöhe). Längerer Text darf den Bereich vergrößern; in flacheren Fenstern richtet sich die Höhe nach dem Inhalt, mit kleineren Innenabständen. Parallax nutzt den vorhandenen vertikalen Beschnitt. Zusätzlich erhalten die Desktop-Heros bis zu 2,5 % ihrer Höhe je Bildkante als Reserve (jeweils höchstens 20 Pixel), sodass der zusätzliche Zoom höchstens 5 % beträgt. Mobil sowie für Bildbänder und Artikelbilder bleibt es beim natürlichen Bildüberstand. Der Kontrastverlauf über den Hero-Fotos bewegt sich nicht mit.
- **Stabiler Bildaufbau:** Das Seitenverhältnis der Hero-Dateien steht als `--hero-image-ratio: 2` im CSS und muss bei einem Formatwechsel mitgeändert werden. So benötigt Parallax keinen zusätzlichen Bildladevorgang zur Größenbestimmung. Bereits sichtbare Bilder behalten beim Aktivieren ihren ursprünglichen Ausschnitt; ihre Bewegung beginnt relativ zur Anfangsposition. Die Headerhöhe wird vor dem Hero-Aufbau auf dem Dokumentwurzelelement gesetzt.
- **Audio:** MP3-Dateien werden lokal über HTML-Audio ausgeliefert. Karten laden Audio mit `preload="none"`; der Songdialog wird durch ein separates Skript ergänzt.

## Sicherheit und externe Dienste

Das Hauptlayout setzt eine Content Security Policy und die Referrer Policy `strict-origin-when-cross-origin` über Meta-Tags. Die CSP beschränkt Ressourcen überwiegend auf die eigene Herkunft. HSTS und Schutz gegen das Einbetten in fremde Frames müssen über HTTP-Header des Hostings umgesetzt werden; Meta-Tags ersetzen diese Header nicht.

GitHub Pages hostet die Website; Cloudflare übernimmt DNS, Reverse Proxy, CDN, Zwischenspeicherung, TLS und Schutz vor Angriffen. Cloudflare Workers zählen Seitenaufrufe sowie MP3- und PDF-Abrufe. Das zentral eingebundene `assets/js/audio-statistics.js` meldet den ersten Wiedergabestart je Audioelement und geladenem Dokument an `/statistik/wiedergabe`. Bei fehlgeschlagenen Meldungen kann ein späterer Start erneut gemeldet werden. Das Skript verwendet keine Cookies und keinen persistenten Browser-Speicher.

Die Statistik speichert Pfad, Datum und aggregierte Tageszahlen in Cloudflare D1 mit EU-Jurisdiktion. Das private Dashboard unter `statistik.larswollny.de` ist mit Cloudflare Access geschützt. Zusätzliche Worker-Protokollierung und Traces sind laut Betriebskonfiguration deaktiviert. Workers, Datenbank und Access werden außerhalb dieses Repositorys verwaltet. Die EU-Jurisdiktion der Datenbank begrenzt nicht sämtliche Verarbeitungen im weltweiten Cloudflare-Netzwerk.

Vor Veröffentlichung sind die Cloudflare-Auftragsverarbeitungsbedingungen, Drittlandgarantien, tatsächlichen Sicherheits-/Cookie-Einstellungen und Aufbewahrungsfristen zu prüfen. Die rechtliche Einordnung der clientseitigen Wiedergabemeldung nach § 25 TDDDG bleibt gesondert zu klären; fehlende Cookies allein belegen keine Einwilligungsfreiheit. Bereits früher im Browser gespeicherte Website-Daten werden vom aktuellen Code weder gelesen noch geschrieben oder gelöscht.

E-Mail- und WhatsApp-Teilen verwenden Links; weitere Apps werden über die native Web-Share-API angesprochen. Es gibt keinen eigenen Versanddienst und kein serverseitiges Kontaktformular.

## Typische Änderungen und Prüfung

| Änderung | Zuständige Dateien |
| --- | --- |
| Neuen Text veröffentlichen | `_texts/`, zugehörige Bilder und gegebenenfalls Audio |
| Text auf der Startseite anzeigen oder ausblenden | `show_on_home` im Kopf der jeweiligen Markdown-Datei; `true` zeigt die Karte, `false` blendet sie auf der Startseite aus |
| Text einschließlich Detailseite vollständig ausblenden | `published: false` im Markdown-Kopf; anschließend normal neu bauen und veröffentlichen |
| Zitat hinzufügen, ändern oder entfernen | `_data/literary_quotes.yml`; Anleitung unter „Zitate für ‚Herausgegriffen.‘ pflegen“ |
| Navigation oder Footer ändern | `_layouts/magazine.html` |
| Artikelansicht ändern | `_layouts/story.html` und zugehörige Includes |
| Teilen-Menü ändern | `_includes/story-share.html`, `assets/js/stories.js`, CSS |
| Kartenaktionen ändern | `_includes/story-card-actions.html`, gegebenenfalls `story-card-audio.js` |
| Suche oder Filter ändern | `stories.html`, `texte/`, `_includes/text-overview.html`, `search-index.json`, `story-search.js` |
| Gestaltung ändern | `assets/css/magazine.css`, gegebenenfalls `no-script.css` |
| Kontakt-/Anbieterdaten oder Datenschutzhinweise ändern | `_data/legal.yml` und betroffene Rechtstexte |
| Autorendaten ändern | `_data/author.yml`, `ueber-mich.html` |
| Domain oder globale Vorgaben ändern | `_config.yml`, `CNAME` und externe Hosting-/DNS-Konfiguration |

Nach Änderungen den Jekyll-Build ausführen und die betroffenen Seiten in der Vorschau prüfen. Für gemeinsame Komponenten insbesondere Startseite, Textübersicht und Artikelansicht vergleichen. Je nach Änderung auch mobile Ansicht, Tastaturbedienung, Betrieb ohne JavaScript, Druckansicht, Teilen, Suche und Audiowiedergabe prüfen. Ein automatisiertes Testsystem ist im Repository derzeit nicht enthalten.
