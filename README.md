# Liebesschloss

Smartphone-Prototyp fuer virtuelle Liebesschloesser an einem QR-Ort.

## Lokal testen

```bash
npm start
```

Dann im gleichen WLAN auf dem Smartphone oeffnen:

```text
http://192.168.0.231:8080/index.html?place=demo-qr
```

Der QR-Code fuer diesen lokalen Test liegt in:

```text
liebeschloss-demo-qr.png
```

## GitHub

Fuer GitHub hochladen:

- `index.html`
- `server.js`
- `package.json`
- `README.md`
- `.gitignore`

Optional fuer den lokalen Test:

- `liebeschloss-demo-qr.png`

Der Ordner `archive/` enthaelt nur alte Referenzbilder, Screenshots und fruehere QR-Codes. Er muss nicht mit hochgeladen werden.

## Hinweis zum Hosting

GitHub Pages kann die App-Oberflaeche hosten. Der gemeinsame Schloss-Speicher in `server.js` braucht spaeter aber einen echten Server oder eine Datenbank wie Supabase/Firebase.
