# backend-uas-2026

**Actividad 1.5 — Tarea de síntesis: Matriz de entornos y repositorio base en GitHub**

* **Institución:** Universidad Autónoma de Sinaloa · Facultad de Ingeniería Mochis
* **Asignatura:** Desarrollo Backend de Aplicaciones
* **Estudiante:** Diego Barreras Peña (`23122846`) — Grupo `4-02`
* **Profesor Titular:** Dr. Herman Geovany Ayala Zúñiga

---

## Descripción del proyecto

Este repositorio consolida los fundamentos de ingeniería backend de la Semana 1 utilizando **Node.js v20 LTS** y **ECMAScript Modules (ESM)** sin dependencias externas. Integra:

1. Dos matrices técnicas comparativas (**Navegador Web vs. Node.js** y **ECMAScript Modules vs. CommonJS**).
2. Un script de introspección del entorno ([`environment-check.js`](./environment-check.js)) que demuestra la ausencia de APIs del DOM mediante manejo controlado de `ReferenceError` e inspecciona métricas del proceso y del Heap de V8.
3. El servidor HTTP nativo ([`lab1_server.js`](./lab1_server.js)) implementado con módulos del núcleo (`node:http` y `node:os`).

---

## Estructura del repositorio

```text
backend-uas-2026/
├── .gitignore              # Ignora node_modules/, .env y archivos temporales
├── package.json            # Manifiesto con "type": "module" y scripts npm
├── README.md               # Documentación técnica y matrices comparativas
├── environment-check.js    # Script de introspección del entorno y memoria V8
└── lab1_server.js          # Servidor HTTP nativo (Actividad 1.2) migrado a ESM
```

---

## Prerrequisitos e instalación

* **Node.js v20 LTS** (recomendado gestionar versiones con `fnm`: `fnm install 20 && fnm use 20`).
* **Git** configurado en el entorno local.

Clona el repositorio (no se requiere `npm install` ya que el proyecto utiliza exclusivamente APIs nativas de Node.js con prefijo seguro `node:`):

```bash
git clone https://github.com/DiegoBarreras/backend-uas-2026.git
cd backend-uas-2026
node --version
```

---

## Comandos de ejecución

### 1. Script de introspección de entorno (`environment-check.js`)
Verifica la ausencia controlada de `window` y `document`, imprime versiones de Node.js/V8 y reporta el consumo de memoria del Heap:

```bash
npm run check
# o directamente:
node environment-check.js
```

### 2. Servidor HTTP nativo (`lab1_server.js`)
Inicia el servidor nativo (por defecto en el puerto `3000`, configurable mediante la variable de entorno `PORT`):

```bash
npm start
# o con puerto personalizado en PowerShell:
$env:PORT=3001; node lab1_server.js
```

**Endpoints disponibles:**
* `GET /api/info` → `200 OK` con métricas del sistema anfitrión en JSON.
* `GET /api/health` → `200 OK` con estado de salud y marca temporal del servidor.
* Cualquier otra ruta (ej. `GET /api/no-existe`) → `404 Not Found` con respuesta JSON de error estructurado.

---

## Parte 1: Matrices comparativas técnicas

### Tabla A: Navegador Web vs. Node.js

| Dimensión técnica | Navegador Web (Frontend) | Node.js (Backend) |
| :--- | :--- | :--- |
| **Ámbito global** | Expone `window`, `document` (DOM) y `navigator` (BOM); `globalThis` apunta a `window`. Carece de acceso directo al proceso del sistema operativo. | No existen `window` ni `document` (acceder a ellos lanza `ReferenceError`). Expone `global` (`globalThis`) y el objeto `process` con variables de entorno (`process.env`), argumentos CLI y métricas de V8 (Buna, 2024). |
| **Acceso a disco y permisos** | Ejecución aislada en *sandbox* de seguridad: no puede leer ni escribir arbitrariamente en el sistema de archivos local (salvo APIs muy restringidas bajo consentimiento explícito del usuario). | Acceso completo al sistema de archivos mediante el módulo nativo `node:fs` (lectura, escritura, *streams* y manipulación de directorios) limitado únicamente por los permisos del usuario del sistema operativo. |
| **APIs de red y seguridad** | Restringido a protocolos de alto nivel (`fetch`, `XMLHttpRequest`, `WebSocket`) sujetos a políticas de mismo origen (**CORS**) y sin capacidad para abrir puertos de escucha. | Acceso de bajo nivel a sockets TCP/UDP (`node:net`, `node:dgram`) y creación de servidores HTTP/HTTPS (`node:http`, `node:https`) sin restricciones CORS impuestas por el runtime. |
| **Manejo de memoria binaria** | Utiliza tipos estándar de Web/ECMAScript como `ArrayBuffer`, `TypedArray` (`Uint8Array`) y `Blob` para representar archivos y datos binarios en memoria. | Además de `ArrayBuffer` y `TypedArray`, incorpora la clase global `Buffer` (subclase optimizada de `Uint8Array`), diseñada para manipular flujos binarios de red, discos y criptografía de forma eficiente fuera del Heap tradicional de V8. |
| **Modelo de ejecución y propósito** | Orientado a la interacción de interfaz de usuario, renderizado del DOM y eventos del cliente dentro de pestañas aisladas. | Orientado a servicios de red concurrentes mediante el patrón Reactor de **Libuv**, demultiplexación de eventos en kernel (`epoll`/`kqueue`/`IOCP`) y Thread Pool para I/O bloqueante. |

---

### Tabla B: ECMAScript Modules (ESM) vs. CommonJS (CJS)

Basada en el análisis de sistemas de módulos de Casciaro & Mammino (2020, Cap. 2):

| Característica técnica | CommonJS (CJS) | ECMAScript Modules (ESM) |
| :--- | :--- | :--- |
| **Mecanismo y fases de carga** | **Carga síncrona y bloqueante:** al invocar `require()`, Node.js resuelve la ruta, lee el archivo desde disco de forma síncrona, lo envuelve en una función *wrapper* y evalúa el código inmediatamente en tiempo de ejecución. | **Carga asíncrona en 3 fases** (Casciaro & Mammino, 2020):<br>1. **Construcción (Parsing):** localiza, descarga/lee y analiza los archivos fuente construyendo el grafo de dependencias sin ejecutar código.<br>2. **Instanciación:** reserva memoria para cada entidad exportada y enlaza referencias (*live bindings*) entre `export` e `import`.<br>3. **Evaluación:** ejecuta finalmente el código de los módulos en orden post-orden respetando el grafo de dependencias. |
| **Análisis estático y *Tree Shaking*** | Dinámico en tiempo de ejecución (`require()` puede ir dentro de condicionales o usar rutas calculadas); dificulta el análisis estático. | Las declaraciones `import` / `export` son estáticas en el nivel superior, permitiendo análisis previo del grafo de dependencias y eliminación de código muerto (*tree shaking*). |
| **Top-Level `await`** | **No disponible:** `await` solo puede utilizarse dentro de funciones declaradas como `async`. | **Soportado de forma nativa:** permite usar `await` directamente en el ámbito raíz del módulo gracias a la evaluación asíncrona del grafo. |
| **Modo estricto (`strict mode`)** | **Opcional:** requiere declarar manualmente `'use strict';` al inicio del archivo para habilitarlo. | **Implícito y obligatorio:** todos los módulos ESM se ejecutan automáticamente en modo estricto (`this` en nivel superior es `undefined`). |
| **Extensiones y directiva `package.json`** | Activo por defecto en archivos `.js` cuando `package.json` omite `"type"` o declara `"type": "commonjs"`. La extensión **`.cjs`** fuerza siempre interpretación CommonJS sin importar `package.json`. | Se habilita para archivos `.js` definiendo **`"type": "module"`** en `package.json`. La extensión **`.mjs`** fuerza siempre interpretación ESM independientemente de `package.json`. |
| **Vinculación de exportaciones y metadatos** | `module.exports` exporta referencias/copias en el momento de la ejecución; provee `__filename` y `__dirname` implícitos. | Exporta ***read-only live bindings*** (los cambios en el módulo origen se reflejan en el importador). En lugar de `__filename`/`__dirname`, provee `import.meta.url` (y `import.meta.dirname` en Node 20.11+). |

---

## Referencias bibliográficas (APA 7)

* Buna, S. (2024). *Efficient Node.js: A beyond the basics guide* (Cap. 1: Node CLI and REPL, pp. 15–28). O'Reilly Media.
* Casciaro, M., & Mammino, L. (2020). *Node.js design patterns: Design and implement production-grade Node.js applications using proven patterns and techniques* (3ª ed., Cap. 2: The Module System, pp. 21–50). Packt Publishing.
* Node.js Foundation. (2024). *Modules: ECMAScript modules & CommonJS modules*. Node.js v20 LTS Documentation. https://nodejs.org/docs/latest-v20.x/api/esm.html
