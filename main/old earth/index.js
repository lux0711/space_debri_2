import * as THREE from "three";
import { OrbitControls } from 'jsm/controls/OrbitControls.js';

import getStarfield from "./src/getStarfield.js";
import { getFresnelMat } from "./src/getFresnelMat.js";

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const earthGroup = new THREE.Group();
earthGroup.rotation.z = -23.4 * Math.PI / 180; // Set initial tilt, but will not rotate
scene.add(earthGroup);
new OrbitControls(camera, renderer.domElement);
const detail = 12;
const loader = new THREE.TextureLoader();
const geometry = new THREE.IcosahedronGeometry(1, detail);
const material = new THREE.MeshPhongMaterial({
  map: loader.load("./textures/00_earthmap1k.jpg"),
  specularMap: loader.load("./textures/02_earthspec1k.jpg"),
  bumpMap: loader.load("./textures/01_earthbump1k.jpg"),
  bumpScale: 0.04,
});
const earthMesh = new THREE.Mesh(geometry, material);
earthGroup.add(earthMesh);

const lightsMat = new THREE.MeshBasicMaterial({
  map: loader.load("./textures/03_earthlights1k.jpg"),
  blending: THREE.AdditiveBlending,
});
const lightsMesh = new THREE.Mesh(geometry, lightsMat);
earthGroup.add(lightsMesh);

const cloudsMat = new THREE.MeshStandardMaterial({
  map: loader.load("./textures/04_earthcloudmap.jpg"),
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending,
  alphaMap: loader.load('./textures/05_earthcloudmaptrans.jpg'),
});
const cloudsMesh = new THREE.Mesh(geometry, cloudsMat);
cloudsMesh.scale.setScalar(1.003);
earthGroup.add(cloudsMesh);

const fresnelMat = getFresnelMat();
const glowMesh = new THREE.Mesh(geometry, fresnelMat);
glowMesh.scale.setScalar(1.01);
earthGroup.add(glowMesh);

const stars = getStarfield({ numStars: 2000 });
scene.add(stars);

const sunLight = new THREE.DirectionalLight(0xffffff, 2.0);
sunLight.position.set(-2, 0.5, 1.5);
scene.add(sunLight);

// Create a tooltip element
const tooltip = document.createElement('div');
tooltip.style.position = 'absolute';
tooltip.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
tooltip.style.border = '1px solid #000';
tooltip.style.padding = '5px';
tooltip.style.pointerEvents = 'none'; // Prevent mouse events on tooltip
tooltip.style.display = 'none'; // Initially hidden
document.body.appendChild(tooltip);

// List of countries to randomly assign
const countries = [
  'USA', 'Russia', 'China', 'India', 'Japan',
  'Germany', 'France', 'Brazil', 'UK', 'Israel',
  'Ukraine', 'Italy', 'South Korea', 'Iran', 'Canada'
];

// Function to generate a random launch date between 1960 and 2024
function getRandomLaunchDate() {
  const startYear = 1960;
  const endYear = 2024;
  const randomYear = Math.floor(Math.random() * (endYear - startYear + 1)) + startYear;
  const randomMonth = Math.floor(Math.random() * 12);
  const randomDay = Math.floor(Math.random() * 28) + 1; // To avoid month-end issues
  return `${randomMonth + 1}/${randomDay}/${randomYear}`; // Format as MM/DD/YYYY
}

// Function to create debris around the Earth
function createDebrisAroundEarth(numDebris) {
  const debrisGeometry = new THREE.SphereGeometry(0.02, 8, 8); // Small spheres
  const debrisMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // Red color
  for (let i = 0; i < numDebris; i++) {
    const debrisMesh = new THREE.Mesh(debrisGeometry, debrisMaterial);
    
    // Randomly position debris on the surface of the Earth
    const latitude = Math.random() * 180 - 90; // From -90 to 90 degrees
    const longitude = Math.random() * 360 - 180; // From -180 to 180 degrees

    // Convert spherical coordinates to Cartesian coordinates
    const radius = 1.05; // Slightly larger than the Earth's radius
    const phi = (latitude * Math.PI) / 180;
    const theta = (longitude * Math.PI) / 180;

    debrisMesh.position.x = radius * Math.cos(phi) * Math.cos(theta);
    debrisMesh.position.y = radius * Math.sin(phi);
    debrisMesh.position.z = radius * Math.cos(phi) * Math.sin(theta);

    // Randomly assign a country name and launch date to the debris
    const country = countries[Math.floor(Math.random() * countries.length)];
    const launchDate = getRandomLaunchDate();
    debrisMesh.name = `Origin: ${country}\nLaunch Date: ${launchDate}`; // Random country and date

    earthGroup.add(debrisMesh); // Add to earthGroup
  }
}

// Function to create space debris closer to the Earth
function createSpaceDebris(numDebris) {
  const debrisGeometry = new THREE.SphereGeometry(0.05, 8, 8); // Larger spheres for space debris
  const debrisMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 }); // Red color
  for (let i = 0; i < numDebris; i++) {
    const debrisMesh = new THREE.Mesh(debrisGeometry, debrisMaterial);
    
    // Randomly position debris in a smaller volume around the Earth
    const radius = Math.random() * 1 + 1.05; // Distance from 1.05 to 2.05 (closer to Earth)
    const theta = Math.random() * Math.PI * 2; // Random angle
    const phi = Math.acos(Math.random() * 2 - 1); // Random angle for spherical coordinates

    debrisMesh.position.x = radius * Math.sin(phi) * Math.cos(theta);
    debrisMesh.position.y = radius * Math.sin(phi) * Math.sin(theta);
    debrisMesh.position.z = radius * Math.cos(phi);

    // Randomly assign a country name and launch date to the debris
    const country = countries[Math.floor(Math.random() * countries.length)];
    const launchDate = getRandomLaunchDate();
    debrisMesh.name = `Origin: ${country}\nLaunch Date: ${launchDate}`; // Random country and date

    scene.add(debrisMesh); // Add to the scene
  }
}

// Create 50 debris around the Earth
createDebrisAroundEarth(50);

// Create 100 space debris closer to Earth
createSpaceDebris(100);

// Raycaster for detecting mouse hover
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function animate() {
  requestAnimationFrame(animate);

  // Update the raycaster
  raycaster.setFromCamera(mouse, camera);

  // Check for intersections
  const intersects = raycaster.intersectObjects(scene.children, true); // Check all children

  if (intersects.length > 0) {
    const intersectedObject = intersects[0].object;

    // Show tooltip
    tooltip.innerHTML = intersectedObject.name; // Set the tooltip text
    tooltip.style.display = 'block'; // Make it visible

    // Position the tooltip near the mouse cursor
    tooltip.style.left = `${mouse.x + 10}px`; // 10 pixels offset
    tooltip.style.top = `${mouse.y + 10}px`; // 10 pixels offset
  } else {
    tooltip.style.display = 'none'; // Hide tooltip if no intersection
  }

  renderer.render(scene, camera);
}

window.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

animate();

function handleWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);
