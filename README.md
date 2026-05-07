# 🌠 Fondo de Pantalla Animado: Estrella Fugaz

Proyecto personal para crear un fondo de escritorio animado e interactivo para Windows, optimizado para ejecutarse con bajo consumo de recursos utilizando tecnologías web y renderizado nativo.


## 📋 Descripción del Proyecto
El objetivo es desarrollar una escena interactiva minimalista donde un cometa (representado por un círculo 2D plano) deje una estela dinámica. La lógica de renderizado utiliza WebGL puro mediante Three.js para delegar el cálculo visual a la GPU, garantizando un diseño limpio y un consumo de recursos mínimo. La aplicación se empaqueta como un entorno web estático y se proyecta nativamente en el escritorio de Windows utilizando Lively Wallpaper.
---

## 🛠️ Stack Tecnológico

*   **Motor Gráfico:** JavaScript (ES6+) + [Three.js](https://threejs.org/) (WebGL)
*   **Estructura y Estilos:** HTML5, CSS3
*   **Empaquetador y Servidor Local:** [Vite](https://vitejs.dev/)
*   **Entorno de Desarrollo:** WSL2 (Ubuntu) + Visual Studio Code
*   **Proyector de Escritorio:** Lively Wallpaper (Windows)

---

## ⚙️ Prerrequisitos del Sistema

Para poder trabajar y ejecutar este proyecto, es necesario tener instalados:
1.  **WSL2** con una distribución de Ubuntu en Windows.
2.  **Node.js** (versión LTS instalada a través de NVM).
3.  **Git** para el control de versiones.
4.  **Lively Wallpaper** (desde la Microsoft Store).

---

## 🚀 Instalación y Configuración (Bitácora de Comandos)

Aquí se documentan los pasos exactos que se utilizaron para inicializar este entorno. 

### 1. Creación del Andamiaje
Inicialización del proyecto con Vite usando la plantilla de JavaScript puro (Vanilla):

`npm create vite@latest . -- --template vanilla`

### 2. Instalación de Dependencias Base
Instalación de las dependencias que Vite necesita por defecto:

`npm install`

### 3. Instalación del Motor Gráfico (Three.js)

`npm install three`

### 4. Inicialización del Repositorio

`git init`

---

## 🏃‍♂️ Entorno de Desarrollo Local

Para iniciar el servidor de pruebas y ver los cambios en tiempo real dentro del navegador, ejecuta:

`npm run dev`

Para construir el proyecto para producción (archivos estáticos finales que consumirá Lively Wallpaper), ejecuta:

`npm run build`

---

## 🗃️ Control de Versiones e Integración Continua

Este proyecto sigue una estructura de desarrollo por *Sprints*. Se recomienda encapsular las características funcionales utilizando *commits* descriptivos al finalizar cada fase importante del tablero de tareas para asegurar puntos de restauración estables.

*   **Repositorio Remoto:** El código fuente se mantiene sincronizado con GitHub como rama principal (`main`).
*   **Último hito versionado:** Sincronización inicial en repositorio remoto (Físicas vectoriales y auto-recuperación finalizadas).

---

## 📝 Estado del Desarrollo

### Sprint 1: Configuración Base (Completado)
- [x] Limpiar los archivos de ejemplo de Vite (`main.js`, `style.css`).
- [x] Configurar el `<canvas>` en `index.html` a pantalla completa.
- [x] Instanciar la escena básica, cámara y renderizador de Three.js.
- [x] Optimizar la geometría principal usando renderizado 2D (`CircleGeometry`) para maximizar el rendimiento.

### Sprint 2: Movimiento y Físicas (Completado)
- [x] Definir el tipo de desplazamiento del cometa (confinado a un radio del 25% desde el origen).
- [x] Programar motor de físicas vectoriales (Aceleración, Límite de Velocidad Máxima y Fricción/Amortiguación).
- [x] Vincular la emisión de partículas de escombros a la magnitud del vector de velocidad.
- [x] Refactorización y calibración de constantes de física para lograr comportamiento orgánico.
- [x] Implementación de eventos de estado (`mouseleave` y `blur`) para gestionar pérdida de foco.
- [x] Arquitectura robusta: Adición de sistema de auto-recuperación (Idle Return / Edge Escape Catcher) evaluando la longitud de vectores (`velocity == 0`), eliminando rastros de diagnóstico para optimización en producción.

### Sprint 3: Geometría de Estela Continua y Control (En progreso)
- [x] Arquitectura de Control: Integración avanzada de `lil-gui` aislando variables.
- [x] Correcciones Varias: Ajustes de profundidad Z, manipuladores DOM, y sincronización en tiempo real de callbacks.
- [x] Generación Procedural de Geometría: Creación del núcleo central encapsulado en un `THREE.Group` conteniendo un círculo base sólido (Luz), un `ShapeGeometry` superpuesto como parche de sombra (Luna Menguante perfecta), y un trazado de vértices manual para la base de la estela triangular.
- [x] Derivación Matemática de Color: Automatización del `Drop Shadow` generando clones oscurecidos (`multiplyScalar`). Independización de variables de color (`colorEstela`).
- [x] Corrección de Eventos UI (`Bugfix`): Sincronización completa de todos los inputs del panel de control con la función de reconstrucción geométrica `actualizarCometa()`.
- [ ] Conectar los vértices de la bandera a un "Buffer Histórico" para simular el desplazamiento inercial.
- [ ] Programar el efecto ondulante de la bandera mediante funciones trigonométricas (Seno/Coseno).

---

## 🐛 Resolución de Problemas Frecuentes (Troubleshooting)

**Error: Fallo en la importación de Three.js (Ej. `Failed to resolve module specifier "three"`)**
*   **Causa:** El entorno de desarrollo (Vite) no logra encontrar los archivos de la librería gráfica. Esto suele ocurrir si la carpeta `node_modules` no se generó correctamente o si hubo un salto al mover los directorios del proyecto.
*   **Solución:** Abre la terminal integrada en la raíz del proyecto y fuerza la instalación específica del paquete ejecutando:

`npm install three`