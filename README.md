# Hub

Pantalla de inicio para la Samsung TU7000 (Tizen 5.5), con estética tipo Apple TV. Es un módulo de [TizenBrew](https://github.com/reisxd/TizenBrew).

- **Destacados**: al entrar, la pantalla completa muestra un slide de imágenes. Primero va lo que dejaste a medio ver (OK lo retoma en el episodio exacto) y después una foto por app. Cambia solo cada 8 segundos; con ◀ ▶ pasás vos, con ▼ bajás a las apps y con ▲ desde la primera fila volvés.
- **Top shelf**: arriba se ve la app enfocada, con su foto y su logo.
- **Íconos originales**: el servicio lee el ícono instalado de cada app en la tele; si alguno no sirve, usa el dibujado. Se cambia en Ajustes.
- **Fila 1**: Netflix, YouTube (abre TizenTube, sin publicidad), Disney+, Prime Video, HBO Max, Apple TV.
- **Fila 2**: Spotify, Apple Music, Internet, Entradas (HDMI), Ajustes.
- Reloj, fecha y clima de Recoleta (Open-Meteo, sin cuenta).
- Salvapantallas con tus fotos de la carpeta `fotos` (ver `fotos/LEEME.md`), o una aurora si está vacía. Botón azul, o solo después de unos minutos.
- Ajustes (botón amarillo): sonidos, salvapantallas, animaciones completas o livianas.

## Instalar en la tele

1. Subí esta carpeta a un repositorio **público** de GitHub, por ejemplo `mmagnani2016-pixel/hub`, y creá un tag (por ejemplo `v0.2.0`).
2. En TizenBrew: **Module Manager → Add module** y escribí `gh/mmagnani2016-pixel/hub@v0.2.0`.
3. En los ajustes de TizenBrew, elegí **Hub** como módulo de **Autolaunch**.
4. En la barra de apps de Samsung, mové TizenBrew al primer lugar.

Para actualizar, creá un tag nuevo (`v0.1.1`…) y cambiá el módulo a ese tag. jsDelivr guarda las ramas en caché unas 12 horas; los tags se actualizan al instante.

## Probar en la computadora

```
python3 -m http.server 8766
```

Abrí `http://localhost:8766/app/index.html?demo` (`?demo` agrega contenido de ejemplo). Con las flechas, Enter y Escape se maneja como con el control.

## Partes

- `app/`: la pantalla (HTML, CSS y JS, compatibles con el Chromium 69 de la tele).
- `service/service.js`: un servicio local en `127.0.0.1:8098` que corre dentro de TizenBrew. Abre las apps, lee el "Seguir viendo" y cambia la entrada HDMI (experimental). Solo responde a la página del Hub.

Créditos: fotos de las apps de StockSnap y rawpixel (CC0, dominio público). Íconos de marcas de [Simple Icons](https://simpleicons.org) (CC0). Tipografía Inter (OFL). La lectura del feed "Seguir viendo" sigue lo que hacen tizen-tvhome y AeroTizen (MIT).
