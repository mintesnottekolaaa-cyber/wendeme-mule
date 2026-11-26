const container = document.getElementById('canvas-container');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0d0814, 0.045);

const camera = new THREE.PerspectiveCamera(
55,
window.innerWidth / window.innerHeight,
0.1,
100
);
camera.position.set(0, 2.2, 5.8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minDistance = 2.6;
controls.maxDistance = 10;
controls.target.set(0, 1.45, 0);

// LIGHTS
const ambientLight = new THREE.AmbientLight(0xffd6e7, 0.85);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0xff85a2, 1.6);
spotLight.position.set(3, 7, 4);
spotLight.castShadow = true;
scene.add(spotLight);

const partyLight = new THREE.PointLight(0xff4d88, 1.4, 14);
partyLight.position.set(0, 3.2, 0);
scene.add(partyLight);

// FLOOR AND RING
const floorGeo = new THREE.CircleGeometry(6.5, 64);
const floorMat = new THREE.MeshStandardMaterial({
color: 0x1b1128,
roughness: 0.35,
metalness: 0.4
});

const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const ringGeo = new THREE.RingGeometry(2.6, 2.75, 64);
const ringMat = new THREE.MeshBasicMaterial({
color: 0xff4d88,
side: THREE.DoubleSide
});

const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = -Math.PI / 2;
ring.position.y = 0.01;
scene.add(ring);

// FRIENDSHIP PHOTOS
const photoFiles = [
'20240901_181255.jpg',
'IMG_20230105_083303_741-1.jpg',
'IMG_20230119_125746_353.jpg',
'IMG_20230329_101758_293.jpg',
'IMG_20240112_113651_078.jpg',
'IMG_20240112_114734_169.jpg',
'IMG20230104162508.jpg',
'Screenshot_20221216-110602_1.jpg',
'Screenshot_20240114-175341_1.jpg'
];

const textureLoader = new THREE.TextureLoader();

const photoTextures = photoFiles.map(file =>
textureLoader.load(
encodeURI(file),
undefined,
undefined,
() => console.error('Photo not found:', file)
)
);

// CENTER 3D PHOTO FRAME
const centerGroup = new THREE.Group();

const frameOuter = new THREE.Mesh(
new THREE.BoxGeometry(1.42, 1.85, 0.08),
new THREE.MeshStandardMaterial({
color: 0xffd166,
metalness: 0.75,
roughness: 0.2,
emissive: 0x331122
})
);
centerGroup.add(frameOuter);

const photoMat = new THREE.MeshBasicMaterial({
map: photoTextures[0]
});

const frontPhoto = new THREE.Mesh(
new THREE.PlaneGeometry(1.28, 1.7),
photoMat
);
frontPhoto.position.z = 0.045;
centerGroup.add(frontPhoto);

const backPhoto = new THREE.Mesh(
new THREE.PlaneGeometry(1.28, 1.7),
photoMat
);
backPhoto.position.z = -0.045;
backPhoto.rotation.y = Math.PI;
centerGroup.add(backPhoto);

// HALO
const halo = new THREE.Mesh(
new THREE.TorusGeometry(0.45, 0.035, 16, 48),
new THREE.MeshBasicMaterial({ color: 0xff4d88 })
);
halo.rotation.x = Math.PI / 2;
halo.position.y = 1.15;
centerGroup.add(halo);

// MUSIC EQUALIZER
const eqBars = [];
const barCount = 16;

for (let i = 0; i < barCount; i++) {
const angle = (i / barCount) * Math.PI * 2;

const bar = new THREE.Mesh(
new THREE.BoxGeometry(0.08, 0.3, 0.08),
new THREE.MeshBasicMaterial({
color: i % 2 === 0 ? 0xff4d88 : 0xffd166
})
);

bar.position.set(
Math.cos(angle) * 1.1,
-0.95,
Math.sin(angle) * 1.1
);

centerGroup.add(bar);
eqBars.push(bar);
}

centerGroup.position.set(0, 1.45, 0);
scene.add(centerGroup);

// AUTOMATIC PHOTO CHANGE
let currentPhotoIndex = 0;

setInterval(() => {
currentPhotoIndex = (currentPhotoIndex + 1) % photoTextures.length;
photoMat.map = photoTextures[currentPhotoIndex];
photoMat.needsUpdate = true;
}, 3500);

// 3 INTERACTIVE BOARDS
const clickableBoards = [];

function createBoard(title, subtitle, colorHex, x, z, rotY, panelType) {
const boardGroup = new THREE.Group();

const pole = new THREE.Mesh(
new THREE.CylinderGeometry(0.03, 0.03, 1.4, 12),
new THREE.MeshStandardMaterial({
color: 0x888888,
metalness: 0.8
})
);

pole.position.y = 0.7;
boardGroup.add(pole);

const canvas = document.createElement('canvas');
canvas.width = 512;
canvas.height = 320;

const ctx = canvas.getContext('2d');

ctx.fillStyle = '#1b1128';
ctx.fillRect(0, 0, 512, 320);

ctx.strokeStyle = colorHex;
ctx.lineWidth = 14;
ctx.strokeRect(7, 7, 498, 306);

ctx.fillStyle = colorHex;
ctx.font = 'bold 38px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(title, 256, 125);

ctx.fillStyle = '#ffffff';
ctx.font = '27px sans-serif';
ctx.fillText(subtitle, 256, 195);

ctx.fillStyle = '#ffb3c6';
ctx.font = '22px sans-serif';
ctx.fillText('(ለመክፈት እዚህ ንኪ)', 256, 255);

const texture = new THREE.CanvasTexture(canvas);

const boardMesh = new THREE.Mesh(
new THREE.BoxGeometry(1.45, 0.92, 0.08),
new THREE.MeshStandardMaterial({ map: texture })
);

boardMesh.position.y = 1.5;
boardMesh.userData = { panelType };

boardGroup.add(boardMesh);
clickableBoards.push(boardMesh);

boardGroup.position.set(x, 0, z);
boardGroup.rotation.y = rotY;

scene.add(boardGroup);
}

// UPDATED FRIENDSHIP BOARDS
createBoard(
'🎵 Our Song',
'Samrawi ❤️',
'#4cc9f0',
-2.35, 0.6, 1.1, 'songs'
);

createBoard(
'📸 Our Memories',
'9 ውብ ትዝታዎች',
'#ffd166',
2.35, 0.6, -1.1, 'memories'
);

createBoard(
'💌 True Friendship',
'የእውነተኛ ጓደኝነት',
'#ff4d88',
0, -2.35, 0, 'message'
);

// FLOATING HEARTS
const hearts = [];
const heartGeo = new THREE.SphereGeometry(0.07, 12, 12);
const heartMat = new THREE.MeshBasicMaterial({
color: 0xff2a6d
});

for (let i = 0; i < 40; i++) {
const h = new THREE.Mesh(heartGeo, heartMat);

h.position.set(
(Math.random() - 0.5) * 6,
Math.random() * 4,
(Math.random() - 0.5) * 6
);

h.userData.speed = 0.007 + Math.random() * 0.012;

scene.add(h);
hearts.push(h);
}

// CLICK AND TAP
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
if (e.target.tagName !== 'CANVAS') return;

mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

raycaster.setFromCamera(mouse, camera);

const photoHit = raycaster.intersectObjects([
frontPhoto,
backPhoto
]);

if (photoHit.length > 0) {
currentPhotoIndex =
(currentPhotoIndex + 1) % photoTextures.length;

photoMat.map = photoTextures[currentPhotoIndex];
photoMat.needsUpdate = true;
return;
}

const intersects = raycaster.intersectObjects(clickableBoards);

if (intersects.length > 0) {
openPanelModal(intersects[0].object.userData.panelType);
}
});

// OPEN MODALS
function openPanelModal(type) {
if (type === 'songs') {
document.getElementById('songsModal').classList.add('active');
}

if (type === 'memories') {
document.getElementById('memoriesModal').classList.add('active');
}

if (type === 'message') {
document.getElementById('messageModal').classList.add('active');
}
}

function focusPanel(type) {
openPanelModal(type);
}

function closeModal(id) {
document.getElementById(id).classList.remove('active');
}

function resetCamera() {
camera.position.set(0, 2.2, 5.8);
controls.target.set(0, 1.45, 0);
}

// MUSIC PLAYER
const audioPlayer = document.getElementById('audioPlayer');
let isSinging = false;

if (audioPlayer) {
audioPlayer.addEventListener('play', () => {
isSinging = true;
});

audioPlayer.addEventListener('pause', () => {
isSinging = false;
});

audioPlayer.addEventListener('ended', () => {
isSinging = false;
});
}

function playSong(file, label) {
const source = document.getElementById('audioSource');
const nowPlaying = document.getElementById('nowPlaying');

source.src = file;
nowPlaying.textContent = '🎶 አሁን እየዘመረ ያለው: ' + label;

audioPlayer.load();
audioPlayer.play().catch(error => {
console.error('Music playback error:', error);
});
}

// ANIMATION
const clock = new THREE.Clock();

function animate() {
requestAnimationFrame(animate);

const t = clock.getElapsedTime();

centerGroup.rotation.y += isSinging ? 0.015 : 0.005;

if (isSinging) {
const beat = Math.abs(Math.sin(t * 7.5));
const scalePulse = 1 + beat * 0.08;

centerGroup.scale.set(scalePulse, scalePulse, scalePulse);
centerGroup.position.y = 1.45 + Math.sin(t * 7.5) * 0.1;
centerGroup.rotation.z = Math.sin(t * 3.8) * 0.07;

ring.scale.set(
1 + beat * 0.08,
1 + beat * 0.08,
1
);

halo.rotation.z = t * 3;
partyLight.intensity = 1.2 + beat * 1.5;

eqBars.forEach((bar, idx) => {
const h =
0.25 + Math.abs(Math.sin(t * 9 + idx * 0.6)) * 0.85;

bar.scale.y = h * 2.5;
});

} else {
centerGroup.scale.set(1, 1, 1);
centerGroup.position.y = 1.45 + Math.sin(t * 2) * 0.04;
centerGroup.rotation.z = 0;

ring.scale.set(1, 1, 1);
partyLight.intensity = 1.2;

eqBars.forEach(bar => {
bar.scale.y = 0.5;
});
}

hearts.forEach(h => {
h.position.y += isSinging
? h.userData.speed * 2.2
: h.userData.speed;

if (h.position.y > 4.2) {
h.position.y = 0.1;
}
});

controls.update();
renderer.render(scene, camera);
}

animate();

// RESPONSIVE SCREEN
window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();

renderer.setSize(
window.innerWidth,
window.innerHeight
);
});