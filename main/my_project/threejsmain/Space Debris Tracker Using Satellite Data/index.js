import * as THREE from "three";
import { OrbitControls } from 'jsm/controls/OrbitControls.js';
import { getFresnelMat } from './src/getFresnelMat.js';
import getStarfield from './src/getStarfield.js';

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.set(0, 0, 10);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const earthGroup = new THREE.Group();
earthGroup.rotation.z = -23.4 * Math.PI / 180; // Earth's axial tilt
scene.add(earthGroup);

const loader = new THREE.TextureLoader();
const geometry = new THREE.IcosahedronGeometry(1, 12);

//better lighting effects
const earthMaterial = new THREE.MeshPhongMaterial({
    map: loader.load('./textures/00_earthmap1k.jpg'),
    specularMap: loader.load('./textures/02_earthspec1k.jpg'),
    bumpMap: loader.load('./textures/01_earthbump1k.jpg'),
    bumpScale: 0.04,
});

const starfield = getStarfield({ numStars: 500 }); // You can adjust the number of stars if needed
scene.add(starfield);

const earthMesh = new THREE.Mesh(geometry, earthMaterial);
earthGroup.add(earthMesh);

//lights layer
const lightsMat = new THREE.MeshBasicMaterial({
    map: loader.load('./textures/03_earthlights1k.jpg'),
    blending: THREE.AdditiveBlending,
});
const lightsMesh = new THREE.Mesh(geometry, lightsMat);
earthGroup.add(lightsMesh);

//cloud layer with transparency
const cloudsMat = new THREE.MeshStandardMaterial({
    map: loader.load('./textures/04_earthcloudmap.jpg'),
    transparent: true,
    opacity: 0.8,
    alphaMap: loader.load('./textures/05_earthcloudmaptrans.jpg'),
});
const cloudsMesh = new THREE.Mesh(geometry, cloudsMat);
cloudsMesh.scale.setScalar(1.003); // Slightly larger geometry for clouds
earthGroup.add(cloudsMesh);

const fresnelMat = getFresnelMat();
const glowMesh = new THREE.Mesh(geometry, fresnelMat);
glowMesh.scale.setScalar(1.01);
earthGroup.add(glowMesh);

//light Source
const sunLight = new THREE.DirectionalLight(0xffffff, 2.0);
sunLight.position.set(-2, 0.5, 1.5);
scene.add(sunLight);

const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);

//satellite data from JSON
fetch('csv_reader/satelites.json')
    .then(response => response.json())
    .then(satellitesData => {
        satellitesData.forEach(sat => {
            const lat = sat.Location?.lat;
            const lon = sat.Location?.lon;
            const alt = sat.Location?.alt;
            if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(alt)) {
                return;
            }
            addSatellitePoint(sat.id, sat.name, lat, lon, alt, sat.size);
        });
    })
    .catch(error => console.error('Error loading satellites data:', error));

// Create a div to display satellite details
const detailDiv = document.createElement('div');
detailDiv.style.position = 'absolute';
detailDiv.style.top = '10px';
detailDiv.style.left = '10px';
detailDiv.style.color = 'white';
detailDiv.style.backgroundColor = 'transparent';
detailDiv.style.padding = '15px';
detailDiv.style.borderRadius = '5px';
detailDiv.style.pointerEvents = 'none';
detailDiv.style.fontFamily = "'Comic Sans MS', cursive, sans-serif";
document.body.appendChild(detailDiv);

//add satellite points with size and color based on size
function addSatellitePoint(id, name, lat, lon, alt, size) {
    const position = convertToXYZ(lat, lon, alt);

    let color;
    let scale;
    if (size === 'LARGE') {
        color = 0xff0000; //red
        scale = 0.04;
    } else if (size === 'MEDIUM') {
        color = 0xffff00; //yellow
        scale = 0.02;
    } else {
        color = 0x00ff00; //green
        scale = 0.01;
    }

    //sphere for the satellite point
    const pointGeometry = new THREE.SphereGeometry(scale, 32, 32);
    const pointMaterial = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 1,
    });
    const pointMesh = new THREE.Mesh(pointGeometry, pointMaterial);

    pointMesh.position.set(position.x, position.y, position.z);
    pointMesh.userData = { id, name, lat, lon, alt, size };
    scene.add(pointMesh);
}

//lat, lon, and alt to Cartesian coordinates
function convertToXYZ(lat, lon, alt) {
    const earthRadius = 1; 
    const altitude = alt / 6371; 

    const latitude = THREE.MathUtils.degToRad(lat);
    const longitude = THREE.MathUtils.degToRad(lon);

    //calculate 3D coordinates
    const x = (earthRadius + altitude) * Math.cos(latitude) * Math.cos(longitude);
    const y = (earthRadius + altitude) * Math.cos(latitude) * Math.sin(longitude);
    const z = (earthRadius + altitude) * Math.sin(latitude);

    return { x, y, z };
}

//for mouse interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

//for satellite details on hover
function showSatelliteDetails(data) {
    detailDiv.innerHTML = `
        <h1> ${"space debris visualization"}</h1>
        <h2 class="debris-name">${data.name}</h2>
        <p class="attributes">ID: ${data.id}</p>
        <p class="attributes">Latitude: ${data.lat}</p>
        <p class="attributes">Longitude: ${data.lon}</p>
        <p class="attributes">Altitude: ${data.alt} km</p>
        <p class="attributes">Size: ${data.size}</p>
    `;
}

let currentSatellite = null;
//event listener for mouse movement
window.addEventListener('mousemove', onMouseMove, false);

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Update raycaster
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
        const firstIntersected = intersects[0];
        if (firstIntersected.object.userData) {
            // If the hovered satellite is different from the current one, update details
            if (currentSatellite !== firstIntersected.object) {
                currentSatellite = firstIntersected.object; // Update current satellite
                showSatelliteDetails(currentSatellite.userData);
            }
        }
    } else {
        // Do nothing when hovering over empty space
        // This will keep the details of the last hovered satellite displayed
    }
}

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

animate();

function handleWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.25;
controls.screenSpacePanning = false;
controls.maxPolarAngle = Math.PI / 2;