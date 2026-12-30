# Ogg te sigue con la mirada

**[Ver la página en vivo →](https://nobody2077.github.io/ogg-mirada/)**

Ogg es el protagonista de **Clan Goblin**, mi juego en desarrollo. Mueve el mouse o toca la pantalla y te sigue con los ojos.

![La página en computadora: atardecer, mañana y noche](docs/capturas/pc.jpg)

![La página en celular](docs/capturas/celular.jpg)

## Qué hace
- Los ojos llegan primero y la cabeza los sigue, con peso.
- Parpadea y respira. Si le tocas una oreja, la mueve y te contesta.
- Mañana, atardecer y noche cambian los colores y lo que dice.

## Cómo está hecho
HTML, CSS y JavaScript con WebGL, sin librerías ni modelo 3D.

1. **Captura** de Ogg dentro del juego (`scripts/retrato_ogg.gd`, Godot).
2. **Seis imágenes** de la misma cara, hechas con Gemini a partir de esa captura: frente, derecha, izquierda, arriba, abajo y ojos cerrados.
3. **Puntos** de la cara marcados en cada imagen (`scripts/puntos.py`).
4. **Malla:** `scripts/construir.py` quita el fondo y calcula cuánto se mueve cada punto entre una mirada y otra.
5. **En vivo:** `sitio/js/ogg.js` mueve la malla y mezcla las imágenes según dónde está el cursor.

| Carpeta | Para qué |
|---|---|
| `sitio/` | La página |
| `gemini/` | Las seis imágenes originales |
| `scripts/` | Retrato, puntos, malla y pruebas |
| `video/` | El video de la página, cuadro por cuadro, con sonido por código |

Para verla en tu computadora: `VER.bat`, o `python -m http.server` dentro de `sitio`.

## Créditos
Personaje, juego e idea de la página: Juan Yujra (Nobody2077). Inspirada en un tutorial de [@kutuzova_webdesign](https://t.me/kutuzova_webdesign). Letra Archivo, licencia OFL.
