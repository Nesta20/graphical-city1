
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111122);

// Camera 
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 30, 50);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Controls 
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = true;
controls.maxPolarAngle = Math.PI; 
controls.minDistance = 10;
controls.maxDistance = 100;

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(1, 1, 1);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Ground
const groundGeometry = new THREE.PlaneGeometry(100, 100);
const groundMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x333344,
    roughness: 0.8,
    metalness: 0.2
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// City compoents
const buildings = [];
const cars = [];
const drones = [];
let carsMoving = true;
let drones1Moving = true;
let drones2Moving = true;

// buildings
function createBuildings() {
    const buildingColors = [
        0x445588, 0x556699, 0x6677aa, 0x7788bb,
        0x8899cc, 0x99aadd, 0xaabbee, 0xbbccff
    ];
    
    for (let i = 0; i < 8; i++) {
        const width = 3 + Math.random() * 4;
        const depth = 3 + Math.random() * 4;
        const height = 10 + Math.random() * 20;
        
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ 
            color: buildingColors[i],
            metalness: 0.3,
            roughness: 0.7
        });
        
        const building = new THREE.Mesh(geometry, material);
        building.castShadow = true;
        building.receiveShadow = true;
        
        
        const row = Math.floor(i / 4);
        const col = i % 4;
        building.position.x = (col - 1.5) * 15;
        building.position.z = (row - 1) * 15;
        building.position.y = height / 2;
        
        scene.add(building);
        buildings.push(building);
        
        // Add some antennas 
        if (Math.random() > 0.5) {
            const antennaGeometry = new THREE.CylinderGeometry(0.2, 0.5, 3, 6);
            const antennaMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
            const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
            antenna.position.set(
                building.position.x,
                building.position.y + height / 2 + 1.5,
                building.position.z
            );
            scene.add(antenna);
        }
    }
}

//flying cars
function createCars() {
    const carColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00];
    
    for (let i = 0; i < 4; i++) {
        const carGroup = new THREE.Group();
        
        
        const bodyGeometry = new THREE.BoxGeometry(2, 0.5, 1);
        const bodyMaterial = new THREE.MeshStandardMaterial({ color: carColors[i] });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.25;
        carGroup.add(body);
        
        
        const topGeometry = new THREE.BoxGeometry(1.5, 0.5, 0.8);
        const topMaterial = new THREE.MeshStandardMaterial({ color: carColors[i] });
        const top = new THREE.Mesh(topGeometry, topMaterial);
        top.position.y = 0.75;
        carGroup.add(top);
        
        
        const propulsionGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16);
        const propulsionMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
        const leftPropulsion = new THREE.Mesh(propulsionGeometry, propulsionMaterial);
        leftPropulsion.position.set(-0.8, 0.1, 0);
        leftPropulsion.rotation.x = Math.PI / 2;
        carGroup.add(leftPropulsion);
        
        const rightPropulsion = new THREE.Mesh(propulsionGeometry, propulsionMaterial);
        rightPropulsion.position.set(0.8, 0.1, 0);
        rightPropulsion.rotation.x = Math.PI / 2;
        carGroup.add(rightPropulsion);
        
        
        carGroup.position.y = 5 + i * 2;
        carGroup.userData = {
            originalY: carGroup.position.y,
            speed: 0.05 + Math.random() * 0.05,
            angle: Math.random() * Math.PI * 2,
            radius: 15 + Math.random() * 5
        };
        
        scene.add(carGroup);
        cars.push(carGroup);
    }
}

// Drones 
function createDrones() {
    const droneColors = [0xffffff, 0xdddddd, 0xaaaaaa, 0x888888];
    
    for (let i = 0; i < 4; i++) {
        const droneGroup = new THREE.Group();
        
        
        const bodyGeometry = new THREE.BoxGeometry(1, 0.2, 1);
        const bodyMaterial = new THREE.MeshStandardMaterial({ color: droneColors[i] });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        droneGroup.add(body);
        
        
        const propellerGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.05, 8);
        const propellerMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
        
        for (let j = 0; j < 4; j++) {
            const angle = (j / 4) * Math.PI * 2;
            const propeller = new THREE.Mesh(propellerGeometry, propellerMaterial);
            propeller.position.set(Math.cos(angle) * 1.2, 0.1, Math.sin(angle) * 1.2);
            propeller.rotation.x = Math.PI / 2;
            propeller.userData = { rotationSpeed: 0.1 };
            droneGroup.add(propeller);
        }
        
        
        const row = Math.floor(i / 2);
        const col = i % 2;
        droneGroup.position.set(
            (col - 0.5) * 15,
            8,
            (row - 0.5) * 15
        );
        
        droneGroup.userData = {
            originalY: 8,
            hoverSpeed: 0.001,
            hoverOffset: i
        };
        
        scene.add(droneGroup);
        drones.push(droneGroup);
    }
}


function animate() {
    requestAnimationFrame(animate);
    
    
    controls.update();
    
    
    if (carsMoving) {
        cars.forEach((car, index) => {
            car.userData.angle += car.userData.speed;
            car.position.x = Math.cos(car.userData.angle) * car.userData.radius;
            car.position.z = Math.sin(car.userData.angle) * car.userData.radius;
            
            
            car.rotation.y = -car.userData.angle - Math.PI / 2;
            
            
            car.position.y = car.userData.originalY + Math.sin(Date.now() * 0.001 + index) * 0.5;
        });
    }
    
    
    drones.forEach((drone, index) => {
        const shouldAnimate = (index < 2 && drones1Moving) || (index >= 2 && drones2Moving);
        
        if (shouldAnimate) {
            
            drone.children.slice(1).forEach(propeller => {
                propeller.rotation.z += propeller.userData.rotationSpeed;
            });
            
            
            drone.position.y = drone.userData.originalY + 
                Math.sin(Date.now() * drone.userData.hoverSpeed + drone.userData.hoverOffset) * 0.5;
        }
    });
    
    renderer.render(scene, camera);
}

document.getElementById('toggleCars').addEventListener('click', () => {
    carsMoving = !carsMoving;
});

document.getElementById('toggleDrones1').addEventListener('click', () => {
    drones1Moving = !drones1Moving;
});

document.getElementById('toggleDrones2').addEventListener('click', () => {
    drones2Moving = !drones2Moving;
});


window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

createBuildings();
createCars();
createDrones();
animate();