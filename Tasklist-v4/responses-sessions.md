## Aufgabe 1 – Sessions verstehen

### 1. Warum braucht HTTP Sessions, und was wird im Cookie gespeichert?

HTTP ist zustandslos. Das bedeutet, dass der Server bei jeder Anfrage nicht automatisch weiss, welcher Benutzer gerade angemeldet ist. Sessions ermöglichen es, den Anmeldestatus eines Benutzers über mehrere Anfragen hinweg zu speichern. Im Cookie wird dabei nur die Session-ID gespeichert, nicht die Benutzerdaten oder das Passwort. Über diese ID kann der Server die passende Session und somit den angemeldeten Benutzer finden.

### 2. Was ist der Unterschied zwischen Authentifizierung und Autorisierung?

**Authentifizierung** bedeutet, die Identität eines Benutzers zu überprüfen. In der Tasklist geschieht das beispielsweise beim Login, indem die eingegebene E-Mail und das Passwort überprüft werden.

**Autorisierung** bedeutet, zu prüfen, welche Berechtigungen ein angemeldeter Benutzer hat. In der Tasklist darf beispielsweise nur ein Administrator die Benutzerverwaltung aufrufen und die Rollen anderer Benutzer ändern.

### 3. Warum ist der Standard-MemoryStore von express-session für den Produktivbetrieb ungeeignet?

Der MemoryStore speichert Sessions direkt im Arbeitsspeicher des Servers. Dadurch gehen alle Sessions verloren, wenn der Server neu gestartet wird. Ausserdem ist der MemoryStore nicht für grössere Anwendungen geeignet, da er Speicher nicht zuverlässig freigibt und bei vielen Sessions immer mehr Arbeitsspeicher verbrauchen kann. Für den Produktivbetrieb sollte deshalb ein geeigneter externer Session-Store verwendet werden, beispielsweise eine Datenbank.