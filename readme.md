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
| `story-recommendations.html` | Auswahl weiterer Texte über gemeinsame `tags`, sonst `fallback_texts` |
| `story-recommendation-card.html` | Darstellung eines empfohlenen Textes |
| `story-classification.html` | Textart des Werks |
| `text-overview.html` | Gemeinsame Gesamt- und Rubrikübersichten mit Suche und Filtern |
| `breadcrumbs.html`, `breadcrumb-items.html` | Sichtbarer Seitenpfad und dieselben Einträge für JSON-LD |
| `story-description.html` | Beschreibung mit optionalem Verweis auf einen anderen Text |
| `story-date.html`, `story-card-dates.html` | Datumsdarstellung |
| `story-publication.html` | Hinweise auf externe Veröffentlichungen |
| `tagged-text-links.html` | Verweise auf nach Schlagwort gefilterte Texte |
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

`assets/css/magazine.css` enthält das zentrale Design, responsive Anpassungen, Fokusdarstellung, Regeln für reduzierte Bewegung und Druckansichten. `assets/css/no-script.css` wird auf der Textübersicht innerhalb von `<noscript>` geladen.

Die Grundinhalte sind bereits im HTML vorhanden. Ohne JavaScript bleiben Texte, Links, E-Mail-/WhatsApp-Teilen und der native Audioplayer nutzbar; Suche und weitere Komfortfunktionen benötigen JavaScript. Native Teilen- und Clipboard-Funktionen werden abhängig von Browserunterstützung und Verfügbarkeit aktiviert.

## Inhalte und Front-Matter

Jekyll verarbeitet `_texts/` als Collection `texts`. Die Unterordner `kurzgeschichten` und `lyrik` bestimmen die öffentliche Rubrik. Die URL folgt dem in `_config.yml` definierten Muster `/texte/:path/`, beispielsweise `/texte/kurzgeschichten/concordia/`. Defaults setzen `text_category` und `text_type` passend zum Quellordner. Die Gesamtübersicht liegt unter `/texte/`; beide Rubrikpfade besitzen eigene statische Übersichtsseiten.

`_data/text_categories.yml` enthält Namen und URLs der Textarten für Navigation und Breadcrumbs. `_includes/text-overview.html` erzeugt die drei Übersichten. Breadcrumbs erscheinen sichtbar und als JSON-LD. Einzelheiten und der Cloudflare-Import für die bisherigen URLs stehen in [docs/URL-MIGRATION.md](docs/URL-MIGRATION.md). Die CSV muss bei der Veröffentlichung separat in Cloudflare aktiviert werden.

Ein neuer Text besteht aus YAML-Front-Matter und anschließendem Markdown:

```yaml
---
layout: story
title: "Titel des Textes"
date: "2026-11-22"
text_type: "Kurzgeschichte"
description: "Kurze Beschreibung für Übersicht und Metadaten."
tags:
  - Dystopie
  - Gesellschaft
  - Macht
image: /assets/images/stories/beispiel.jpeg
image_webp_base: /assets/images/optimized/beispiel
image_width: 1280
image_height: 853
image_alt: "Beschreibung des Bildinhalts."
---
```

Wichtige optionale Felder:

- `text_type`: Über den Quellordner vorbelegt: `Kurzgeschichte` oder `Lyrik`.
- `tags`: Höchstens drei aussagekräftige Tags pro Text. Gemeinsam verwendete Tags bevorzugen; ein besonders prägender Einzelbegriff darf bleiben. Ein separates Feld `genre` oder `forms` wird nicht gepflegt.
- `text_format`: Optionaler Darstellungshinweis, etwa `Songtext`, damit die Formatierung unabhängig von den Tags bleibt. Dies ist keine zusätzliche Filter- oder Verzeichnisebene.
- `text_category`: Über den Quellordner vorbelegte Rubrikkennung für Übersichten und Breadcrumbs.
- `title_lang`, `text_lang`: Sprache von Titel und Text, etwa `en-GB`.
- `audio`, `audio_duration`: Lokale Audiodatei und ISO-8601-Dauer, etwa `PT3M58S`.
- `tabs`: Liste mit Titeln und optionalen Markdown-Inhalten für beliebig viele Textfassungen; Format siehe unten.
- `song_idea_credit`: Zusätzlicher Hinweis zur Entstehung eines Songs.
- `reading_note`, `show_description`: Lesehinweis und Steuerung der Einleitung.
- `description_link_text`, `description_link_url`: Verlinkter Bestandteil der Beschreibung.
- `publication_title`: Hinweis auf eine Veröffentlichung; weitere zugehörige Felder siehe `story-publication.html` und vorhandene Texte.
- `fallback_texts`: Liste von Artikel-URLs als Empfehlungen, wenn keine gemeinsamen Tags gefunden werden.
- `modified_on`: Änderungsdatum für die Sitemap.
- `seo_title`, `seo_description`, `social_title`, `social_description`: Gezielte Metadaten-Overrides.
- `noindex`, `sitemap`: Steuerung von Indexierung und Sitemap-Aufnahme.

`tags` sind die einzige Verschlagwortung. Sie dienen der sichtbaren Kennzeichnung, der Suche, dem Tagfilter und den Empfehlungen. Es gibt keine getrennten Genre- oder Empfehlungstags. Beim Umbenennen oder Verschieben einer Quelldatei mögliche URL-Änderungen und bestehende Verweise beachten.

Neue Kurzgeschichten liegen in `_texts/kurzgeschichten/`, neue Gedichte und Songtexte in `_texts/lyrik/`. Der Quellordner bestimmt die Textart und den URL-Pfad. Für die Tags gilt: maximal drei pro Text, wiederverwendbare inhaltliche Begriffe bevorzugen und prägende Einzelzuordnungen zulassen. Beispiel für „Tunnelmenschen“:

```yaml
tags:
  - Gesellschaft
  - Entfremdung
```

Die Tags steuern weder die Textformatierung noch die Audiowiedergabe. Songtexte erhalten bei Bedarf `text_format: "Songtext"`; für eine einzelne Tabfassung bleibt `tabs[].text_type` verfügbar. Die tatsächliche MP3 wird weiterhin über `audio` auf Artikel- oder Tabebene eingebunden.

### Mehrere Textfassungen als Tabs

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

Die Befehle beschreiben den vorgesehenen Jekyll-Ablauf. Beim Erstellen dieser Dokumentation war Jekyll lokal nicht installiert; ein vollständiger Build wurde daher nicht ausgeführt. Für reproduzierbare Builds wäre als nächster Schritt die tatsächlich genutzte Umgebung über Ruby-Version, `Gemfile` und `Gemfile.lock` festzuhalten.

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
