# backend-uas-2026

**Repositorio Integrador — Desarrollo Backend de Aplicaciones (UAS · Facultad de Ingeniería Mochis)**

* **Estudiante:** Diego Barreras Peña (`23122846`) — Grupo `4-02`
* **Profesor Titular:** Dr. Herman Geovany Ayala Zúñiga

---

## Actividad 3.5 — CLI `ls-clone` fuertemente tipado en TypeScript (ESM)

Migración e implementación profesional de la herramienta de línea de comandos `ls-clone` utilizando **TypeScript estricto** (`"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`), resolución de módulos **`NodeNext` (ES Modules)** y lectura concurrente no bloqueante con `node:fs/promises` + `Promise.all()`.

### Estructura modular

```text
backend-uas-2026/
├── .gitignore                        # Ignora node_modules/, dist/ y .env
├── package.json                      # "type": "module", scripts build y ls-clone
├── tsconfig.json                     # Compilación estricta ES2022 / NodeNext -> ./dist
├── src/
│   ├── types/
│   │   └── file-info.interface.ts    # Interfaces estrictas IFileInfo e ICliOptions
│   ├── utils/
│   │   └── formatters.ts             # Formateo tipado de bytes (KB/MB/GB) y permisos octales
│   └── cli.ts                        # Punto de entrada CLI con Promise.all y tolerancia a fallos
├── dist/                             # Artefactos JavaScript transpilados (ignorado en Git)
├── laboratorios/
│   └── semana2-streams/              # Actividad 2.2 (Streams, Transform y Pipeline)
├── environment-check.js              # Actividad 1.5 (Introspección V8)
└── lab1_server.js                    # Actividad 1.2 / 1.5 (Servidor HTTP nativo)
```

### Instalación, compilación (`build`) y ejecución de `ls-clone`

1. **Instalar dependencias de desarrollo (`typescript` y `@types/node`):**
   ```bash
   npm install
   ```

2. **Compilar TypeScript a JavaScript ESM (`./dist`):**
   ```bash
   npm run build
   ```

3. **Ejecutar el CLI transpilado directamente con Node.js v20 LTS:**
   ```bash
   # Listar el directorio actual
   node dist/cli.js

   # Listar un directorio específico incluyendo archivos ocultos y ordenando por tamaño
   node dist/cli.js . --all --sort=size

   # Probar manejo resiliente de rutas inexistentes (finaliza limpio con código 1)
   node dist/cli.js ./ruta-inexistente
   ```

---

## Actividad 1.5 — Matrices comparativas técnicas y entorno base

### Comandos de Semana 1
```bash
npm run check   # Ejecuta node environment-check.js
npm start       # Ejecuta node lab1_server.js
```

### Tabla A: Navegador Web vs. Node.js

| Dimensión técnica | Navegador Web (Frontend) | Node.js (Backend) |
| :--- | :--- | :--- |
| **Ámbito global** | Expone `window`, `document` (DOM) y `navigator` (BOM); `globalThis` apunta a `window`. Carece de acceso directo al proceso del sistema operativo. | No existen `window` ni `document` (acceder a ellos lanza `ReferenceError`). Expone `global` (`globalThis`) y el objeto `process` con variables de entorno (`process.env`), argumentos CLI y métricas de V8 (Buna, 2024). |
| **Acceso a disco y permisos** | Ejecución aislada en *sandbox* de seguridad: no puede leer ni escribir arbitrariamente en el sistema de archivos local. | Acceso completo al sistema de archivos mediante el módulo nativo `node:fs` (lectura, escritura, *streams* y manipulación de directorios) según permisos del usuario del SO. |
| **APIs de red y seguridad** | Restringido a protocolos de alto nivel (`fetch`, `XMLHttpRequest`, `WebSocket`) sujetos a políticas **CORS** y sin capacidad para abrir puertos de escucha. | Acceso de bajo nivel a sockets TCP/UDP (`node:net`, `node:dgram`) y creación de servidores HTTP/HTTPS (`node:http`, `node:https`) sin restricciones CORS impuestas por el runtime. |
| **Manejo de memoria binaria** | Utiliza tipos estándar como `ArrayBuffer`, `TypedArray` (`Uint8Array`) y `Blob`. | Incorpora la clase global `Buffer` (subclase optimizada de `Uint8Array`), asignada en memoria externa C++ fuera del Heap tradicional de V8. |
| **Modelo de ejecución y propósito** | Orientado al renderizado del DOM y eventos de interfaz dentro de pestañas aisladas. | Orientado a servicios concurrentes mediante el patrón Reactor de **Libuv**, demultiplexación en kernel (`epoll`/`kqueue`/`IOCP`) y Thread Pool. |

### Tabla B: ECMAScript Modules (ESM) vs. CommonJS (CJS)

| Característica técnica | CommonJS (CJS) | ECMAScript Modules (ESM) |
| :--- | :--- | :--- |
| **Mecanismo y fases de carga** | **Carga síncrona y bloqueante:** `require()` resuelve, lee desde disco de forma síncrona y evalúa inmediatamente en tiempo de ejecución. | **Carga asíncrona en 3 fases** (Casciaro & Mammino, 2020): **1. Construcción (Parsing)**, **2. Instanciación (Live Bindings)** y **3. Evaluación**. |
| **Análisis estático y *Tree Shaking*** | Dinámico en tiempo de ejecución; dificulta el análisis estático. | Declaraciones `import`/`export` estáticas que habilitan análisis del grafo y *tree shaking*. |
| **Top-Level `await`** | **No disponible** fuera de funciones `async`. | **Soportado de forma nativa** en el ámbito raíz del módulo. |
| **Modo estricto (`strict mode`)** | **Opcional** (`'use strict';` manual). | **Implícito y obligatorio** en todos los módulos ESM. |
| **Extensiones y directiva `package.json`** | Por defecto sin `"type"` o con `"type": "commonjs"`; extensión **`.cjs`** fuerza CJS. | Habilitado con **`"type": "module"`** en `package.json`; extensión **`.mjs`** fuerza ESM. |
| **Vinculación de exportaciones** | `module.exports` exporta copias/referencias al evaluar; provee `__filename` y `__dirname`. | Exporta ***read-only live bindings*** y provee `import.meta.url` / `import.meta.dirname`. |

---

## Referencias bibliográficas (APA 7)

* Buna, S. (2024). *Efficient Node.js: A beyond the basics guide* (Cap. 1, pp. 15–28). O'Reilly Media.
* Casciaro, M., & Mammino, L. (2020). *Node.js design patterns* (3ª ed., Cap. 2, pp. 21–50; Cap. 5: Promises and Async/Await, pp. 130–158). Packt Publishing.
* Panchal, Y., & Gupta, R. K. (2024). *Building scalable web apps with Node.js* (Cap. 2: Building a Basic TypeScript Application, pp. 35–48).
