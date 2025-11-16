import * as THREE from 'three';

// Constants
const EARTH_RADIUS = 6371; // km
const GLOBE_RADIUS = 2;
const DEG_TO_RAD = Math.PI / 180;

// Application state
const state = {
    currentTool: 'polygon',
    shapes: [],
    currentShape: null,
    isDrawing: false,
    autoRotate: false,
    showGrid: true
};

// Three.js components
let scene, camera, renderer, globe, gridHelper;
let raycaster, mouse, controls;

// Drawing state
let tempPoints = [];
let circleCenter = null;
let isDragging = false;

// Initialize the application
function init() {
    setupScene();
    setupGlobe();
    setupLights();
    setupControls();
    setupEventListeners();
    animate();
}

// Setup Three.js scene
function setupScene() {
    const canvas = document.getElementById('globe-canvas');
    const container = document.getElementById('canvas-container');

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000510);

    camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.z = 6;

    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Add stars
    addStars();
}

// Add starfield background
function addStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.02
    });

    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

// Setup the globe
function setupGlobe() {
    const geometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);

    // Create Earth texture using canvas
    const textureCanvas = document.createElement('canvas');
    textureCanvas.width = 2048;
    textureCanvas.height = 1024;
    const ctx = textureCanvas.getContext('2d');

    // Ocean
    const oceanGradient = ctx.createLinearGradient(0, 0, 0, textureCanvas.height);
    oceanGradient.addColorStop(0, '#1a4d6d');
    oceanGradient.addColorStop(0.5, '#2c5f7f');
    oceanGradient.addColorStop(1, '#1a4d6d');
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, 0, textureCanvas.width, textureCanvas.height);

    // Simple land masses (approximate)
    ctx.fillStyle = '#2d5016';
    drawSimplifiedContinents(ctx, textureCanvas.width, textureCanvas.height);

    const texture = new THREE.CanvasTexture(textureCanvas);

    const material = new THREE.MeshPhongMaterial({
        map: texture,
        bumpScale: 0.05,
        specular: new THREE.Color(0x333333),
        shininess: 5
    });

    globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    // Add grid
    gridHelper = new THREE.GridHelper(GLOBE_RADIUS * 4, 20, 0x444444, 0x222222);
    gridHelper.rotation.x = Math.PI / 2;
    scene.add(gridHelper);
}

// Draw simplified continents on texture
function drawSimplifiedContinents(ctx, w, h) {
    // This is a very simplified representation
    // North America
    ctx.beginPath();
    ctx.ellipse(w * 0.2, h * 0.35, w * 0.12, h * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // South America
    ctx.beginPath();
    ctx.ellipse(w * 0.25, h * 0.65, w * 0.06, h * 0.12, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Africa
    ctx.beginPath();
    ctx.ellipse(w * 0.52, h * 0.55, w * 0.08, h * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Europe
    ctx.beginPath();
    ctx.ellipse(w * 0.52, h * 0.32, w * 0.06, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Asia
    ctx.beginPath();
    ctx.ellipse(w * 0.7, h * 0.35, w * 0.15, h * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Australia
    ctx.beginPath();
    ctx.ellipse(w * 0.8, h * 0.7, w * 0.05, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
}

// Setup lighting
function setupLights() {
    const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight2.position.set(-5, -3, -5);
    scene.add(directionalLight2);
}

// Manual rotation controls
function setupControls() {
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    const canvas = document.getElementById('globe-canvas');

    canvas.addEventListener('mousedown', (e) => {
        if (state.isDrawing) return;
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener('mousemove', (e) => {
        if (isDragging && !state.isDrawing) {
            const deltaX = e.clientX - previousMousePosition.x;
            const deltaY = e.clientY - previousMousePosition.y;

            globe.rotation.y += deltaX * 0.005;
            globe.rotation.x += deltaY * 0.005;

            // Clamp X rotation
            globe.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, globe.rotation.x));

            previousMousePosition = { x: e.clientX, y: e.clientY };
        }
    });

    canvas.addEventListener('mouseup', () => {
        isDragging = false;
    });

    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        camera.position.z += e.deltaY * 0.01;
        camera.position.z = Math.max(3, Math.min(15, camera.position.z));
    });

    // Handle window resize
    window.addEventListener('resize', () => {
        const container = document.getElementById('canvas-container');
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// Setup UI event listeners
function setupEventListeners() {
    // Tool buttons
    document.getElementById('btn-polygon').addEventListener('click', () => selectTool('polygon'));
    document.getElementById('btn-circle').addEventListener('click', () => selectTool('circle'));
    document.getElementById('btn-square').addEventListener('click', () => selectTool('square'));

    // Action buttons
    document.getElementById('btn-clear').addEventListener('click', clearAllShapes);
    document.getElementById('btn-delete-last').addEventListener('click', deleteLastShape);

    // Checkboxes
    document.getElementById('chk-show-grid').addEventListener('change', (e) => {
        state.showGrid = e.target.checked;
        gridHelper.visible = state.showGrid;
    });

    document.getElementById('chk-auto-rotate').addEventListener('change', (e) => {
        state.autoRotate = e.target.checked;
    });

    // Canvas click events for drawing
    const canvas = document.getElementById('globe-canvas');
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('dblclick', handleCanvasDoubleClick);
    canvas.addEventListener('mousedown', handleCanvasMouseDown);
    canvas.addEventListener('mousemove', handleCanvasMouseMove);
    canvas.addEventListener('mouseup', handleCanvasMouseUp);
}

// Select drawing tool
function selectTool(tool) {
    state.currentTool = tool;
    state.isDrawing = false;
    tempPoints = [];
    circleCenter = null;

    // Update UI
    document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${tool}`).classList.add('active');
}

// Handle canvas click for drawing
function handleCanvasClick(event) {
    if (isDragging) return;

    const point = getIntersectionPoint(event);
    if (!point) return;

    if (state.currentTool === 'polygon') {
        state.isDrawing = true;
        tempPoints.push(point);
        drawTemporaryPoints();
    }
}

// Handle double-click to finish polygon
function handleCanvasDoubleClick(event) {
    event.preventDefault();

    if (state.currentTool === 'polygon' && tempPoints.length >= 3) {
        finishPolygon();
    }
}

// Handle mouse down for circle/square
function handleCanvasMouseDown(event) {
    if (state.currentTool === 'circle' || state.currentTool === 'square') {
        const point = getIntersectionPoint(event);
        if (point) {
            circleCenter = point;
            state.isDrawing = true;
        }
    }
}

// Handle mouse move for circle/square resize
function handleCanvasMouseMove(event) {
    if (state.isDrawing && circleCenter && (state.currentTool === 'circle' || state.currentTool === 'square')) {
        const point = getIntersectionPoint(event);
        if (point) {
            drawTemporaryShape(circleCenter, point);
        }
    }
}

// Handle mouse up to finish circle/square
function handleCanvasMouseUp(event) {
    if (state.isDrawing && circleCenter && (state.currentTool === 'circle' || state.currentTool === 'square')) {
        const point = getIntersectionPoint(event);
        if (point) {
            finishCircleOrSquare(circleCenter, point);
        }
        state.isDrawing = false;
        circleCenter = null;
    }
}

// Get intersection point on globe
function getIntersectionPoint(event) {
    const canvas = document.getElementById('globe-canvas');
    const rect = canvas.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(globe);

    if (intersects.length > 0) {
        return intersects[0].point.clone();
    }
    return null;
}

// Draw temporary points for polygon
function drawTemporaryPoints() {
    // Remove old temporary markers
    scene.children = scene.children.filter(child => !child.userData.isTemporary);

    tempPoints.forEach(point => {
        const marker = createMarker(point, 0xff0000);
        marker.userData.isTemporary = true;
        scene.add(marker);
    });

    // Draw lines between points
    if (tempPoints.length > 1) {
        const points = [...tempPoints];
        const curve = new THREE.CatmullRomCurve3(points);
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(50));
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000, linewidth: 2 });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        line.userData.isTemporary = true;
        scene.add(line);
    }
}

// Draw temporary circle or square while dragging
function drawTemporaryShape(center, edge) {
    // Remove old temporary shapes
    scene.children = scene.children.filter(child => !child.userData.isTemporary);

    const radius = center.distanceTo(edge);

    if (state.currentTool === 'circle') {
        drawCircleOnSphere(center, radius, 0xff0000, true);
    } else if (state.currentTool === 'square') {
        drawSquareOnSphere(center, radius, 0xff0000, true);
    }
}

// Create a marker sphere
function createMarker(position, color) {
    const geometry = new THREE.SphereGeometry(0.03, 16, 16);
    const material = new THREE.MeshBasicMaterial({ color });
    const marker = new THREE.Mesh(geometry, material);
    marker.position.copy(position);
    return marker;
}

// Finish polygon drawing
function finishPolygon() {
    if (tempPoints.length < 3) return;

    // Remove temporary markers
    scene.children = scene.children.filter(child => !child.userData.isTemporary);

    // Create shape object
    const shape = {
        type: 'polygon',
        points: [...tempPoints],
        color: getRandomColor(),
        mesh: null
    };

    // Draw polygon on sphere
    drawPolygonOnSphere(shape);

    // Calculate area
    shape.area = calculatePolygonArea(shape.points);

    // Add to shapes array
    state.shapes.push(shape);

    // Update UI
    updateShapeList();

    // Reset
    tempPoints = [];
    state.isDrawing = false;
}

// Finish circle or square drawing
function finishCircleOrSquare(center, edge) {
    // Remove temporary shapes
    scene.children = scene.children.filter(child => !child.userData.isTemporary);

    const radius = center.distanceTo(edge);
    const color = getRandomColor();

    const shape = {
        type: state.currentTool,
        center: center,
        radius: radius,
        color: color,
        mesh: null
    };

    if (state.currentTool === 'circle') {
        drawCircleOnSphere(center, radius, color, false);
        shape.area = calculateCircleArea(radius);
    } else {
        drawSquareOnSphere(center, radius, color, false);
        shape.area = calculateSquareArea(radius);
    }

    state.shapes.push(shape);
    updateShapeList();
}

// Draw polygon on sphere
function drawPolygonOnSphere(shape) {
    const points = shape.points.map(p => p.clone().multiplyScalar(1.01)); // Slightly above surface

    // Create curve through points
    const closedPoints = [...points, points[0]];
    const curve = new THREE.CatmullRomCurve3(closedPoints);
    const linePoints = curve.getPoints(100);

    const geometry = new THREE.BufferGeometry().setFromPoints(linePoints);
    const material = new THREE.LineBasicMaterial({
        color: shape.color,
        linewidth: 3,
        transparent: true,
        opacity: 0.8
    });
    const line = new THREE.Line(geometry, material);

    scene.add(line);
    shape.mesh = line;

    // Add fill
    const fillGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const fillMaterial = new THREE.MeshBasicMaterial({
        color: shape.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3
    });

    // Create triangulated fill
    const indices = [];
    for (let i = 1; i < points.length - 1; i++) {
        indices.push(0, i, i + 1);
    }
    fillGeometry.setIndex(indices);

    const fillMesh = new THREE.Mesh(fillGeometry, fillMaterial);
    scene.add(fillMesh);

    shape.fillMesh = fillMesh;
}

// Draw circle on sphere
function drawCircleOnSphere(center, radius, color, isTemporary) {
    const segments = 64;
    const points = [];

    // Get perpendicular vectors
    const centerNorm = center.clone().normalize();
    const perpVector = new THREE.Vector3();

    if (Math.abs(centerNorm.y) < 0.99) {
        perpVector.set(0, 1, 0);
    } else {
        perpVector.set(1, 0, 0);
    }

    const tangent1 = new THREE.Vector3().crossVectors(centerNorm, perpVector).normalize();
    const tangent2 = new THREE.Vector3().crossVectors(centerNorm, tangent1).normalize();

    // Create circle points
    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const offset = tangent1.clone().multiplyScalar(Math.cos(angle) * radius)
            .add(tangent2.clone().multiplyScalar(Math.sin(angle) * radius));

        const point = center.clone().add(offset);
        point.normalize().multiplyScalar(GLOBE_RADIUS * 1.01);
        points.push(point);
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: color,
        linewidth: 2,
        transparent: true,
        opacity: 0.8
    });
    const circle = new THREE.Line(geometry, material);

    if (isTemporary) {
        circle.userData.isTemporary = true;
    }

    scene.add(circle);

    if (!isTemporary) {
        const lastShape = state.shapes[state.shapes.length - 1];
        if (lastShape) {
            lastShape.mesh = circle;
        }
    }

    return circle;
}

// Draw square on sphere
function drawSquareOnSphere(center, radius, color, isTemporary) {
    const points = [];
    const centerNorm = center.clone().normalize();
    const perpVector = new THREE.Vector3();

    if (Math.abs(centerNorm.y) < 0.99) {
        perpVector.set(0, 1, 0);
    } else {
        perpVector.set(1, 0, 0);
    }

    const tangent1 = new THREE.Vector3().crossVectors(centerNorm, perpVector).normalize();
    const tangent2 = new THREE.Vector3().crossVectors(centerNorm, tangent1).normalize();

    // Create square corners
    const corners = [
        center.clone().add(tangent1.clone().multiplyScalar(radius)).add(tangent2.clone().multiplyScalar(radius)),
        center.clone().add(tangent1.clone().multiplyScalar(-radius)).add(tangent2.clone().multiplyScalar(radius)),
        center.clone().add(tangent1.clone().multiplyScalar(-radius)).add(tangent2.clone().multiplyScalar(-radius)),
        center.clone().add(tangent1.clone().multiplyScalar(radius)).add(tangent2.clone().multiplyScalar(-radius))
    ];

    // Project to sphere and create smooth edges
    corners.forEach((corner, i) => {
        corner.normalize().multiplyScalar(GLOBE_RADIUS * 1.01);
        points.push(corner);

        // Add intermediate points for smooth curve on sphere
        const nextCorner = corners[(i + 1) % corners.length].clone();
        nextCorner.normalize().multiplyScalar(GLOBE_RADIUS * 1.01);

        for (let j = 1; j < 10; j++) {
            const t = j / 10;
            const interpolated = corner.clone().lerp(nextCorner, t);
            interpolated.normalize().multiplyScalar(GLOBE_RADIUS * 1.01);
            points.push(interpolated);
        }
    });

    points.push(points[0]); // Close the square

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: color,
        linewidth: 2,
        transparent: true,
        opacity: 0.8
    });
    const square = new THREE.Line(geometry, material);

    if (isTemporary) {
        square.userData.isTemporary = true;
    }

    scene.add(square);

    if (!isTemporary) {
        const lastShape = state.shapes[state.shapes.length - 1];
        if (lastShape) {
            lastShape.mesh = square;
        }
    }

    return square;
}

// Calculate polygon area on sphere using spherical excess
function calculatePolygonArea(points) {
    if (points.length < 3) return 0;

    // Convert 3D points to lat/lon
    const coords = points.map(pointToLatLon);

    // Calculate spherical area using spherical excess formula
    let area = 0;
    const n = coords.length;

    for (let i = 0; i < n; i++) {
        const p1 = coords[i];
        const p2 = coords[(i + 1) % n];
        area += (p2.lon - p1.lon) * DEG_TO_RAD * (2 + Math.sin(p1.lat * DEG_TO_RAD) + Math.sin(p2.lat * DEG_TO_RAD));
    }

    area = Math.abs(area * EARTH_RADIUS * EARTH_RADIUS / 2);

    return area;
}

// Calculate circle area on sphere
function calculateCircleArea(radius) {
    // Convert 3D radius to angular radius
    const angularRadius = radius / GLOBE_RADIUS;

    // Spherical cap area formula: A = 2πR²(1 - cos(θ))
    const area = 2 * Math.PI * EARTH_RADIUS * EARTH_RADIUS * (1 - Math.cos(angularRadius));

    return area;
}

// Calculate square area on sphere (approximate)
function calculateSquareArea(radius) {
    // Approximate as 4 * radius^2 adjusted for sphere
    const angularRadius = radius / GLOBE_RADIUS;
    const sideLength = 2 * angularRadius;

    // Approximate square area on sphere
    const area = (sideLength * EARTH_RADIUS) * (sideLength * EARTH_RADIUS);

    return area;
}

// Convert 3D point to lat/lon
function pointToLatLon(point) {
    const normalized = point.clone().normalize();
    const lat = Math.asin(normalized.y) / DEG_TO_RAD;
    const lon = Math.atan2(normalized.x, normalized.z) / DEG_TO_RAD;
    return { lat, lon };
}

// Get random color
function getRandomColor() {
    const colors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf9ca24, 0x6c5ce7, 0xa29bfe, 0xfd79a8, 0xe17055];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Clear all shapes
function clearAllShapes() {
    state.shapes.forEach(shape => {
        if (shape.mesh) scene.remove(shape.mesh);
        if (shape.fillMesh) scene.remove(shape.fillMesh);
    });
    state.shapes = [];
    updateShapeList();
}

// Delete last shape
function deleteLastShape() {
    const shape = state.shapes.pop();
    if (shape) {
        if (shape.mesh) scene.remove(shape.mesh);
        if (shape.fillMesh) scene.remove(shape.fillMesh);
        updateShapeList();
    }
}

// Update shape list UI
function updateShapeList() {
    const shapeList = document.getElementById('shape-list');

    if (state.shapes.length === 0) {
        shapeList.innerHTML = '<p style="color: #999; font-style: italic;">No shapes drawn yet</p>';
        return;
    }

    shapeList.innerHTML = state.shapes.map((shape, index) => {
        const areaKm2 = shape.area.toLocaleString(undefined, { maximumFractionDigits: 0 });
        const areaMiles2 = (shape.area * 0.386102).toLocaleString(undefined, { maximumFractionDigits: 0 });

        return `
            <div class="shape-item">
                <strong>${shape.type.toUpperCase()} #${index + 1}</strong>
                <div class="shape-area">${areaKm2} km²</div>
                <div class="shape-details">${areaMiles2} mi²</div>
            </div>
        `;
    }).join('');
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    if (state.autoRotate && !state.isDrawing) {
        globe.rotation.y += 0.001;
    }

    renderer.render(scene, camera);
}

// Start the application
init();
