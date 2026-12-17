Carpeta preparada para los 6 clips independientes de narración comercial (español latinoamericano)
que se generarán en ElevenLabs en la fase posterior:

  scene01.mp3  — Escena 1 (00:00.0–00:06.0)
  scene02.mp3  — Escena 2 (00:06.0–00:15.0)
  scene03.mp3  — Escena 3 (00:15.0–00:23.5)
  scene04.mp3  — Escena 4 (00:23.5–00:34.0)
  scene05.mp3  — Escena 5 (00:34.0–00:44.5)
  scene06.mp3  — Escena 6 (00:44.5–00:54.0)

Para activarlos junto con el ducking automático de música (0.85 -> 0.24):
1. Colocar los 6 archivos aquí.
2. Cambiar `enableVoiceover: true` en src/Root.tsx (o pasarlo como --props='{"enableVoiceover":true}').
3. Ajustar las duraciones exactas (en frames) en src/audio/voiceover.ts según ffprobe.
