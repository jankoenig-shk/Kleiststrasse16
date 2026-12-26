# Kleiststraße 16

Website zur Sanierung: Haus, Geschosse, Räume mit Bildern und Ladenmappen, Animationen im 3D-Modell, Leistungsverzeichnis.
Veröffentlicht über GitHub Pages (Branch `main`, Ordner `/`). Stand 25. Dezember 2026.

## Aufbau
- `index.html` Startseite mit Außenansichten zum Umschalten (`img/aussen/`, Drehansicht aus 36 Bildern in `img/aussen/rund/`, Skript `assets/wahl.js`) · `eg/`, `og/`, `dg/` Geschosse · `raeume/<raum>/` Raumseiten (mit `ladenmappe/`)
- `rundgang/` 17 Rundumbilder aus allen Geschossen · `raeume/kueche/3d/` begehbares Küchenmodell mit Materialwahl · `raeume/kueche/wahl/` Bildebenen für den Variantenvergleich
- `animationen/` 3D-Modell des Erdgeschosses mit gerechnetem Licht (`haus.bin`) mit 1-m-Raster, Raummaßen und Rundgang · `lv/` Leistungsverzeichnis (`positionen.csv` für Excel)

Alle Pläne und das 3D-Modell beruhen auf denselben Vektordaten des Architektenplans (1 m = 28,35 pt bei 1:100).
Die Raumbilder sind mit Blender/Cycles gerechnete Visualisierungen, keine verbindlichen Planunterlagen.
