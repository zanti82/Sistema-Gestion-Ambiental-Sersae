# SERSAE: despliegue en el PC de la oficina

Fecha: 2026-12-10

Alcance: aplicación offline, un solo PC, datos reales. El servidor solo acepta conexiones desde este PC (127.0.0.1).

---

## Requisitos

- Node.js 18 o superior.
- MongoDB Community Server instalado como servicio de Windows, con Startup Type **Automatic**.
- MongoDB Database Tools (necesario para `mongodump` en el Paso 6).
- Dependencias instaladas con `npm install`.

---

## Paso 1: Instalación

1. Verificar Node y npm:
   ```
   node -v
   npm -v
   ```
2. Instalar MongoDB Community Server (.msi, Complete setup, **Install MongoDB as a Service** marcado, cuenta **Network Service user**).
3. Verificar en `services.msc`: fila **MongoDB**, Estado **Ejecutándose**, Tipo de inicio **Automático**.
4. Ir a la carpeta del proyecto y ejecutar `npm install`.

---

## Paso 2: Revisión del código

Confirmar que:

- **`app.js`** escucha solo en 127.0.0.1:
  ```js
  app.listen(PORT, '127.0.0.1', function () { ... });
  ```
- **La ruta de registro** exige token y rol admin:
  ```js
  router.post('/register', authMiddleware.verificarToken, authMiddleware.verificarRol('admin'), authController.register);
  ```
- **`package.json`** tiene los scripts `start`, `seed` y `crear-admin`.

Comprobar el binding con `netstat -ano | findstr :3000`. Debe aparecer `127.0.0.1:3000` en estado LISTENING.

---

## Paso 3: Archivo `.env`

Variables necesarias (no guardar valores reales en este documento):

| Variable | Descripción |
|---|---|
| `PORT` | `3000` |
| `MONGO_URI` | Base de datos local de MongoDB (nombre de base igual en todo el proyecto) |
| `JWT_SECRET` | Secreto aleatorio largo |
| `SESSION_SECRET` | Secreto aleatorio largo, distinto del anterior |
| `NODE_ENV` | `development` |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Valores falsos (el login con GitHub no se usa en este PC) |
| `ADMIN_NOMBRE` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Datos del primer admin. **Borrar `ADMIN_PASSWORD` después del Paso 4.** |

Generar cada secreto:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

`.env` nunca se sube a GitHub. Debe estar en `.gitignore`.

---

## Paso 4: Primera ejecución

1. Cargar el catálogo de trámites:
   ```
   npm run seed
   ```
2. Crear el primer admin:
   ```
   npm run crear-admin
   ```
   Respuesta esperada: `Admin creado correctamente`.
3. Iniciar el servidor:
   ```
   npm start
   ```
   Respuesta esperada: `Server running in port:3000`.
4. Abrir `http://127.0.0.1:3000` e iniciar sesión con el admin.
5. Detener el servidor (Ctrl+C) y borrar la línea `ADMIN_PASSWORD` del `.env`.

---

## Paso 5: Arranque y acceso rápido

### Archivo `iniciar-sersae.bat`

Abre el servidor en su propia ventana y después abre el navegador:

```bat
@echo off
REM Ir a la carpeta del proyecto
cd /d "C:\Users\TuUsuario\Desktop\sersae"
REM Iniciar el servidor en una ventana aparte
start "SERSAE servidor" cmd /k npm start
REM Esperar 5 segundos para que el servidor esté listo
timeout /t 5 /nobreak > nul
REM Abrir la aplicación en el navegador
start "" http://127.0.0.1:3000
```

Cambiar la ruta por la ruta real del proyecto.

### Arranque automático al encender el PC

1. Presionar Win + R, escribir `shell:startup` y presionar Enter.
2. Copiar `iniciar-sersae.bat` en esa carpeta.

### Acceso directo en el escritorio

1. Clic derecho en `iniciar-sersae.bat` > **Enviar a** > **Escritorio (crear acceso directo)**.
2. Para cambiar el icono: clic derecho en el acceso directo > **Propiedades** > **Cambiar icono**.

Si el servidor ya está corriendo, no usar el acceso directo: aparecería un error de puerto 3000 en uso.

### Detener SERSAE: `detener-sersae.bat`

Detiene el proceso que usa el puerto 3000 (solo SERSAE, no otros programas Node):

```bat
@echo off
REM Buscar el proceso que usa el puerto 3000 y detenerlo
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do taskkill /PID %%a /F
REM Mostrar mensaje
echo SERSAE detenido.
```

---

## Operación diaria

- **Abrir:** doble clic en `iniciar-sersae.bat` (o el servidor arranca solo al encender el PC).
- **Cerrar:** ejecutar `detener-sersae.bat`.
- **Importante:** cerrar la pestaña del navegador **no** detiene el servidor. Cerrar la ventana "SERSAE servidor" sí lo detiene.

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `Puerto 3000 en uso` | El servidor ya está corriendo | Ejecutar `detener-sersae.bat` y volver a iniciar |
| La app no conecta a la base de datos | El servicio MongoDB está detenido | Revisar `services.msc` y el Estado de MongoDB |
| Registro sin login devuelve 401 | Correcto: la protección funciona | Ninguna |
| `Falta ADMIN_EMAIL...` | Faltan variables en `.env` | Revisar el Paso 3 |

---

## Pendiente

- **Paso 6:** `respaldo-sersae.bat` con respaldo diario (`mongodump`) mediante `schtasks`, y prueba de restauración.
- Pendientes de código antes de cualquier servidor público: ver la lista de limitaciones del README.
