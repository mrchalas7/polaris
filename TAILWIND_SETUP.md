Tailwind CSS integration
=======================

Pasos rápidos para habilitar Tailwind en este proyecto (macOS, zsh):

1. Instalar dependencias de desarrollo:

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

2. Verifica que `tailwind.config.js` y `postcss.config.js` existen (ya añadidos en repo).

3. Construir CSS (dev):

```bash
npm run build:css
```

4. En tu `index.html` o en el import principal (`src/index.js`) incluye el CSS generado si usas la salida por defecto, o importa `./src/index.css` si estás procesando con Tailwind.

Notas:
- Este repo ya contiene directivas `@tailwind` en `src/index.css` y una configuración base en `tailwind.config.js`.
- Después de instalar, ejecuta `npm start` para levantar la app y `npm run build:css` en paralelo si necesitas reconstruir CSS.
