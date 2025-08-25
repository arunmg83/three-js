// NOTE: Remove all import statements. Instead, in your index.html, use:
// <script type="module">
//   import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.155.0/build/three.module.js';
//   import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.155.0/examples/jsm/controls/OrbitControls.js';
//   window.THREE = THREE;
//   window.OrbitControls = OrbitControls;
// </script>
// Then, in this JS file, use global THREE and OrbitControls objects.

// If you want to keep all logic in main.js, you can wrap your code in a function and call it from the script tag after imports.

// Scene, Camera, Renderer
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Add OrbitControls for camera interaction
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false;
controls.minDistance = 5;
controls.maxDistance = 200;
controls.target.set(0, 2.5, 0);

// Add a grid helper for reference
const gridHelper = new THREE.GridHelper(100, 20);
scene.add(gridHelper);

// --- UI Elements ---
// Reset Camera Button
const resetBtn = document.createElement("button");
resetBtn.textContent = "Reset Camera";
resetBtn.style.position = "absolute";
resetBtn.style.top = "70px";
resetBtn.style.right = "10px";
resetBtn.style.zIndex = 10;
document.body.appendChild(resetBtn);

resetBtn.addEventListener("click", () => {
  camera.position.set(20, 20, 20);
  controls.target.set(0, 2.5, 0);
  controls.update();
});

// Alignment Buttons
const alignDiv = document.createElement("div");
alignDiv.style.position = "absolute";
alignDiv.style.top = "100px";
alignDiv.style.right = "10px";
alignDiv.style.zIndex = 10;
alignDiv.style.background = "rgba(0,0,0,0.3)";
alignDiv.style.padding = "6px";
alignDiv.style.borderRadius = "6px";
alignDiv.innerHTML = "<b>Align:</b> ";
const axisButtons = {};
let activeAxis = null;
["X", "Y", "Z"].forEach((axis) => {
  const btn = document.createElement("button");
  btn.textContent = axis;
  btn.style.margin = "2px";
  btn.style.transition = "background 0.2s, color 0.2s";
  btn.onclick = () => {
    if (activeAxis === axis.toLowerCase()) {
      setActiveAxis(null); // toggle off
    } else {
      setActiveAxis(axis.toLowerCase());
    }
    // Do not reset position on single click
  };
  // Double-click to reset position on that axis
  btn.ondblclick = () => {
    if (selectedObject) {
      selectedObject.position[axis.toLowerCase()] = 0;
      renderer.render(scene, camera);
    }
  };
  alignDiv.appendChild(btn);
  axisButtons[axis.toLowerCase()] = btn;
});
function setActiveAxis(axis) {
  activeAxis = axis;
  Object.entries(axisButtons).forEach(([ax, btn]) => {
    if (ax === axis) {
      btn.style.background = "#ff0";
      btn.style.color = "#000";
    } else {
      btn.style.background = "";
      btn.style.color = "";
    }
  });
}
// Keyboard shortcuts for axis selection
window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "x") setActiveAxis("x");
  else if (e.key.toLowerCase() === "y") setActiveAxis("y");
  else if (e.key.toLowerCase() === "z") setActiveAxis("z");
  else if (e.key === "Escape") setActiveAxis(null);
});
document.body.appendChild(alignDiv);
const shapeSelector = document.createElement("select");
shapeSelector.style.position = "absolute";
shapeSelector.style.top = "10px";
shapeSelector.style.right = "10px";
shapeSelector.style.zIndex = 10;
["Cube", "Sphere", "Rectangle", "Triangle"].forEach((shape) => {
  const opt = document.createElement("option");
  opt.value = shape.toLowerCase();
  opt.textContent = shape;
  shapeSelector.appendChild(opt);
});
document.body.appendChild(shapeSelector);

// Holo checkbox
const holoLabel = document.createElement("label");
holoLabel.style.position = "absolute";
holoLabel.style.top = "10px";
holoLabel.style.right = "120px";
holoLabel.style.zIndex = 10;
holoLabel.style.color = "white";
holoLabel.style.background = "rgba(0,0,0,0.3)";
holoLabel.style.padding = "2px 6px";
holoLabel.style.borderRadius = "4px";
holoLabel.innerHTML = '<input type="checkbox" id="holoCheck"> Holo';
document.body.appendChild(holoLabel);
const holoCheck = holoLabel.querySelector("input");

const addBtn = document.createElement("button");
addBtn.textContent = "Add Shape";
addBtn.style.position = "absolute";
addBtn.style.top = "40px";
addBtn.style.right = "10px";
addBtn.style.zIndex = 10;
document.body.appendChild(addBtn);

// Store all draggable shapes
const shapes = [];

function createShape(type) {
  let mesh;
  if (type === "cube") {
    mesh = new THREE.Mesh(
      new THREE.BoxGeometry(5, 5, 5),
      new THREE.MeshBasicMaterial({ color: Math.random() * 0xffffff })
    );
  } else if (type === "sphere") {
    mesh = new THREE.Mesh(
      new THREE.SphereGeometry(3, 32, 32),
      new THREE.MeshBasicMaterial({ color: Math.random() * 0xffffff })
    );
  } else if (type === "rectangle") {
    mesh = new THREE.Mesh(
      new THREE.BoxGeometry(8, 2, 5),
      new THREE.MeshBasicMaterial({ color: Math.random() * 0xffffff })
    );
  } else if (type === "triangle") {
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([0, 0, 0, 5, 0, 0, 2.5, 5, 0]);
    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geometry.setIndex([0, 1, 2]);
    geometry.computeVertexNormals();
    mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color: Math.random() * 0xffffff,
        side: THREE.DoubleSide,
      })
    );
  }
  mesh.position.set(0, 2.5, 0);
  mesh.userData.isDraggable = true;
  mesh.userData.isHolo = false; // Default to not holo
  return mesh;
}

// Add initial cube
const cube = createShape("cube");
scene.add(cube);
shapes.push(cube);

// Add shape on button click
addBtn.addEventListener("click", () => {
  const type = shapeSelector.value;
  const isHolo = holoCheck.checked; // Check if Holo is selected
  const mesh = createShape(type);
  scene.add(mesh);
  shapes.push(mesh);
});

// Camera position
camera.position.set(20, 20, 20);
camera.lookAt(0, 0, 0);

// Drag variables
let isDragging = false;
let dragAxis = null; // 'x', 'y', or 'z'
let prevMouse = { x: 0, y: 0 };
let selectedObject = null;
let highlightMesh = null;

// Helper: get mouse position in normalized device coordinates
function getMouseNDC(event) {
  return new THREE.Vector2(
    (event.clientX / window.innerWidth) * 2 - 1,
    -(event.clientY / window.innerHeight) * 2 + 1
  );
}

// Raycaster for object selection
const raycaster = new THREE.Raycaster();

// Axis helpers for visual feedback
const axes = ["x", "y", "z"];
const axisHelpers = {};
axes.forEach((axis) => {
  const dir = { x: 0, y: 0, z: 0 };
  dir[axis] = 1;
  const arrow = new THREE.ArrowHelper(
    new THREE.Vector3(dir.x, dir.y, dir.z),
    new THREE.Vector3(0, 2.5, 0),
    15, // longer arrows
    axis === "x" ? 0xff0000 : axis === "y" ? 0x00ff00 : 0x0000ff,
    2, // headLength
    1 // headWidth
  );
  scene.add(arrow);
  axisHelpers[axis] = arrow;
});

// Mouse down: select any draggable shape and axis
renderer.domElement.addEventListener("mousedown", (event) => {
  const mouse = getMouseNDC(event);
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(shapes);
  if (intersects.length > 0) {
    // Remove previous highlight
    if (highlightMesh) {
      highlightMesh.material.emissive &&
        highlightMesh.material.emissive.set(0x000000);
      highlightMesh.material.color &&
        highlightMesh.material.color.set(highlightMesh.userData.originalColor);
    }
    selectedObject = intersects[0].object;
    // Highlight selected
    if (selectedObject.material.emissive) {
      selectedObject.userData.originalColor =
        selectedObject.material.color.getHex();
      selectedObject.material.emissive.set(0xffff00);
    } else if (selectedObject.material.color) {
      selectedObject.userData.originalColor =
        selectedObject.material.color.getHex();
      selectedObject.material.color.set(0xffff00);
    }
    highlightMesh = selectedObject;
    isDragging = true;
    prevMouse.x = event.clientX;
    prevMouse.y = event.clientY;
    // Axis selection priority: UI/keyboard > modifier keys
    if (activeAxis) dragAxis = activeAxis;
    else if (event.shiftKey) dragAxis = "y";
    else if (event.altKey) dragAxis = "z";
    else dragAxis = "free"; // Default: free movement in XZ plane
    controls.enabled = false; // Disable OrbitControls while dragging
  } else {
    // Clicked empty space, remove highlight
    if (highlightMesh) {
      highlightMesh.material.emissive &&
        highlightMesh.material.emissive.set(0x000000);
      highlightMesh.material.color &&
        highlightMesh.material.color.set(highlightMesh.userData.originalColor);
      highlightMesh = null;
      selectedObject = null;
    }
  }
});

// Mouse up: stop dragging
renderer.domElement.addEventListener("mouseup", () => {
  isDragging = false;
  dragAxis = null;
  controls.enabled = true; // Re-enable OrbitControls after dragging
});

// Mouse move: drag along selected axis
renderer.domElement.addEventListener("mousemove", (event) => {
  if (!isDragging || !selectedObject || !dragAxis) return;
  const deltaX = event.clientX - prevMouse.x;
  const deltaY = event.clientY - prevMouse.y;
  const movementSpeed = 0.1;
  if (dragAxis === "x") {
    selectedObject.position.x += deltaX * movementSpeed * 0.1;
  } else if (dragAxis === "y") {
    selectedObject.position.y -= deltaY * movementSpeed * 0.1; // Invert Y: upward mouse = up
  } else if (dragAxis === "z") {
    selectedObject.position.z += deltaX * movementSpeed * 0.1;
  } else if (dragAxis === "free") {
    // Free movement in XZ plane
    selectedObject.position.x += deltaX * movementSpeed * 0.1;
    selectedObject.position.z += deltaY * movementSpeed * 0.1;
  }
  prevMouse.x = event.clientX;
  prevMouse.y = event.clientY;
  renderer.render(scene, camera);
  // Keep highlight during drag
  if (highlightMesh && highlightMesh !== selectedObject) {
    highlightMesh.material.emissive &&
      highlightMesh.material.emissive.set(0x000000);
    highlightMesh.material.color &&
      highlightMesh.material.color.set(highlightMesh.userData.originalColor);
    highlightMesh = selectedObject;
    if (selectedObject.material.emissive) {
      selectedObject.userData.originalColor =
        selectedObject.material.color.getHex();
      selectedObject.material.emissive.set(0xffff00);
    } else if (selectedObject.material.color) {
      selectedObject.userData.originalColor =
        selectedObject.material.color.getHex();
      selectedObject.material.color.set(0xffff00);
    }
  }
});

// Instructions overlay
const info = document.createElement("div");
info.style.position = "absolute";
info.style.top = "10px";
info.style.left = "10px";
info.style.color = "white";
info.style.background = "rgba(0,0,0,0.5)";
info.style.padding = "10px";
info.innerHTML = `
<b>Drag the cube:</b><br>
- <b>XZ plane</b>: Drag with mouse only<br>
- <b>Y</b>: Hold <b>Shift</b> and drag<br>
- <b>Z</b>: Hold <b>Alt</b> and drag (horizontal)
`;
document.body.appendChild(info);

// Render loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

// renderer.setAnimationLoop(animate);
// const geometry = new THREE.BoxGeometry(2, 2, 1);
// const material = new THREE.MeshBasicMaterial({
//   color: "rgba(199, 28, 99, 1)",
// });
// const cube = new THREE.Mesh(geometry, material);
// scene.add(cube);

// camera.position.z = 5;

// function animate() {
//   cube.rotation.x += 0.01;
//   cube.rotation.y += 0.01;

//   renderer.render(scene, camera);
// }
