import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { VRButton } from 'https://unpkg.com/three@0.160.0/examples/jsm/webxr/VRButton.js';

let scene, camera, renderer;
let leftMesh, rightMesh;
let inVR = false;

init();

function init() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 1;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.xr.enabled = true;
  document.body.appendChild(renderer.domElement);
  document.body.appendChild(VRButton.createButton(renderer));

  const loader = new THREE.TextureLoader();
  const leftTex = loader.load('./img/by_side11i.jpeg');
  const rightTex = loader.load('./img/by_side11d.jpeg');

  const geometry = new THREE.PlaneGeometry(3.5, 2);
  const matLeft = new THREE.MeshBasicMaterial({ map: leftTex });
  const matRight = new THREE.MeshBasicMaterial({ map: rightTex });

  leftMesh = new THREE.Mesh(geometry, matLeft);
  rightMesh = new THREE.Mesh(geometry, matRight);

  // Posiciones iniciales para vista normal (lado a lado)
  leftMesh.position.set(-2, 0, -3);
  rightMesh.position.set(2, 0, -3);

  scene.add(leftMesh);
  scene.add(rightMesh);

  // Escucha el estado de WebXR
  renderer.xr.addEventListener('sessionstart', () => {
    inVR = true;
    setVRMode();
  });

  renderer.xr.addEventListener('sessionend', () => {
    inVR = false;
    setNormalMode();
  });

  renderer.setAnimationLoop(() => renderer.render(scene, camera));
  window.addEventListener('resize', onResize);

  // Etiquetas de texto para saber cuál es cuál
  createLabels();
}

function createLabels() {
  const leftLabel = document.createElement('div');
  leftLabel.textContent = '👁️ Izquierdo (left.jpg)';
  leftLabel.style.position = 'absolute';
  leftLabel.style.top = '50%';
  leftLabel.style.left = '10%';
  leftLabel.style.transform = 'translateY(-130px)';
  leftLabel.style.color = '#00ff88';
  leftLabel.style.fontWeight = 'bold';
  leftLabel.style.zIndex = 10;
  leftLabel.id = 'labelLeft';

  const rightLabel = document.createElement('div');
  rightLabel.textContent = '👁️ Derecho (right.jpg)';
  rightLabel.style.position = 'absolute';
  rightLabel.style.top = '50%';
  rightLabel.style.right = '10%';
  rightLabel.style.transform = 'translateY(-130px)';
  rightLabel.style.color = '#00ff88';
  rightLabel.style.fontWeight = 'bold';
  rightLabel.style.zIndex = 10;
  rightLabel.id = 'labelRight';

  document.body.appendChild(leftLabel);
  document.body.appendChild(rightLabel);
}

function setVRMode() {
  // En modo VR: ambos planos se centran, cada ojo ve el suyo
  leftMesh.position.set(0, 0, -2);
  rightMesh.position.set(0, 0, -2);

  // Cada plano asignado a su ojo
  leftMesh.layers.set(1);  // Ojo izquierdo
  rightMesh.layers.set(2); // Ojo derecho
  camera.layers.enable(1);
  camera.layers.enable(2);

  // Ocultar etiquetas de texto
  document.getElementById('labelLeft').style.display = 'none';
  document.getElementById('labelRight').style.display = 'none';
}

function setNormalMode() {
  // Modo normal: mostrar lado a lado
  leftMesh.layers.set(0);
  rightMesh.layers.set(0);
  leftMesh.position.set(-2, 0, -3);
  rightMesh.position.set(2, 0, -3);

  // Mostrar etiquetas
  document.getElementById('labelLeft').style.display = 'block';
  document.getElementById('labelRight').style.display = 'block';
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
