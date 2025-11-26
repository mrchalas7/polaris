Polaris MUN — Desarrollo local
================================

Instrucciones rápidas para ejecutar el front-end Polaris localmente (macOS, zsh):

1) Instalar dependencias

```bash
npm install
```

2) Construir CSS de Tailwind (solo si cambias `src/index.css` o la configuración):

```bash
npm run build:css
```

3) Ejecutar la app en modo desarrollo

```bash
npm start
```

Notas importantes:
- Ya se ha preparado `tailwind.config.js` y `postcss.config.js` para ser compatibles con Create React App.
- Si ves warnings sobre source maps en `@mediapipe/tasks-vision`, son avisos y no bloquean el arranque; pueden ignorarse o resolverse actualizando/eliminando esa dependencia si no la usas.
- Para obtener glow avanzado en el globo 3D (mejor calidad visual), puedo integrar `@react-three/postprocessing` en la siguiente iteración.

Pruebas rápidas de QA visual:
- Abre `http://localhost:3000` y verifica hero centrado, globo con rotación, navbar sticky y sección de comisiones con 1–3 columnas según ancho.
- Revisa accesibilidad: tabulación por teclado, botones con `aria-label` y contraste.
