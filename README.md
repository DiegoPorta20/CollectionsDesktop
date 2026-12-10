# Cobranza para Windows (Electron)

Empaqueta la aplicación web (`../web`) en un instalador `.exe`. Necesita internet, igual que la web, y usa el
backend de Railway (`web/src/environments/environment.desktop.ts`).

## Generar el instalador

```powershell
cd desktop
npm.cmd install
npm.cmd run dist        # compila la web (configuración desktop) y crea release\Cobranza-Setup-<versión>.exe
```

`npm.cmd start` abre la app sin crear el instalador (para probar).

Si `npm install` no descarga Electron (npm bloquea su script de instalación), ejecuta
`node node_modules\electron\install.js`.

## Notas

- La app se sirve desde `app://cobranza`. El backend debe permitir ese origen en `CORS_ORIGINS`
  (hoy está en `*`, que lo incluye). Si lo restringes, agrega `app://cobranza`.
- Para cambiar el servidor, edita `web/src/environments/environment.desktop.ts` y vuelve a generar.
- Para una versión nueva, sube `version` en `package.json` y ejecuta `npm.cmd run dist`. Instalar encima
  conserva la sesión.
- El instalador no está firmado: Windows SmartScreen mostrará "Windows protegió su PC". Usa
  **Más información → Ejecutar de todas formas**.
- Ícono: `build/icon.png` (512×512).
