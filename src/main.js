import './style.css';
import * as THREE from 'three';
import GUI from 'lil-gui'; // Importamos la interfaz

// ==========================================
// 0. PANEL DE CONFIGURACIÓN GLOBAL
// ==========================================
const DEFAULT_CONFIG = {
  // Configuración de UI
  posicionPanel: 'Inferior Izquierda',

  // Círculo Principal (Cometa)
  radioCometa: 0.3,
  colorCometa: '#ffffff',
  colorEstela: '#ffffff',
  anguloRotacion: 0, //ángulo global para la rotación del cometa
  
  // Físicas
  maxSpeed: 0.005, // Velocidad máxima permitida (baja, para movimiento sutil)
  acceleration: 0.0004, // Qué tan rápido alcanza su velocidad máxima
  friction: 0.95, // Fricción para que frene suavemente (1 = nada, 0 = freno en seco)

  // Partículas (Escombros)
  particulaEscala: 0.08,
  particulaDecaimiento: 0.99,
  particulaFade: 0.005,

  // Triángulo (Bandera/Estela)
  longitudEstela: 2,
  amplitudOnda: 0.5,
  frecuenciaOnda: 0.1
};

// El estado actual que modificará la interfaz
const CONFIG = { ...DEFAULT_CONFIG };

// Motor de reseteo: Restaura los valores y actualiza la UI visualmente
function aplicarReset(claves) {
  claves.forEach(clave => { CONFIG[clave] = DEFAULT_CONFIG[clave]; });
  gui.controllersRecursive().forEach(c => c.updateDisplay());
  actualizarCometa(); // Fuerza la actualización de la geometría
  moverPanel(CONFIG.posicionPanel); // También resetea la posición del panel
}

// Botones como funciones inyectadas en el objeto CONFIG
CONFIG.resetCometa = () => aplicarReset(['radioCometa', 'colorCometa', 'anguloRotacion']);
CONFIG.resetFisicas = () => aplicarReset(['maxSpeed', 'acceleration', 'friction']);
CONFIG.resetParticulas = () => aplicarReset(['particulaEscala', 'particulaDecaimiento', 'particulaFade']);
CONFIG.resetEstela = () => aplicarReset(['colorEstela', 'longitudEstela', 'amplitudOnda', 'frecuenciaOnda']);
CONFIG.resetTodo = () => aplicarReset(Object.keys(DEFAULT_CONFIG));

// Construcción de la interfaz
const gui = new GUI({ title: 'Panel de Control (Depuración)' });

// Función para mover el panel mediante CSS
function moverPanel(posicion) {
  const dom = gui.domElement;
  dom.style.position = 'fixed';
 
  // Limpiar estilos explícitamente usando 'auto' para evitar estiramientos fantasma
  dom.style.top = 'auto'; 
  dom.style.bottom = 'auto'; 
  dom.style.left = 'auto'; 
  dom.style.right = 'auto';

  const margen = '15px'; // Margen para que no pegue exactamente en el borde

  switch (posicion) {
    case 'Superior Derecha':
      dom.style.top = margen; dom.style.right = margen; break;
    case 'Superior Izquierda':
      dom.style.top = margen; dom.style.left = margen; break;
    case 'Inferior Derecha':
      dom.style.bottom = margen; dom.style.right = margen; break;
    case 'Inferior Izquierda':
      dom.style.bottom = margen; dom.style.left = margen; break;
  }
  
  // Ajuste inteligente de altura: se adapta al contenido, pero pone límite máximo
  dom.style.height = 'auto';
  dom.style.maxHeight = 'calc(100vh - 30px)'; // Altura total de la ventana menos los márgenes
  dom.style.overflowY = 'auto'; // Agrega scrollbar vertical SOLAMENTE si es necesario
}

// Lista desplegable para la posición (Arreglo de opciones)
const opcionesPosicion = ['Superior Derecha', 'Superior Izquierda', 'Inferior Derecha', 'Inferior Izquierda'];
gui.add(CONFIG, 'posicionPanel', opcionesPosicion).name('Posición Panel').onChange(moverPanel);

// Inicializamos el panel en la posición por defecto
moverPanel(CONFIG.posicionPanel);

const carpetaCometa = gui.addFolder('Círculo Principal');
carpetaCometa.add(CONFIG, 'radioCometa', 0.05, 1).name('Radio').onChange(actualizarCometa);
carpetaCometa.addColor(CONFIG, 'colorCometa').name('Color').onChange(actualizarCometa);
carpetaCometa.add(CONFIG, 'anguloRotacion', 0, 360).name('Rotación (Grados)').onChange(actualizarCometa);
carpetaCometa.add(CONFIG, 'resetCometa').name('↺ Resetear Círculo');

const carpetaFisicas = gui.addFolder('Físicas Vectoriales');
carpetaFisicas.add(CONFIG, 'maxSpeed', 0.001, 0.02).name('Velocidad Máx');
carpetaFisicas.add(CONFIG, 'acceleration', 0.0001, 0.002).name('Aceleración');
carpetaFisicas.add(CONFIG, 'friction', 0.8, 0.99).name('Fricción');
carpetaFisicas.add(CONFIG, 'resetFisicas').name('↺ Resetear Físicas');

const carpetaParticulas = gui.addFolder('Partículas (Escombros)');
carpetaParticulas.add(CONFIG, 'particulaEscala', 0.01, 0.2).name('Tamaño Base');
carpetaParticulas.add(CONFIG, 'particulaDecaimiento', 0.95, 0.999).name('Decaimiento');
carpetaParticulas.add(CONFIG, 'particulaFade', 0.001, 0.05).name('Desvanecimiento');
carpetaParticulas.add(CONFIG, 'resetParticulas').name('↺ Resetear Partículas');

const carpetaEstela = gui.addFolder('Estela (Bandera / Triángulo)');
carpetaEstela.addColor(CONFIG, 'colorEstela').name('Color Estela').onChange(actualizarCometa);
//carpetaEstela.add(CONFIG, 'longitudEstela', 5, 50, 1).name('Longitud');
carpetaEstela.add(CONFIG, 'longitudEstela', 1, 10, 0.1).name('Longitud').onChange(actualizarCometa);
carpetaEstela.add(CONFIG, 'amplitudOnda', 0.1, 2.0).name('Amplitud Onda');
carpetaEstela.add(CONFIG, 'frecuenciaOnda', 0.01, 0.5).name('Frecuencia Onda');
carpetaEstela.add(CONFIG, 'resetEstela').name('↺ Resetear Estela');

gui.add(CONFIG, 'resetTodo').name('⚠️ RESETEAR TODO');

// ==========================================
// 1. CONFIGURACIÓN BASE
// ==========================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ==========================================
// --- CAMBIO: REESCRITURA DE LA SECCIÓN 2 (Alineación perfecta y colores separados) ---
// 2. EL COMETA (CABEZA, SOMBRA Y COLA)
// ==========================================

const grupoCometa = new THREE.Group();
scene.add(grupoCometa);

let cometaGeometria, cometaMaterial, cometa;
let sombraGeometria, sombraMaterial, sombra;
let trianguloGeometria, trianguloMaterial, triangulo;

function actualizarCometa() {
  if (cometaGeometria) {
    cometaGeometria.dispose(); sombraGeometria.dispose(); trianguloGeometria.dispose();
    cometaMaterial.dispose(); sombraMaterial.dispose(); trianguloMaterial.dispose();
    grupoCometa.clear();
  }

  const colorLuz = new THREE.Color(CONFIG.colorCometa);
  //const colorSombra = colorLuz.clone().multiplyScalar(0.3); // 70% más oscuro para la sombra
  const colorSombra = '#329b40'; //MODIFICAR Esto fue una prueba

  // 1. EL CÍRCULO BASE (AHORA ES EL CÍRCULO COMPLETO Y SÓLIDO)
  cometaGeometria = new THREE.CircleGeometry(CONFIG.radioCometa, 64);
  cometaMaterial = new THREE.MeshBasicMaterial({ color: colorLuz });
  cometa = new THREE.Mesh(cometaGeometria, cometaMaterial);
  cometa.position.z = 0;

  // 2. LA SOMBRA (LUNA MENGUANTE PERFECTA SOBREPUESTA)
  const shapeSombra = new THREE.Shape();
  shapeSombra.absarc(0, 0, CONFIG.radioCometa, 0, Math.PI * 2, false); 
  
  const agujero = new THREE.Path();
  // Al desplazar el agujero a la izquierda (-X), cortamos ese lado y nos queda la luna en la derecha (+X)
  agujero.absarc(-CONFIG.radioCometa * 0.3, 0, CONFIG.radioCometa, 0, Math.PI * 2, true); 
  shapeSombra.holes.push(agujero);
  
  sombraGeometria = new THREE.ShapeGeometry(shapeSombra, 64);
  sombraMaterial = new THREE.MeshBasicMaterial({ color: colorSombra });
  sombra = new THREE.Mesh(sombraGeometria, sombraMaterial);
  sombra.position.z = 0.01; // Z positivo para que la sombra esté SOBRE el círculo base

  // 3. EL TRIÁNGULO (BANDERA / COLA) INDEPENDIENTE
  const shapeTriangulo = new THREE.Shape();
  shapeTriangulo.moveTo(0, CONFIG.radioCometa);             
  shapeTriangulo.lineTo(0, -CONFIG.radioCometa);            
  // Apunta hacia atrás (izquierda) usando directamente la longitud dictada por el panel
  shapeTriangulo.lineTo(-CONFIG.longitudEstela, 0); 
  shapeTriangulo.lineTo(0, CONFIG.radioCometa);             
  
  trianguloGeometria = new THREE.ShapeGeometry(shapeTriangulo);
  // Se utiliza la nueva variable independiente de colorEstela
  trianguloMaterial = new THREE.MeshBasicMaterial({ color: CONFIG.colorEstela }); 
  triangulo = new THREE.Mesh(trianguloGeometria, trianguloMaterial);
  triangulo.position.z = -0.01; // Z negativo para esconder la base del triángulo debajo del círculo

  grupoCometa.add(triangulo);
  grupoCometa.add(cometa);
  grupoCometa.add(sombra);
  
  grupoCometa.rotation.z = THREE.MathUtils.degToRad(CONFIG.anguloRotacion);
}

actualizarCometa();
// -------------------------------------------------------------------------------------

// ==========================================
// 3. SISTEMA DE INTERACCIÓN Y FÍSICAS
// ==========================================
const mouse = new THREE.Vector2();
const mouseWorldPos = new THREE.Vector3(0, 0, 0);
const constrainedTarget = new THREE.Vector3(0, 0, 0); // El objetivo real restringido al 25%
const velocity = new THREE.Vector3(0, 0, 0); // Velocidad actual
const raycaster = new THREE.Raycaster();
const planoZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

function resetearCometaInteraccion() {
  constrainedTarget.set(0, 0, 0); 
}

// Función auxiliar para resetear el estado del cometa
function resetearCometa() {
  constrainedTarget.set(0, 0, 0); // Vuelve al centro
}

// 1. Evento cuando el ratón se mueve DENTRO de la página
window.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  // Calculamos la posición del ratón en el mundo 3D
  raycaster.setFromCamera(mouse, camera);
  raycaster.ray.intersectPlane(planoZ, mouseWorldPos);

  // LA REGLA DEL 25%: Tomamos la posición del ratón y la multiplicamos por 0.25
  // Si el ratón está en el borde (100%), el objetivo se queda en el 25% desde el centro (0,0)
  constrainedTarget.copy(mouseWorldPos).multiplyScalar(0.25);
});

// 2. Evento cuando el ratón SALE de los límites de la página (ej. a otro monitor)
document.addEventListener('mouseleave', () => {
  resetearCometa(); // El objetivo vuelve al centro absoluto
});

// 3. Evento agresivo para saltos rápidos entre monitores
document.addEventListener('mouseout', (event) => {
  // Si el elemento al que se mueve el ratón es nulo (fuera del documento)
  if (!event.relatedTarget && !event.toElement) { 
    resetearCometa();
  }
});

// 4. Evento cuando la página PIERDE EL FOCO (ej. haces clic en otra ventana por encima del fondo)
/* window.addEventListener('blur', () => {
  resetearCometa(); // El objetivo vuelve al centro absoluto
}); */
window.addEventListener('blur', resetearCometa);

// --- SISTEMA DE AUTO-RECUPERACIÓN (PRODUCCIÓN) ---
setInterval(() => {
  const distanciaCometa = grupoCometa.position.length();

  // Si el cometa se detuvo por completo (velocidad ~ 0) 
  // y no está en el centro (distancia > 0.1), forzamos el reinicio al origen.
  if (velocity.length() < 0.0001 && distanciaCometa > 0.1) {
    resetearCometa();
  }
}, 1000);

// ==========================================
// 4. SISTEMA DE PARTÍCULAS
// ==========================================
const particulas = [];
// Creamos una geometría base de radio 1. Así podemos escalar libremente mediante CONFIG.
const particulaGeometria = new THREE.CircleGeometry(1, 16);

function crearParticula(posicionBase) {
  const particulaMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, 
    transparent: true, 
    opacity: 1 
  });
  
  const particula = new THREE.Mesh(particulaGeometria, particulaMaterial);
  particula.position.copy(posicionBase);
  particula.position.z = -0.1; // Para que esté detrás del cometa

  // Asignamos el tamaño inicial desde el panel de control
  particula.scale.set(CONFIG.particulaEscala, CONFIG.particulaEscala, 1);
  
  particula.position.x += (Math.random() - 0.5) * 0.3;
  particula.position.y += (Math.random() - 0.5) * 0.3;

  scene.add(particula);
  particulas.push(particula);
}

// ==========================================
// 5. BUCLE DE ANIMACIÓN
// ==========================================
function animate() {
  requestAnimationFrame(animate);

  // APLICAR FÍSICAS
  // 1. Calcular la dirección y fuerza hacia el objetivo restringido
  const force = new THREE.Vector3().subVectors(constrainedTarget, grupoCometa.position);
  
  // 2. Aplicar la aceleración suave
  force.multiplyScalar(CONFIG.acceleration);
  velocity.add(force);
  
  // 3. Limitar la velocidad para que no vaya demasiado rápido
  velocity.clampLength(0, CONFIG.maxSpeed);
  
  // 4. Aplicar fricción para suavizar los frenados
  velocity.multiplyScalar(CONFIG.friction);
  
  // 5. Mover el cometa
  grupoCometa.position.add(velocity);

  // Generar partículas solo si se está moviendo lo suficiente (midiendo la velocidad real)
  if (velocity.length() > 0.0005) {
    crearParticula(grupoCometa.position);
  }

  // Actualizar partículas existentes (Ajuste de ciclo de vida largo)
  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    
    // Antes era 0.92. Ahora se encoge solo un 1% por fotograma.
    p.scale.multiplyScalar(CONFIG.particulaDecaimiento); 
    
    // Antes era 0.03. Ahora baja un 0.5% por fotograma, dándole una vida de 200 fotogramas.
    p.material.opacity -= CONFIG.particulaFade;   

    // Limpieza de memoria
    if (p.scale.x < 0.01 || p.material.opacity <= 0) {
      scene.remove(p);
      p.material.dispose();
      particulas.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

animate();

// ==========================================
// 6. RESPONSIVIDAD
// ==========================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});