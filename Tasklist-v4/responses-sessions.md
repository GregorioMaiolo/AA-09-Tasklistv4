## Aufgabe 1 – Sessions verstehen

### 1. Warum braucht HTTP Sessions, und was wird im Cookie gespeichert?

HTTP ist zustandslos. Das bedeutet, dass der Server bei jeder Anfrage nicht automatisch weiss, welcher Benutzer gerade angemeldet ist. Sessions ermöglichen es, den Anmeldestatus eines Benutzers über mehrere Anfragen hinweg zu speichern. Im Cookie wird dabei nur die Session-ID gespeichert, nicht die Benutzerdaten oder das Passwort. Über diese ID kann der Server die passende Session und somit den angemeldeten Benutzer finden.

### 2. Was ist der Unterschied zwischen Authentifizierung und Autorisierung?

**Authentifizierung** bedeutet, die Identität eines Benutzers zu überprüfen. In der Tasklist geschieht das beispielsweise beim Login, indem die eingegebene E-Mail und das Passwort überprüft werden.

**Autorisierung** bedeutet, zu prüfen, welche Berechtigungen ein angemeldeter Benutzer hat. In der Tasklist darf beispielsweise nur ein Administrator die Benutzerverwaltung aufrufen und die Rollen anderer Benutzer ändern.

### 3. Warum ist der Standard-MemoryStore von express-session für den Produktivbetrieb ungeeignet?

Der MemoryStore speichert Sessions direkt im Arbeitsspeicher des Servers. Dadurch gehen alle Sessions verloren, wenn der Server neu gestartet wird. Ausserdem ist der MemoryStore nicht für grössere Anwendungen geeignet, da er Speicher nicht zuverlässig freigibt und bei vielen Sessions immer mehr Arbeitsspeicher verbrauchen kann. Für den Produktivbetrieb sollte deshalb ein geeigneter externer Session-Store verwendet werden, beispielsweise eine Datenbank.

## Aufgabe 4 – Routen schützen

Die Middleware lädt bei jeder Anfrage den Benutzer anhand der in der Session gespeicherten Benutzer-ID aus der Datenbank. Dadurch sind Rollenänderungen sofort wirksam. Der geladene Benutzer steht als `req.currentUser` und für die Views als `res.locals.currentUser` zur Verfügung.

`requireLogin` schützt die Startseite und alle Aufgaben-Routen. Nicht angemeldete Besucher werden auf `/login` weitergeleitet.

`requireAdmin` prüft zusätzlich die Rolle des angemeldeten Benutzers. Angemeldete Benutzer ohne Rolle `admin` erhalten den HTTP-Status 403.

### Browser-Test

- Ohne Anmeldung: Aufruf von `/` und `/aufgaben/neu` führt zu einer Weiterleitung auf `/login`. Aufruf von `/benutzer` führt ebenfalls zu `/login`.
- Mit einem normalen Benutzer: Geschützte Aufgaben-Seiten sind erreichbar, wenn der Benutzer angemeldet ist. Aufruf von `/benutzer` wird mit HTTP 403 abgelehnt.
- Mit einem Administrator: `/benutzer` ist erreichbar und liefert HTTP 200.

## Aufgabe 7 – Session-Sicherheit

Nach erfolgreichem Login und erfolgreicher Registrierung wird die Session mit `req.session.regenerate()` erneuert. Dadurch erhält der Benutzer eine neue Session-ID. Das erschwert Session-Fixation: Eine vor der Anmeldung bekannte oder vom Angreifer festgelegte Session-ID bleibt nach dem Login nicht gültig.

Das Session-Cookie ist mit folgenden Optionen konfiguriert:

- `httpOnly`: JavaScript im Browser kann das Cookie nicht auslesen. Das erschwert den Diebstahl der Session-ID durch eingeschleusten JavaScript-Code, etwa bei XSS.
- `sameSite: 'lax'`: Das Cookie wird bei den meisten Cross-Site-Anfragen nicht mitgesendet. Das reduziert das Risiko von CSRF-Angriffen; es ersetzt keinen vollständigen CSRF-Schutz.
- `maxAge`: Das Cookie läuft nach zwei Stunden ab. Das begrenzt, wie lange eine gestohlene Session-ID verwendet werden kann.
- `secure` in Produktion: Das Cookie wird nur über HTTPS übertragen. Dadurch wird das Mitlesen der Session-ID über unverschlüsselte Verbindungen verhindert.