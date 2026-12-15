# 🎄 NaviDedica

Sorpresas navideñas personalizadas, gratis y sin registro. Escribes el nombre de esa persona especial, eliges un color, uno de los 12 diseños animados y una canción, y te llevas un link, una imagen o un archivo `.html` para enviar por WhatsApp.

**Web:** https://navidad-dedicatorias.vercel.app · **Video:** https://navidad-dedicatorias.vercel.app/video/

## Qué hay aquí

- `index.html`: toda la web (HTML, CSS y JS sin dependencias).
- `music/`: fragmentos de música de cada sorpresa.
- `video/`: el video promocional de 30 s, hecho en HTML usando la propia web (voz, subtítulos y animaciones).
- `video/render/`: graba ese video fotograma a fotograma a MP4 (Chrome + ffmpeg).

## Usar en local

```bash
node video/render/server.js . 5520
# abre http://localhost:5520
```

## Grabar el video a MP4

```bash
cd video/render
npm i
node server.js ../.. 5520     # en otra terminal
node capture.js               # sale en video/render/out/navidedica-30s.mp4
```

Hecho con cariño por **Fabricio Ricapa** · [@fabricio_rcp](https://www.instagram.com/fabricio_rcp/)
