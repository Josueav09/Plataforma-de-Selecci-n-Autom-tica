# 🎁 Sistema de Sorteos Visuales - Rifa

Sistema web completo para realizar sorteos visuales basados en números de tickets contenidos en archivos Excel. Incluye ruleta animada, historial de ganadores, y múltiples opciones de sorteo.

## 🚀 Características

- ✅ Carga de archivos Excel (.xlsx, .xls) localmente o desde OneDrive
- ✅ Ruleta visual animada con efectos
- ✅ 3 modos de sorteo diferentes
- ✅ Historial de ganadores
- ✅ Exportación de resultados a CSV
- ✅ Persistencia de datos (localStorage)
- ✅ Animaciones de confeti
- ✅ Diseño responsive (móvil, tablet, desktop)
- ✅ No requiere backend - 100% cliente

## 📁 Estructura del Proyecto

```
RIFA/
│
├── index.html          # Página principal
├── styles.css          # Estilos personalizados
├── app.js              # Lógica de la aplicación
├── README.md           # Este archivo
│
├── assets/
│   ├── images/         # Imágenes (logo, etc.)
│   └── icons/          # Iconos y favicon
│
├── examples/
│   └── tickets.xlsx    # Archivo de ejemplo
│
└── docs/
    └── screenshots/    # Capturas de pantalla
```

## 🛠️ Tecnologías Utilizadas

- **HTML5 + CSS3**
- **Bootstrap 5.3** (desde CDN)
- **JavaScript ES6+** (Vanilla JS)
- **SheetJS (xlsx)** - Para leer archivos Excel
- **canvas-confetti** - Para animaciones de confeti
- **Bootstrap Icons** - Iconografía

## 📋 Requisitos del Archivo Excel

El archivo Excel debe contener al menos una columna con los números de ticket. La aplicación buscará automáticamente columnas con estos nombres:

- `N° TICKET`
- `N°TICKET`
- `N TICKET`
- `TICKET`
- `Nº TICKET`
- `NO TICKET`
- `NUM TICKET`

### Ejemplo de Estructura:

| N° TICKET | TITULAR | FORMA DE PAGO | MONTO | VENDEDOR | NUMERO DE CONTACTO |
|-----------|---------|---------------|-------|----------|-------------------|
| T001      | Juan P. | Efectivo      | 50    | María    | 999888777         |
| T002      | Ana G.  | Transferencia | 50    | Carlos   | 988777666         |
| T003      | Luis M. | Yape          | 50    | María    | 977666555         |

**Nota:** Solo la columna de tickets es obligatoria. Las demás columnas son opcionales.

## 🎮 Cómo Usar

### 1. Cargar el Archivo Excel

**Opción A: Archivo Local**
1. Haz clic en "Subir archivo local"
2. Selecciona tu archivo `.xlsx` o `.xls`
3. El sistema cargará automáticamente los tickets

**Opción B: URL de OneDrive**
1. Sube tu archivo a OneDrive
2. Obtén el enlace de descarga directa (ver sección OneDrive más abajo)
3. Pega el enlace en el campo "URL OneDrive"
4. Haz clic en "Cargar"

### 2. Seleccionar Modo de Sorteo

Antes de girar, elige una de las 3 opciones:

- **Opción 1**: El primer número que salga gana inmediatamente
- **Opción 2**: Se ignora el primer número, el segundo gana
- **Opción 3**: Se ignoran los dos primeros números, el tercero gana

### 3. Realizar el Sorteo

1. Haz clic en el botón "GIRAR RULETA"
2. La ruleta girará mostrando números aleatorios
3. Cuando se detenga, se mostrará el proceso según la opción elegida
4. El ganador final será eliminado de participantes y añadido al historial
5. Se lanzará confeti y aparecerá un modal con el ganador

### 4. Exportar Resultados

- Haz clic en "Exportar Ganadores (CSV)" para descargar la lista de ganadores
- El archivo incluirá: Premio, Ticket, Fecha y Hora

## 🔄 Gestión de Estado

### Guardar Estado
- Haz clic en "Guardar Estado" para guardar la sesión actual
- Los datos se guardan en el navegador (localStorage)
- Al recargar la página, se restaurará automáticamente

### Reiniciar
- Haz clic en "Reiniciar" para empezar desde cero
- Requiere confirmación para evitar pérdidas accidentales

## ☁️ Uso con OneDrive

### Obtener Enlace de Descarga Directa:

1. **Subir archivo a OneDrive**
   - Ve a [OneDrive](https://onedrive.live.com)
   - Sube tu archivo `tickets.xlsx`

2. **Compartir archivo**
   - Haz clic derecho en el archivo
   - Selecciona "Compartir" → "Cualquier persona con el vínculo puede ver"
   - Copia el enlace compartido

3. **Convertir a enlace directo**
   
   **Método 1 (Manual):**
   - Enlace original: `https://onedrive.live.com/?id=XXX`
   - Agregar al final: `&download=1`
   - Enlace final: `https://onedrive.live.com/?id=XXX&download=1`

   **Método 2 (Usando herramienta):**
   - Usa [OneDrive Direct Link Generator](https://syncwithtech.blogspot.com/p/direct-download-link-generator.html)
   - Pega tu enlace y obtén el enlace directo

### Problemas con CORS

Si encuentras errores de CORS al cargar desde OneDrive:

**Solución Recomendada**: Usar un proxy simple

```javascript
// Opción: Usar un servicio proxy público (para desarrollo)
const proxyUrl = 'https://api.allorigins.win/raw?url=';
const fileUrl = proxyUrl + encodeURIComponent(tuEnlaceOneDrive);
```

**Para Producción**: Crear un backend simple con Node.js/Express

## 🌐 Hospedar en GitHub Pages

### Pasos:

1. **Crear repositorio en GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/sorteo-rifa.git
   git push -u origin main
   ```

2. **Activar GitHub Pages**
   - Ve a Settings → Pages
   - Source: Deploy from branch `main`
   - Folder: `/ (root)`
   - Guarda los cambios

3. **Acceder al sitio**
   - URL: `https://TU-USUARIO.github.io/sorteo-rifa/`

## 🔒 Consideraciones de Seguridad y Privacidad

⚠️ **IMPORTANTE**:

- **No subas archivos con datos personales sensibles** a repositorios públicos
- Si el Excel contiene información privada (nombres, teléfonos, etc.):
  - Mantén el repositorio privado, O
  - No incluyas el archivo Excel en el repositorio
  - Solo comparte el enlace de OneDrive con personas autorizadas
- Para cumplimiento GDPR: asegúrate de tener consentimiento para procesar datos

### Recomendaciones:

- Usa la opción de archivo local para eventos en vivo
- Si usas OneDrive, configura contraseña en el enlace compartido
- No compartas URLs públicas con datos sensibles

## 🧪 Casos de Prueba

### Archivo de Ejemplo

El proyecto incluye `examples/tickets.xlsx` con 20 tickets de prueba (T001-T020).

### Escenarios de Prueba:

**Escenario 1: Opción 1**
- Selecciona Opción 1
- Gira 3 veces
- Verifica que cada ganador se elimina y no vuelve a aparecer

**Escenario 2: Opción 2**
- Selecciona Opción 2
- Gira la ruleta
- Verifica que el primer número aparece como "saltado"
- El segundo número debe ser el ganador
- En el siguiente sorteo, el "saltado" anterior debe poder participar

**Escenario 3: Opción 3**
- Selecciona Opción 3
- Gira la ruleta
- Verifica que los dos primeros números son saltados
- El tercer número debe ser el ganador

**Escenario 4: Validación**
- Con menos de 3 participantes activos
- Intenta usar Opción 3
- Debe aparecer mensaje de error

## 🎨 Personalización

### Cambiar Colores

Edita `styles.css`:

```css
/* Gradiente principal */
body {
    background: linear-gradient(135deg, #TU-COLOR-1 0%, #TU-COLOR-2 100%);
}

/* Ruleta */
.ruleta-display {
    background: linear-gradient(135deg, #TU-COLOR-1 0%, #TU-COLOR-2 100%);
}
```

### Agregar Logo

1. Coloca tu logo en `assets/images/logo.png`
2. Edita `index.html`:

```html
<span class="navbar-brand mb-0 h1">
    <img src="assets/images/logo.png" height="30" class="me-2">
    Sistema de Sorteos - Rifa
</span>
```

## 🆘 Solución de Problemas

### El archivo no carga
- Verifica que el archivo sea `.xlsx` o `.xls`
- Asegúrate que contenga al menos una columna con "TICKET"
- Revisa que no esté corrupto

### Error de CORS con OneDrive
- Usa un enlace de descarga directa
- Considera usar un proxy (ver sección OneDrive)
- O usa la opción de archivo local

### La ruleta no gira
- Verifica que haya cargado al menos 1 ticket
- Revisa la consola del navegador (F12) para errores
- Recarga la página

### Los ganadores no se guardan
- Asegúrate de hacer clic en "Guardar Estado"
- Verifica que el navegador permita localStorage
- No uses modo incógnito

## 🚀 Mejoras Futuras (Roadmap)

- [ ] Modo oscuro/claro
- [ ] Efectos de sonido para la ruleta
- [ ] Animación de ruleta más compleja (Canvas)
- [ ] Soporte multi-idioma
- [ ] Opción para reingresar ganadores manualmente
- [ ] Mapeo flexible de columnas Excel
- [ ] Integración con Google Sheets
- [ ] Impresión de certificados de ganadores

## 📄 Licencia

Este proyecto es de código abierto. Puedes usarlo, modificarlo y distribuirlo libremente.

## 👨‍💻 Contribuciones

Las contribuciones son bienvenidas. Para contribuir:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Si encuentras algún problema o tienes sugerencias:

- Abre un Issue en GitHub
- Describe el problema detalladamente
- Incluye capturas de pantalla si es posible

---

**Desarrollado con ❤️ para sorteos justos y transparentes**