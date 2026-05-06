import './style.css';
import * as THREE from 'three';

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
// 2. EL COMETA (CABEZA)
// ==========================================
const geometry = new THREE.CircleGeometry(0.3, 32);
const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
const cometa = new THREE.Mesh(geometry, material);
scene.add(cometa);

// ==========================================
// 3. SISTEMA DE INTERACCIÓN Y FÍSICAS
// ==========================================
const mouse = new THREE.Vector2();
const mouseWorldPos = new THREE.Vector3(0, 0, 0);
const constrainedTarget = new THREE.Vector3(0, 0, 0); // El objetivo real restringido al 25%

// Físicas del cometa
const velocity = new THREE.Vector3(0, 0, 0); // Velocidad actual
const maxSpeed = 0.005; // Velocidad máxima permitida (baja, para movimiento sutil)
const acceleration = 0.0004; // Qué tan rápido alcanza su velocidad máxima
const friction = 0.95; // Fricción para que frene suavemente (1 = nada, 0 = freno en seco)

const raycaster = new THREE.Raycaster();
const planoZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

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
window.addEventListener('blur', () => {
  resetearCometa(); // El objetivo vuelve al centro absoluto
});

// --- SISTEMA DE AUTO-RECUPERACIÓN (PRODUCCIÓN) ---
setInterval(() => {
  const distanciaCometa = cometa.position.length();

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
const particulaGeometria = new THREE.CircleGeometry(0.08, 16);

function crearParticula(posicionBase) {
  const particulaMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, 
    transparent: true, 
    opacity: 1 
  });
  
  const particula = new THREE.Mesh(particulaGeometria, particulaMaterial);
  particula.position.copy(posicionBase);
  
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
  const force = new THREE.Vector3().subVectors(constrainedTarget, cometa.position);
  
  // 2. Aplicar la aceleración suave
  force.multiplyScalar(acceleration);
  velocity.add(force);
  
  // 3. Limitar la velocidad para que no vaya demasiado rápido
  velocity.clampLength(0, maxSpeed);
  
  // 4. Aplicar fricción para suavizar los frenados
  velocity.multiplyScalar(friction);
  
  // 5. Mover el cometa
  cometa.position.add(velocity);

  // Generar partículas solo si se está moviendo lo suficiente (midiendo la velocidad real)
  if (velocity.length() > 0.0005) {
    crearParticula(cometa.position);
  }

  // Actualizar partículas existentes (Ajuste de ciclo de vida largo)
  for (let i = particulas.length - 1; i >= 0; i--) {
    const p = particulas[i];
    
    // Antes era 0.92. Ahora se encoge solo un 1% por fotograma.
    p.scale.multiplyScalar(0.99); 
    
    // Antes era 0.03. Ahora baja un 0.5% por fotograma, dándole una vida de 200 fotogramas.
    p.material.opacity -= 0.005;   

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