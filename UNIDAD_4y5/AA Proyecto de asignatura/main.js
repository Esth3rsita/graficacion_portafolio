import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Configuración inicial de la escena, cámara y renderizador
const escena = new THREE.Scene();
escena.background = new THREE.Color(0xe8e1d3); // Marfil cálido
escena.fog = new THREE.FogExp2(0xe8e1d3, 0.006);

const camara = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
camara.position.set(0, 1.75, 12.5); // Altura de los ojos (1.75m)

const renderizador = new THREE.WebGLRenderer({ antialias: true });
renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.18;
document.body.appendChild(renderizador.domElement);

// Controles tipo Primera Persona (Gira la cámara sobre sí misma)
const controles = new OrbitControls(camara, renderizador.domElement);
controles.target.set(0, 1.75, 12.49);
controles.enableDamping = true;
controles.dampingFactor = 0.08;
controles.enableZoom = false;
controles.enablePan = false;
controles.rotateSpeed = -0.45;
controles.minPolarAngle = Math.PI * 0.2;
controles.maxPolarAngle = Math.PI * 0.8;

// iluminacion mixta
const luzAmbiental = new THREE.AmbientLight(0xfff4df, 1.05);
escena.add(luzAmbiental);

const luzDireccional = new THREE.DirectionalLight(0xffedcf, 1.55);
luzDireccional.position.set(12, 22, 14);
luzDireccional.castShadow = true;
luzDireccional.shadow.mapSize.set(2048, 2048);
luzDireccional.shadow.camera.near = 1;
luzDireccional.shadow.camera.far = 50;
const limiteSombra = 18;
luzDireccional.shadow.camera.left = -limiteSombra;
luzDireccional.shadow.camera.right = limiteSombra;
luzDireccional.shadow.camera.top = limiteSombra;
luzDireccional.shadow.camera.bottom = -limiteSombra;
escena.add(luzDireccional);

function agregarLuzFocal(x, y, z, destinoX, destinoY, destinoZ, color = 0xffe2a3, intensidad = 28) {
  const foco = new THREE.SpotLight(color, intensidad, 24, Math.PI / 4.2, 0.55, 1);
  foco.position.set(x, y, z);
  foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024);
  foco.target.position.set(destinoX, destinoY, destinoZ);
  escena.add(foco);
  escena.add(foco.target);
  return foco;
}

// piso, paredes y techo de la galería (textura)
function crearTexturaPisoGaleria() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 512;
  const contexto = lienzo.getContext('2d');

  const degradado = contexto.createLinearGradient(0, 0, 512, 512);
  degradado.addColorStop(0, '#f8f2e7');
  degradado.addColorStop(0.5, '#eee5d5');
  degradado.addColorStop(1, '#e5dac7');
  contexto.fillStyle = degradado;
  contexto.fillRect(0, 0, 512, 512);

  contexto.strokeStyle = 'rgba(178, 139, 67, 0.34)';
  contexto.lineWidth = 3;
  contexto.strokeRect(2, 2, 508, 508);

  contexto.beginPath();
  contexto.moveTo(256, 0);
  contexto.lineTo(256, 512);
  contexto.moveTo(0, 256);
  contexto.lineTo(512, 256);
  contexto.stroke();

  contexto.fillStyle = 'rgba(178, 139, 67, 0.18)';
  contexto.beginPath();
  contexto.moveTo(256, 232);
  contexto.lineTo(280, 256);
  contexto.lineTo(256, 280);
  contexto.lineTo(232, 256);
  contexto.closePath();
  contexto.fill();

  const textura = new THREE.CanvasTexture(lienzo);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(10, 10);
  return textura;
}

function crearTexturaMarmolPedestal() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 512;
  const contexto = lienzo.getContext('2d');
  contexto.fillStyle = '#f4eddf';
  contexto.fillRect(0, 0, 512, 512);

  contexto.strokeStyle = 'rgba(177, 145, 94, 0.24)';
  for (let i = 0; i < 35; i++) {
    contexto.lineWidth = Math.random() * 2 + 0.5;
    contexto.beginPath();
    contexto.moveTo(Math.random() * 512, Math.random() * 512);
    contexto.bezierCurveTo(
      Math.random() * 512, Math.random() * 512,
      Math.random() * 512, Math.random() * 512,
      Math.random() * 512, Math.random() * 512
    );
    contexto.stroke();
  }
  return new THREE.CanvasTexture(lienzo);
}

// Textura muro 
function crearTexturaMuro() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 512;
  const contexto = lienzo.getContext('2d');
  contexto.fillStyle = '#e9dfcd';
  contexto.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8500; i++) {
    const posX = Math.random() * 512;
    const posY = Math.random() * 512;
    const radio = Math.random() * 1.5 + 0.25;
    const tono = Math.random() > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(139,115,79,0.075)';
    contexto.fillStyle = tono;
    contexto.beginPath();
    contexto.arc(posX, posY, radio, 0, Math.PI * 2);
    contexto.fill();
  }

  for (let i = 0; i < 18; i++) {
    contexto.strokeStyle = 'rgba(170,145,108,0.10)';
    contexto.lineWidth = 1 + Math.random() * 2;
    contexto.beginPath();
    const alturaY = Math.random() * 512;
    contexto.moveTo(0, alturaY);
    contexto.bezierCurveTo(150, alturaY - 18, 330, alturaY + 18, 512, alturaY - 8);
    contexto.stroke();
  }

  const textura = new THREE.CanvasTexture(lienzo);
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(2, 1);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}
const texturaMuros = crearTexturaMuro();

// Función para generar muros con relieve 
function crearMuroFacetado(ancho, alto, segmentosX, segmentosY, profundidadMaxima) {
  const geometria = new THREE.PlaneGeometry(ancho, alto, segmentosX, segmentosY);
  const posiciones = geometria.attributes.position;

  for (let i = 0; i < posiciones.count; i++) {
    const coordX = posiciones.getX(i);
    const coordY = posiciones.getY(i);

    const enBordeX = Math.abs(Math.abs(coordX) - ancho / 2) < 0.05;
    const enBordeY = Math.abs(Math.abs(coordY) - alto / 2) < 0.05;

    if (!enBordeX && !enBordeY) {
      const relieveZ = (Math.sin(coordX * 0.45 + coordY * 0.7) * 0.5 + 0.5) * profundidadMaxima;
      const desplazamientoX = Math.cos(coordY * 0.9 + coordX * 0.3) * 0.45;
      const desplazamientoY = Math.sin(coordX * 0.6 + coordY * 0.5) * 0.35;

      posiciones.setXYZ(i, coordX + desplazamientoX, coordY + desplazamientoY, relieveZ);
    }
  }

  const geometriaFacetada = geometria.toNonIndexed();
  geometriaFacetada.computeVertexNormals();

  const materialFacetado = new THREE.MeshStandardMaterial({
    color: 0xf3ead9,
    map: texturaMuros,
    roughness: 0.88,
    metalness: 0.02,
    bumpMap: texturaMuros,
    bumpScale: 0.035,
    flatShading: true
  });

  const malla = new THREE.Mesh(geometriaFacetada, materialFacetado);
  malla.castShadow = true;
  malla.receiveShadow = true;
  return malla;
}

const materialPiso = new THREE.MeshStandardMaterial({
  map: crearTexturaPisoGaleria(),
  roughness: 0.25,
  metalness: 0.12
});

const piso = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), materialPiso);
piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
escena.add(piso);

const materialDorado = new THREE.MeshStandardMaterial({ color: 0xc49a4a, metalness: 0.72, roughness: 0.3 });

// Muros facetados 3D
const muroFondo = crearMuroFacetado(36, 7.2, 10, 3, 0.85);
muroFondo.position.set(0, 3.6, -14.2);
escena.add(muroFondo);

const cenefaFondo = new THREE.Mesh(new THREE.BoxGeometry(36, 0.25, 1.1), materialDorado);
cenefaFondo.position.set(0, 7.1, -13.9);
escena.add(cenefaFondo);

const muroIzquierdo = crearMuroFacetado(36, 7.2, 10, 3, 0.85);
muroIzquierdo.rotation.y = Math.PI / 2;
muroIzquierdo.position.set(-16.2, 3.6, 0);
escena.add(muroIzquierdo);

const muroDerecho = crearMuroFacetado(36, 7.2, 10, 3, 0.85);
muroDerecho.rotation.y = -Math.PI / 2;
muroDerecho.position.set(16.2, 3.6, 0);
escena.add(muroDerecho);

// techo 
const grupoTecho = new THREE.Group();

const plafon = new THREE.Mesh(
  new THREE.PlaneGeometry(36, 36),
  new THREE.MeshStandardMaterial({ color: 0xf7f0e3, roughness: 0.72, metalness: 0.02 })
);
plafon.rotation.x = Math.PI / 2;
plafon.position.y = 7.2;
plafon.receiveShadow = true;
grupoTecho.add(plafon);

const marcoTragaluz = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 11.4), materialDorado);
marcoTragaluz.position.set(0, 7.12, -2);
grupoTecho.add(marcoTragaluz);

const cristalTragaluz = new THREE.Mesh(
  new THREE.PlaneGeometry(10.8, 10.8),
  new THREE.MeshStandardMaterial({
    color: 0xe8f0f1,
    emissive: 0xb6d5dc,
    emissiveIntensity: 0.28,
    roughness: 0.2
  })
);
cristalTragaluz.rotation.x = Math.PI / 2;
cristalTragaluz.position.set(0, 7.0, -2);
grupoTecho.add(cristalTragaluz);

const posicionesVigasZ = [-10, 6, 12];
posicionesVigasZ.forEach((posicionZ) => {
  const viga = new THREE.Mesh(
    new THREE.BoxGeometry(33, 0.32, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.48 })
  );
  viga.position.set(0, 7.04, posicionZ);
  viga.castShadow = true;

  const filoDorado = new THREE.Mesh(new THREE.BoxGeometry(33, 0.06, 0.5), materialDorado);
  filoDorado.position.set(0, 6.86, posicionZ);

  grupoTecho.add(viga, filoDorado);
});

escena.add(grupoTecho);

const materialMarmolBlanco = new THREE.MeshStandardMaterial({
  map: crearTexturaMarmolPedestal(),
  roughness: 0.28,
  metalness: 0.1
});

const objetosInteractivos = [];

function registrarInteractivo(objeto3D, etiqueta, titulo, descripcion) {
  objeto3D.traverse((hijo) => {
    if (hijo.isMesh) {
      hijo.userData = { etiqueta, titulo, descripcion };
      objetosInteractivos.push(hijo);
    }
  });
}

// Ficha tecnica
function crearTotemFichaTecnica() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 820;
  const contexto = lienzo.getContext('2d');

  function dibujarContenidoTotem(logoInstitucion = null, logoCarrera = null) {
    const degradado = contexto.createLinearGradient(0, 0, 0, 820);
    degradado.addColorStop(0, '#ffffff');
    degradado.addColorStop(1, '#e3f4ff');
    contexto.fillStyle = degradado;
    contexto.fillRect(0, 0, 512, 820);

    // Marco dorado
    contexto.strokeStyle = '#c49a4a';
    contexto.lineWidth = 12;
    contexto.strokeRect(18, 18, 476, 784);

    // Logo del tec
    if (logoInstitucion) {
      contexto.drawImage(logoInstitucion, 42, 34, 82, 82);
    } else {
      contexto.strokeStyle = '#0f2942';
      contexto.lineWidth = 2;
      contexto.strokeRect(42, 38, 76, 70);
      contexto.fillStyle = '#0f2942';
      contexto.font = 'bold 13px sans-serif';
      contexto.textAlign = 'center';
      contexto.fillText('TecNM', 80, 78);
    }

    // Logo isc
    if (logoCarrera) {
      contexto.drawImage(logoCarrera, 388, 34, 82, 82);
    } else {
      contexto.strokeStyle = '#c49a4a';
      contexto.lineWidth = 2;
      contexto.strokeRect(394, 38, 76, 70);
      contexto.fillStyle = '#b8860b';
      contexto.font = 'bold 14px sans-serif';
      contexto.textAlign = 'center';
      contexto.fillText('ISC', 432, 78);
    }

    // Encabezado Institucional
    contexto.fillStyle = '#0f2942';
    contexto.font = 'bold 16px sans-serif';
    contexto.textAlign = 'center';
    contexto.fillText('TECNOLÓGICO NACIONAL', 256, 62);
    contexto.fillText('DE MÉXICO', 256, 82);
    contexto.font = '14px sans-serif';
    contexto.fillStyle = '#2b5b84';
    contexto.fillText('Campus Felipe Carrillo Puerto', 256, 104);

    contexto.beginPath();
    contexto.moveTo(45, 130);
    contexto.lineTo(467, 130);
    contexto.strokeStyle = '#c49a4a';
    contexto.lineWidth = 3;
    contexto.stroke();

    // Título de la obra
    contexto.fillStyle = '#0f2942';
    contexto.font = 'bold 24px sans-serif';
    contexto.fillText('MEMORIAL VIRTUAL:', 256, 172);
    contexto.fillStyle = '#b8860b';
    contexto.fillText('MUJERES DE AFGANISTÁN', 256, 204);

    // Ficha técnica completa
    contexto.textAlign = 'left';
    const datosFicha = [
      { etiqueta: 'Carrera:', valor: 'Ing. en Sistemas Computacionales' },
      { etiqueta: 'Asignatura:', valor: 'Graficación' },
      { etiqueta: 'Semestre y Grupo:', valor: '3er Semestre • Grupo A (ISC-3A)' },
      { etiqueta: 'Docente:', valor: 'MTI. Paloma Gongora Sabido' },
      { etiqueta: 'Autora:', valor: 'Blanca Esther González Ramírez' }
    ];

    let posicionY = 250;
    datosFicha.forEach((dato) => {
      contexto.font = 'bold 18px sans-serif';
      contexto.fillStyle = '#b8860b';
      contexto.fillText(dato.etiqueta, 48, posicionY);
      contexto.fillStyle = '#0f2942';
      contexto.font = '18px sans-serif';
      contexto.fillText(dato.valor, 48, posicionY + 24);
      posicionY += 64;
    });

    // Controles de navegación
    contexto.font = 'bold 18px sans-serif';
    contexto.fillStyle = '#b8860b';
    contexto.fillText('Controles de Navegación:', 48, 595);
    contexto.fillStyle = '#1e3a5f';
    contexto.font = '16px sans-serif';
    contexto.fillText('• Girar mirada: Arrastrar con clic izquierdo', 48, 624);
    contexto.fillText('• Caminar: Teclas W A S D o Flechas', 48, 650);
    contexto.fillText('• Avanzar rápido: Rueda del ratón', 48, 676);
    contexto.fillText('• Tour automático: Botón "Recorrido Guiado"', 48, 702);
  }

  dibujarContenidoTotem();
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;

  let imagenTec = null;
  let imagenCarrera = null;

  const cargadorImagenes = new THREE.ImageLoader();
  cargadorImagenes.load('./fotos/logo_tecnm.png', (imagen) => {
    imagenTec = imagen;
    dibujarContenidoTotem(imagenTec, imagenCarrera);
    textura.needsUpdate = true;
  });
  cargadorImagenes.load('./fotos/logo_isc.jfif', (imagen) => {
    imagenCarrera = imagen;
    dibujarContenidoTotem(imagenTec, imagenCarrera);
    textura.needsUpdate = true;
  });

  const grupoTotem = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.48, 0.2), materialDorado);
  cuerpo.position.y = 1.24;
  cuerpo.castShadow = true;

  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 2.32),
    new THREE.MeshStandardMaterial({ map: textura, roughness: 0.25 })
  );
  placa.position.set(0, 1.24, 0.11);

  grupoTotem.add(cuerpo, placa);
  grupoTotem.position.set(-3.5, 0, 6.5);
  grupoTotem.rotation.y = 0.4;
  escena.add(grupoTotem);
}
crearTotemFichaTecnica();

// Estacion 1
const grupoEstacion1 = new THREE.Group();
grupoEstacion1.position.set(-8.5, 0, -2);

const pedestal1 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 1.1, 32), materialMarmolBlanco);
pedestal1.position.y = 0.55;
pedestal1.castShadow = true;
pedestal1.receiveShadow = true;
grupoEstacion1.add(pedestal1);

const aroPedestal1 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.03, 16, 48), materialDorado);
aroPedestal1.rotation.x = Math.PI / 2;
aroPedestal1.position.y = 1.08;
grupoEstacion1.add(aroPedestal1);

const grupoLibro = new THREE.Group();
const materialTapaAzul = new THREE.MeshStandardMaterial({ color: 0x3898d4, roughness: 0.4, metalness: 0.1 });
const tapaInferior = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.72), materialTapaAzul);
const hojas = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 0.14, 0.68),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })
);
hojas.position.y = 0.09;
const tapaSuperior = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.72), materialTapaAzul);
tapaSuperior.position.y = 0.18;

grupoLibro.add(tapaInferior, hojas, tapaSuperior);
grupoLibro.position.y = 1.13;
grupoLibro.rotation.y = 0.25;
grupoLibro.traverse((malla) => { if (malla.isMesh) malla.castShadow = true; });
grupoEstacion1.add(grupoLibro);

const esferaConocimiento = new THREE.Mesh(
  new THREE.SphereGeometry(0.22, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0xffe082,
    emissive: 0xffb300,
    emissiveIntensity: 1.4,
    roughness: 0.2
  })
);
esferaConocimiento.position.y = 2.05;
grupoEstacion1.add(esferaConocimiento);

const aroJaula1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 16, 48), materialDorado);
aroJaula1.position.y = 2.05;
grupoEstacion1.add(aroJaula1);

const aroJaula2 = aroJaula1.clone();
aroJaula2.rotation.x = Math.PI / 2;
grupoEstacion1.add(aroJaula2);

escena.add(grupoEstacion1);
agregarLuzFocal(-8.5, 6.5, 1, -8.5, 1.3, -2, 0xffe89e, 40);

registrarInteractivo(
  grupoEstacion1,
  'ESTACIÓN 1 • EDUCACIÓN PROHIBIDA',
  'Aulas Cerradas, Mentes Libres',
  'Desde 2021 y hasta la actualidad, Afganistán es el único país del mundo donde se prohíbe formalmente a las niñas y mujeres asistir a la escuela secundaria y a la universidad. Este libro bajo aros dorados honra a quienes estudian en secreto desde casa.'
);

// Estacion 2
const grupoEstacion2 = new THREE.Group();
grupoEstacion2.position.set(0, 0, -7.5);

const tarima = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.25, 40), materialMarmolBlanco);
tarima.position.y = 0.125;
tarima.receiveShadow = true;
grupoEstacion2.add(tarima);

const aroTarima = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.03, 16, 64), materialDorado);
aroTarima.rotation.x = Math.PI / 2;
aroTarima.position.y = 0.25;
grupoEstacion2.add(aroTarima);

const grupoMicrofono = new THREE.Group();
const materialBlancoPulido = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.25 });

const basePie = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.07, 32), materialDorado);
basePie.position.y = 0.28;

const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.45, 16), materialBlancoPulido);
mastil.position.y = 1.02;

const soporte = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 12, 24), materialDorado);
soporte.position.set(0, 1.76, 0);
soporte.rotation.x = Math.PI / 3;

const rejillaMicrofono = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 24), materialDorado);
rejillaMicrofono.position.set(0, 1.82, 0.03);
rejillaMicrofono.scale.set(1, 1.35, 1);

grupoMicrofono.add(basePie, mastil, soporte, rejillaMicrofono);
grupoMicrofono.traverse((malla) => { if (malla.isMesh) malla.castShadow = true; });
grupoEstacion2.add(grupoMicrofono);

const ondas = [];
for (let i = 0; i < 3; i++) {
  const onda = new THREE.Mesh(
    new THREE.TorusGeometry(0.55 + i * 0.35, 0.02, 16, 64),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.8 - i * 0.18
    })
  );
  onda.position.set(0, 1.82, -0.35 - i * 0.2);
  grupoEstacion2.add(onda);
  ondas.push(onda);
}

escena.add(grupoEstacion2);
agregarLuzFocal(0, 6.8, -4.5, 0, 1.5, -7.5, 0xe0f2fe, 45);

registrarInteractivo(
  grupoEstacion2,
  'ESTACIÓN 2 • DERECHO A LA EXPRESIÓN',
  'La Voz Femenina en el Espacio Público',
  'Las normativas recientes restringen que la voz de las mujeres se escuche en público, prohibiéndoles cantar, recitar poesía o hablar en espacios abiertos. Este micrófono representa la resistencia de escritoras, periodistas y artistas afganas.'
);

// Estacion 3
const grupoEstacion3 = new THREE.Group();
grupoEstacion3.position.set(8.5, 0, -2);

const pedestal3 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.45, 0.9, 32), materialMarmolBlanco);
pedestal3.position.y = 0.45;
pedestal3.castShadow = true;
pedestal3.receiveShadow = true;
grupoEstacion3.add(pedestal3);

const aroPedestal3 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.03, 16, 48), materialDorado);
aroPedestal3.rotation.x = Math.PI / 2;
aroPedestal3.position.y = 0.88;
grupoEstacion3.add(aroPedestal3);

const contenedorAve = new THREE.Group();
contenedorAve.position.y = 2.1;
grupoEstacion3.add(contenedorAve);

let mezclador = null;
const cargadorGltf = new GLTFLoader();
cargadorGltf.load(
  'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/Stork.glb',
  (modeloGltf) => {
    const ciguena = modeloGltf.scene;
    ciguena.scale.set(0.015, 0.015, 0.015);
    ciguena.rotation.y = -Math.PI / 4;
    ciguena.traverse((hijo) => {
      if (hijo.isMesh) {
        hijo.castShadow = true;
        hijo.receiveShadow = true;
      }
    });
    contenedorAve.add(ciguena);

    if (modeloGltf.animations && modeloGltf.animations.length > 0) {
      mezclador = new THREE.AnimationMixer(ciguena);
      mezclador.clipAction(modeloGltf.animations[0]).play();
    }

    registrarInteractivo(
      ciguena,
      'ESTACIÓN 3 • LIBERTAD DE MOVIMIENTO',
      'El Vuelo Hacia el Futuro',
      'Actualmente las mujeres tienen restringido viajar o desplazarse largas distancias sin un acompañante masculino (mahram) y enfrentan el cierre de parques y espacios recreativos. Esta ave simboliza el anhelo universal de libertad.'
    );
  },
  undefined,
  () => {
    const cristal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.15 })
    );
    contenedorAve.add(cristal);
  }
);

escena.add(grupoEstacion3);
agregarLuzFocal(8.5, 6.5, 1, 8.5, 1.5, -2, 0xbae6fd, 40);

registrarInteractivo(
  pedestal3,
  'ESTACIÓN 3 • LIBERTAD DE MOVIMIENTO',
  'El Vuelo Hacia el Futuro',
  'Actualmente las mujeres tienen restringido viajar o desplazarse largas distancias sin un acompañante masculino (mahram) y enfrentan el cierre de parques y espacios recreativos. Esta ave simboliza el anhelo universal de libertad.'
);

// Cuadros
const cargadorTexturas = new THREE.TextureLoader();

function crearArteRespaldo(titulo, subtitulo, colorFondo1, colorFondo2) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512;
  lienzo.height = 640;
  const contexto = lienzo.getContext('2d');

  const degradado = contexto.createLinearGradient(0, 0, 512, 640);
  degradado.addColorStop(0, colorFondo1);
  degradado.addColorStop(1, colorFondo2);
  contexto.fillStyle = degradado;
  contexto.fillRect(0, 0, 512, 640);

  contexto.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  contexto.lineWidth = 4;
  contexto.beginPath();
  contexto.arc(256, 250, 110, 0, Math.PI * 2);
  contexto.stroke();

  contexto.fillStyle = 'rgba(212, 175, 55, 0.35)';
  contexto.beginPath();
  contexto.arc(256, 250, 85, 0, Math.PI * 2);
  contexto.fill();

  contexto.fillStyle = '#ffffff';
  contexto.font = 'bold 26px sans-serif';
  contexto.textAlign = 'center';
  contexto.fillText(titulo, 256, 440);

  contexto.fillStyle = '#fef08a';
  contexto.font = '18px sans-serif';
  contexto.fillText(subtitulo, 256, 480);

  return new THREE.CanvasTexture(lienzo);
}

function crearCuadroPared({ x, y, z, rotacionY, rutaFoto, etiqueta, titulo, descripcion, color1, color2 }) {
  const grupoCuadro = new THREE.Group();
  grupoCuadro.position.set(x, y, z);
  grupoCuadro.rotation.y = rotacionY;

  const marco = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 2.8, 0.12),
    materialDorado
  );
  marco.castShadow = true;
  marco.receiveShadow = true;
  grupoCuadro.add(marco);

  const paspartu = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 2.55, 0.13),
    new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.48 })
  );
  grupoCuadro.add(paspartu);

  const texturaRespaldo = crearArteRespaldo(titulo, 'Haz clic para leer', color1, color2);
  const materialLienzo = new THREE.MeshStandardMaterial({
    map: texturaRespaldo,
    roughness: 0.35,
    metalness: 0.05
  });

  cargadorTexturas.load(
    rutaFoto,
    (texturaReal) => {
      texturaReal.colorSpace = THREE.SRGBColorSpace;
      materialLienzo.map = texturaReal;
      materialLienzo.needsUpdate = true;
    },
    undefined,
    () => {}
  );

  const lienzoObra = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.3), materialLienzo);
  lienzoObra.position.z = 0.07;
  grupoCuadro.add(lienzoObra);

  const placaInferior = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.16, 0.08),
    materialDorado
  );
  placaInferior.position.set(0, -1.55, 0.04);
  grupoCuadro.add(placaInferior);

  escena.add(grupoCuadro);
  registrarInteractivo(grupoCuadro, etiqueta, titulo, descripcion);
}

//cuadro en la pared izquierda
crearCuadroPared({
  x: -15.2, y: 3.1, z: -5.5, rotacionY: Math.PI / 2,
  rutaFoto: './fotos/foto1.jpeg',
  etiqueta: 'EDUCACIÓN • FUTURO NEGADO',
  titulo: 'El Derecho a Aprender',
  descripcion: 'Millones de niñas y jóvenes afganas han visto interrumpidos sus estudios tras el cierre de escuelas secundarias y universidades, privándolas de su desarrollo profesional y personal.',
  color1: '#8b6a45', color2: '#d8c29c'
});

crearCuadroPared({
  x: -15.2, y: 3.1, z: 1.5, rotacionY: Math.PI / 2,
  rutaFoto: './fotos/foto2.jpeg',
  etiqueta: 'EDUCACIÓN • RESISTENCIA',
  titulo: 'Aprender en la Sombra',
  descripcion: 'A pesar de las prohibiciones oficiales, redes clandestinas de enseñanza y plataformas digitales mantienen viva la esperanza del conocimiento entre las nuevas generaciones.',
  color1: '#426c78', color2: '#b9c9bd'
});

//cuandro en el fondo 
crearCuadroPared({
  x: -10.5, y: 3.1, z: -13.2, rotacionY: 0,
  rutaFoto: './fotos/foto7.jpeg',
  etiqueta: 'IDENTIDAD • EXPRESIÓN',
  titulo: 'Detrás del Velo: Bibi',
  descripcion: 'La imagen invita a mirar más allá del velo y preguntarnos quién es la mujer que hay detrás de él. Bibi representa las historias, la identidad y la dignidad de tantas mujeres afganas, cuyas voces merecen ser escuchadas y conocidas.',
  color1: '#567b83', color2: '#d8c6a6'
});

crearCuadroPared({
  x: -3.6, y: 3.1, z: -13.2, rotacionY: 0,
  rutaFoto: './fotos/foto3.jpeg',
  etiqueta: 'DERECHOS FUNDAMENTALES',
  titulo: 'Sin Voz ni Derechos',
  descripcion: 'Las normativas vigentes restringen que las mujeres hablen o se expresen en público, anulando su participación ciudadana y su libertad individual.',
  color1: '#9b7654', color2: '#e0cba6'
});

crearCuadroPared({
  x: 3.6, y: 3.1, z: -13.2, rotacionY: 0,
  rutaFoto: './fotos/foto4.jpeg',
  etiqueta: 'IDENTIDAD Y EXISTENCIA',
  titulo: 'Sin Educación, sin Libertad y sin Nombre',
  descripcion: 'El borrado sistemático de las mujeres en la vida pública llega al extremo de omitir sus propios nombres en documentos, lápidas e invitaciones familiares.',
  color1: '#76617a', color2: '#d8c9b7'
});

crearCuadroPared({
  x: 10.5, y: 3.1, z: -13.2, rotacionY: 0,
  rutaFoto: './fotos/foto8.jpeg',
  etiqueta: 'LIBERTAD Y DIGNIDAD',
  titulo: 'Anhelo de Libertad (FREE)',
  descripcion: 'Una mujer rodeada de palomas representa el anhelo de libertad: poder caminar, ocupar los espacios públicos y vivir sin restricciones. La palabra “FREE” expresa el deseo de una vida con dignidad, autonomía y oportunidades.',
  color1: '#557b70', color2: '#d9c9a8'
});

//cuadro en la pared derecha
crearCuadroPared({
  x: 15.2, y: 3.1, z: -5.5, rotacionY: -Math.PI / 2,
  rutaFoto: './fotos/foto5.jpeg',
  etiqueta: 'IDENTIDAD • ENCIERRO',
  titulo: 'El Borrado de Identidad',
  descripcion: 'El aislamiento dentro del hogar y la prohibición de circular libremente sin acompañante masculino reducen el mundo de las mujeres al espacio doméstico.',
  color1: '#7b8b83', color2: '#d8c9ae'
});

crearCuadroPared({
  x: 15.2, y: 3.1, z: 1.5, rotacionY: -Math.PI / 2,
  rutaFoto: './fotos/foto6.jpeg',
  etiqueta: 'SOLIDARIDAD Y ESPERANZA',
  titulo: 'Un Llamado a la Libertad',
  descripcion: 'Este memorial rinde homenaje a la resiliencia diaria de las mujeres afganas y mantiene encendido el reclamo internacional por la restitución plena de sus derechos.',
  color1: '#8c6d5b', color2: '#e2cda9'
});

// iluminacion para cada cuadro 
[
  [-12.0, 5.9, -5.5, -15.1, 3.1, -5.5],
  [-12.0, 5.9, 1.5, -15.1, 3.1, 1.5],
  [-10.5, 5.9, -10.5, -10.5, 3.1, -13.1],
  [-3.6, 5.9, -10.5, -3.6, 3.1, -13.1],
  [3.6, 5.9, -10.5, 3.6, 3.1, -13.1],
  [10.5, 5.9, -10.5, 10.5, 3.1, -13.1],
  [12.0, 5.9, -5.5, 15.1, 3.1, -5.5],
  [12.0, 5.9, 1.5, 15.1, 3.1, 1.5]
].forEach((punto) => agregarLuzFocal(punto[0], punto[1], punto[2], punto[3], punto[4], punto[5], 0xffe6b8, 8));

// Molduras arquitectónicas delgadas en las paredes
const materialMoldura = new THREE.MeshStandardMaterial({
  color: 0xc49a4a, metalness: 0.68, roughness: 0.34
});
function agregarMolduraHorizontal(x, y, z, ancho, rotacionY = 0) {
  const linea = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 0.045, 0.055), materialMoldura
  );
  linea.position.set(x, y, z);
  linea.rotation.y = rotacionY;
  escena.add(linea);
}
agregarMolduraHorizontal(0, 6.65, -14.05, 35.5);
agregarMolduraHorizontal(0, 0.38, -14.05, 35.5);
const molduraLateralSupIzq = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 35.5), materialMoldura);
molduraLateralSupIzq.position.set(-16.05, 6.65, 0);
escena.add(molduraLateralSupIzq);
const molduraLateralSupDer = molduraLateralSupIzq.clone();
molduraLateralSupDer.position.x = 16.05;
escena.add(molduraLateralSupDer);

// navegacion en primera persona 
const botonReiniciar = document.getElementById('btn-reset');
const botonRecorrido = document.getElementById('btn-tour');
const botonSiguienteEstacion = document.getElementById('btn-next-station');

let modoGuiado = false;
let indiceEstacion = 0;

function posicionarMiradaHacia(posicionCamara, posicionObjetivo) {
  camara.position.copy(posicionCamara);
  const direccion = new THREE.Vector3().subVectors(posicionObjetivo, posicionCamara).normalize();
  controles.target.copy(posicionCamara).addScaledVector(direccion, 0.01);
}

const puntosRecorrido = [
  {
    posicion: new THREE.Vector3(-1.4, 1.75, 9.8),
    mirada: new THREE.Vector3(-3.5, 1.3, 6.5),
    etiqueta: 'BIENVENIDA',
    titulo: 'Memorial Virtual: Mujeres de Afganistán',
    descripcion: 'Bienvenida al recorrido. Usa "Siguiente Estación" para avanzar o camina en primera persona con W A S D y arrastra el ratón para mirar alrededor.'
  },
  {
    posicion: new THREE.Vector3(-4.8, 1.75, 1.8),
    mirada: new THREE.Vector3(-8.5, 1.5, -2.0),
    etiqueta: 'ESTACIÓN 1 • EDUCACIÓN',
    titulo: 'Aulas Cerradas, Mentes Libres',
    descripcion: 'Representación del bloqueo al derecho a la educación secundaria y universitaria para millones de jóvenes afganas.'
  },
  {
    posicion: new THREE.Vector3(0, 1.75, -3.2),
    mirada: new THREE.Vector3(0, 1.6, -7.5),
    etiqueta: 'ESTACIÓN 2 • EXPRESIÓN',
    titulo: 'La Voz Femenina en el Espacio Público',
    descripcion: 'Homenaje a las poetas, periodistas y artistas cuya voz intenta ser silenciada en la vida pública.'
  },
  {
    posicion: new THREE.Vector3(4.8, 1.75, 1.8),
    mirada: new THREE.Vector3(8.5, 1.6, -2.0),
    etiqueta: 'ESTACIÓN 3 • LIBERTAD',
    titulo: 'El Vuelo Hacia el Futuro',
    descripcion: 'Símbolo de resiliencia frente a las restricciones de libre tránsito y acceso a espacios públicos.'
  }
];

botonReiniciar.addEventListener('click', () => {
  modoGuiado = false;
  botonSiguienteEstacion.classList.add('hidden');
  ocultarTarjeta();
  posicionarMiradaHacia(new THREE.Vector3(0, 1.75, 12.5), new THREE.Vector3(0, 1.6, -2));
});

botonRecorrido.addEventListener('click', () => {
  modoGuiado = true;
  indiceEstacion = 0;
  botonSiguienteEstacion.classList.remove('hidden');
  mostrarTarjeta(puntosRecorrido[0].etiqueta, puntosRecorrido[0].titulo, puntosRecorrido[0].descripcion);
});

botonSiguienteEstacion.addEventListener('click', () => {
  indiceEstacion = (indiceEstacion + 1) % puntosRecorrido.length;
  const estacion = puntosRecorrido[indiceEstacion];
  mostrarTarjeta(estacion.etiqueta, estacion.titulo, estacion.descripcion);
});

controles.addEventListener('start', () => {
  modoGuiado = false;
});

const teclas = {
  w: false, a: false, s: false, d: false,
  arrowup: false, arrowdown: false, arrowleft: false, arrowright: false
};

document.addEventListener('keydown', (evento) => {
  const tecla = evento.key.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(teclas, tecla)) {
    teclas[tecla] = true;
    modoGuiado = false;
    botonSiguienteEstacion.classList.add('hidden');
  }
});

document.addEventListener('keyup', (evento) => {
  const tecla = evento.key.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(teclas, tecla)) {
    teclas[tecla] = false;
  }
});

window.addEventListener('wheel', (evento) => {
  modoGuiado = false;
  botonSiguienteEstacion.classList.add('hidden');
  const adelante = new THREE.Vector3();
  camara.getWorldDirection(adelante);
  adelante.y = 0;
  adelante.normalize();

  const paso = evento.deltaY * -0.006;
  const nuevaPosicion = camara.position.clone().addScaledVector(adelante, paso);
  nuevaPosicion.x = THREE.MathUtils.clamp(nuevaPosicion.x, -13.8, 13.8);
  nuevaPosicion.z = THREE.MathUtils.clamp(nuevaPosicion.z, -11.8, 15.5);

  const diferenciaMovimiento = new THREE.Vector3().subVectors(nuevaPosicion, camara.position);
  camara.position.copy(nuevaPosicion);
  controles.target.add(diferenciaMovimiento);
});

// interacción con objetos 3D
const lanzadorRayos = new THREE.Raycaster();
const raton = new THREE.Vector2();
const tarjetaInfo = document.getElementById('info-card');
const tarjetaEtiqueta = document.getElementById('card-badge');
const tarjetaTitulo = document.getElementById('card-title');
const tarjetaDescripcion = document.getElementById('card-desc');

function mostrarTarjeta(etiqueta, titulo, descripcion) {
  tarjetaEtiqueta.textContent = etiqueta;
  tarjetaTitulo.textContent = titulo;
  tarjetaDescripcion.textContent = descripcion;
  tarjetaInfo.classList.remove('hidden');
}

function ocultarTarjeta() {
  tarjetaInfo.classList.add('hidden');
}

document.getElementById('btn-close-card').addEventListener('click', ocultarTarjeta);

let posicionPresionado = { x: 0, y: 0 };
window.addEventListener('pointerdown', (evento) => {
  posicionPresionado.x = evento.clientX;
  posicionPresionado.y = evento.clientY;
});

window.addEventListener('pointerup', (evento) => {
  if (evento.target.tagName === 'BUTTON') return;

  const distancia = Math.hypot(evento.clientX - posicionPresionado.x, evento.clientY - posicionPresionado.y);
  if (distancia > 5) return;

  raton.x = (evento.clientX / window.innerWidth) * 2 - 1;
  raton.y = -(evento.clientY / window.innerHeight) * 2 + 1;

  lanzadorRayos.setFromCamera(raton, camara);
  const intersecciones = lanzadorRayos.intersectObjects(objetosInteractivos, false);

  if (intersecciones.length > 0) {
    const datos = intersecciones[0].object.userData;
    if (datos && datos.titulo) {
      mostrarTarjeta(datos.etiqueta, datos.titulo, datos.descripcion);
    }
  }
});

//
window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight;
  camara.updateProjectionMatrix();
  renderizador.setSize(window.innerWidth, window.innerHeight);
});

const reloj = new THREE.Clock();
const vectorAdelante = new THREE.Vector3();
const vectorDerecha = new THREE.Vector3();
const objetivoDeseado = new THREE.Vector3();

function animar() {
  requestAnimationFrame(animar);
  const delta = reloj.getDelta();
  const tiempoTranscurrido = reloj.getElapsedTime();

  if (mezclador) mezclador.update(delta);

  // Animaciones continuas de las 3 estaciones
  esferaConocimiento.position.y = 2.05 + Math.sin(tiempoTranscurrido * 2.5) * 0.12;
  aroJaula1.rotation.y = tiempoTranscurrido * 0.8;
  aroJaula1.rotation.z = Math.sin(tiempoTranscurrido) * 0.3;
  aroJaula2.rotation.x = Math.PI / 2 + tiempoTranscurrido * 0.6;

  ondas.forEach((onda, indice) => {
    const escala = 1 + Math.sin(tiempoTranscurrido * 2 - indice * 0.8) * 0.05;
    onda.scale.set(escala, escala, 1);
  });

  contenedorAve.position.y = 2.1 + Math.sin(tiempoTranscurrido * 2.0) * 0.15;

  // Navegación en primera persona
  if (modoGuiado) {
    const destino = puntosRecorrido[indiceEstacion];
    camara.position.lerp(destino.posicion, 0.045);

    const direccion = new THREE.Vector3().subVectors(destino.mirada, camara.position).normalize();
    objetivoDeseado.copy(camara.position).addScaledVector(direccion, 0.01);
    controles.target.lerp(objetivoDeseado, 0.08);
  } else {
    const velocidad = 6.5 * delta;
    camara.getWorldDirection(vectorAdelante);
    vectorAdelante.y = 0;
    vectorAdelante.normalize();
    vectorDerecha.crossVectors(vectorAdelante, camara.up).normalize();

    const movimiento = new THREE.Vector3();
    if (teclas.w || teclas.arrowup) movimiento.addScaledVector(vectorAdelante, velocidad);
    if (teclas.s || teclas.arrowdown) movimiento.addScaledVector(vectorAdelante, -velocidad);
    if (teclas.d || teclas.arrowright) movimiento.addScaledVector(vectorDerecha, velocidad);
    if (teclas.a || teclas.arrowleft) movimiento.addScaledVector(vectorDerecha, -velocidad);

    if (movimiento.lengthSq() > 0) {
      const nuevaPosicion = camara.position.clone().add(movimiento);
      nuevaPosicion.x = THREE.MathUtils.clamp(nuevaPosicion.x, -13.8, 13.8);
      nuevaPosicion.z = THREE.MathUtils.clamp(nuevaPosicion.z, -11.8, 15.5);

      const diferenciaReal = new THREE.Vector3().subVectors(nuevaPosicion, camara.position);
      camara.position.copy(nuevaPosicion);
      controles.target.add(diferenciaReal);
    }
  }

  controles.update();
  renderizador.render(escena, camara);
}

animar();
