// A bomba viva (Three.js): respira, olha para o aluno da vez, pisca, o pavio queima com o tempo,
// fica vermelha e treme no fim, pula quando alguém acerta e explode quando o tempo acaba.
// Leve para Chromebook: canvas pequeno, dpr até 1.5, poucas malhas e partículas.
import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3,
  CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PMREMGenerator, PointLight, Points, PointsMaterial, RingGeometry, Scene, SphereGeometry, Sprite,
  SpriteMaterial, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer, type Material,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutBack = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const easeOut = (k: number) => 1 - (1 - k) ** 3;

function texturaBrilho() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

interface Nuvem {
  pts: Points;
  pos: Float32Array;
  vel: Float32Array;
  vida: Float32Array; // segundos restantes (<= 0 = apagada)
  mat: PointsMaterial;
}

function nuvem(n: number, tamanho: number, cor: string, tex: CanvasTexture, cores = false): Nuvem {
  const geo = new BufferGeometry();
  const pos = new Float32Array(n * 3).fill(999);
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  if (cores) geo.setAttribute('color', new BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const mat = new PointsMaterial({
    size: tamanho, color: cor, map: tex, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexColors: cores,
  });
  const pts = new Points(geo, mat);
  pts.frustumCulled = false;
  return { pts, pos, vel: new Float32Array(n * 3), vida: new Float32Array(n), mat };
}

export class BombaCena {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(30, 1, 0.1, 60);
  private raiz = new Group(); // flutua e pula
  private giro = new Group(); // gira no acerto, treme no erro, nasce depois da explosão
  private corpo = new Group(); // olha para o aluno, respira
  private matCorpo: MeshStandardMaterial;
  private olhos: { grupo: Group; pupila: Group }[] = [];
  private boca: Mesh;
  private pavio: Mesh;
  private curva: CatmullRomCurve3;
  private pavioTotal: number;
  private ponta = new Group();
  private luzPonta: PointLight;
  private faisca: Sprite;
  private brilho: Sprite;
  private flash: PointLight;
  private onda: Mesh;
  private chispas: Nuvem;
  private estilhacos: Nuvem;
  private tex = texturaBrilho();
  private pmrem: PMREMGenerator;
  private olharPara = { x: 0, y: -0.2 };
  private fracao: () => number = () => 1;
  private t = 0;
  private antes = performance.now();
  private raf = 0;
  private piscaEm = 1.5;
  private piscando = -1;
  private pulo = -1;
  private erro = -1;
  private explosao = -1;
  private nasce = -1;
  aoQuadro?: (fracao: number) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.setClearColor(0x000000, 0);
    this.pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    this.camera.position.set(0, 0.32, 7.4);
    this.camera.lookAt(0, 0.28, 0);

    this.scene.add(new AmbientLight(0xffffff, 0.35));
    const chave = new DirectionalLight(0xffffff, 2.1);
    chave.position.set(3, 4, 5);
    const contra = new DirectionalLight(0x7aa2ff, 2.2);
    contra.position.set(-4, 2.5, -3);
    this.scene.add(chave, contra);

    // Brilho atrás da bomba (azul calmo → vermelho no fim)
    this.brilho = new Sprite(new SpriteMaterial({ map: this.tex, color: 0x5b7cff, transparent: true, opacity: 0.3, depthWrite: false, blending: AdditiveBlending }));
    this.brilho.scale.setScalar(4.2);
    this.brilho.position.set(0, 0.1, -1.2);
    this.scene.add(this.brilho);

    this.scene.add(this.raiz);
    this.raiz.add(this.giro);
    this.giro.add(this.corpo);

    // Corpo
    this.matCorpo = new MeshStandardMaterial({ color: 0x262b38, roughness: 0.3, metalness: 0.3, envMapIntensity: 0.75 });
    this.corpo.add(new Mesh(new SphereGeometry(1, 48, 32), this.matCorpo));

    // Tampa metálica + aro
    const metal = new MeshStandardMaterial({ color: 0x9aa4b6, roughness: 0.28, metalness: 0.9 });
    const tampa = new Mesh(new CylinderGeometry(0.32, 0.36, 0.3, 32), metal);
    tampa.position.y = 0.98;
    const aro = new Mesh(new TorusGeometry(0.3, 0.05, 12, 32), metal);
    aro.rotation.x = Math.PI / 2;
    aro.position.y = 1.13;
    this.corpo.add(tampa, aro);

    // Pavio (queima conforme o tempo passa)
    this.curva = new CatmullRomCurve3([
      new Vector3(0, 1.08, 0), new Vector3(0.04, 1.38, 0.02), new Vector3(0.22, 1.6, 0.06),
      new Vector3(0.48, 1.68, 0.02), new Vector3(0.68, 1.56, -0.04),
    ]);
    const tubo = new TubeGeometry(this.curva, 64, 0.05, 8, false);
    this.pavioTotal = tubo.index!.count;
    this.pavio = new Mesh(tubo, new MeshStandardMaterial({ color: 0xd9c49b, roughness: 0.95 }));
    this.corpo.add(this.pavio);

    // Faísca na ponta do pavio
    this.faisca = new Sprite(new SpriteMaterial({ map: this.tex, color: 0xffc860, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    this.faisca.scale.setScalar(0.6);
    this.luzPonta = new PointLight(0xff9a3c, 3, 4);
    this.ponta.add(this.faisca, this.luzPonta);
    this.corpo.add(this.ponta);

    // Rosto: olhos (com pupila que acompanha o aluno da vez), bochechas e boca
    const branco = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0 });
    const preto = new MeshStandardMaterial({ color: 0x0a0c12, roughness: 0.15, metalness: 0.1 });
    const reflexo = new MeshBasicMaterial({ color: 0xffffff });
    for (const lado of [-1, 1]) {
      const p = new Vector3(0.33 * lado, 0.2, 0).setZ(Math.sqrt(1 - 0.33 ** 2 - 0.2 ** 2));
      const grupo = new Group();
      grupo.position.copy(p.clone().multiplyScalar(0.97));
      grupo.lookAt(p.clone().multiplyScalar(3));
      const bola = new Mesh(new SphereGeometry(0.2, 24, 16), branco);
      bola.scale.set(1, 1.18, 0.5);
      const pupila = new Group();
      const iris = new Mesh(new SphereGeometry(0.105, 16, 12), preto);
      iris.scale.z = 0.5;
      const brilhoOlho = new Mesh(new SphereGeometry(0.032, 8, 6), reflexo);
      brilhoOlho.position.set(0.035, 0.04, 0.05);
      pupila.add(iris, brilhoOlho);
      pupila.position.z = 0.075;
      grupo.add(bola, pupila);
      this.corpo.add(grupo);
      this.olhos.push({ grupo, pupila });

      const bochecha = new Mesh(new CircleGeometry(0.1, 20), new MeshBasicMaterial({ color: 0xff6f91, transparent: true, opacity: 0.45 }));
      const pb = new Vector3(0.56 * lado, -0.06, 0).setZ(Math.sqrt(1 - 0.56 ** 2 - 0.06 ** 2));
      bochecha.position.copy(pb.clone().multiplyScalar(1.005));
      bochecha.lookAt(pb.clone().multiplyScalar(3));
      this.corpo.add(bochecha);
    }
    this.boca = new Mesh(new TorusGeometry(0.12, 0.026, 8, 20, Math.PI), new MeshBasicMaterial({ color: 0xff7a8a }));
    this.boca.position.set(0, -0.14, 0.99);
    this.boca.rotation.z = Math.PI;
    this.corpo.add(this.boca);

    // Explosão
    this.chispas = nuvem(46, 0.09, '#ffd27a', this.tex);
    this.estilhacos = nuvem(170, 0.28, '#ffffff', this.tex, true);
    this.scene.add(this.chispas.pts, this.estilhacos.pts);
    this.onda = new Mesh(new RingGeometry(0.85, 1, 64), new MeshBasicMaterial({
      color: 0xffd08a, transparent: true, opacity: 0, side: DoubleSide, blending: AdditiveBlending, depthWrite: false,
    }));
    this.onda.visible = false;
    this.scene.add(this.onda);
    this.flash = new PointLight(0xffb060, 0, 12);
    this.flash.position.set(0, 0.2, 1.5);
    this.scene.add(this.flash);

    this.raf = requestAnimationFrame(this.quadro);
  }

  tamanho(w: number, h: number) {
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setFracao(fn: () => number) {
    this.fracao = fn;
  }

  /** Direção do aluno da vez na tela (radianos; 0 = direita, positivo = para baixo). null = olha para a turma. */
  olhar(angulo: number | null) {
    this.olharPara = angulo === null ? { x: 0, y: -0.2 } : { x: Math.cos(angulo), y: -Math.sin(angulo) };
  }

  acertou() {
    this.pulo = this.t;
  }

  errou() {
    this.erro = this.t;
  }

  explodir() {
    this.explosao = this.t;
    this.nasce = -1;
    this.giro.visible = false;
    const e = this.estilhacos;
    const cores = e.pts.geometry.getAttribute('color') as BufferAttribute;
    const paleta = [new Color('#fff3c4'), new Color('#ffb020'), new Color('#ff5a1f'), new Color('#ff2e4d'), new Color('#7d8597')];
    for (let i = 0; i < e.vida.length; i++) {
      const v = new Vector3(Math.random() - 0.5, Math.random() - 0.35, Math.random() - 0.5).normalize().multiplyScalar(1.2 + Math.random() * 2.6);
      e.pos.set([v.x * 0.15, v.y * 0.15 + 0.1, v.z * 0.15], i * 3);
      e.vel.set([v.x, v.y, v.z], i * 3);
      e.vida[i] = 0.55 + Math.random() * 0.7;
      const c = paleta[Math.floor(Math.random() * paleta.length)];
      cores.setXYZ(i, c.r, c.g, c.b);
    }
    cores.needsUpdate = true;
    this.onda.visible = true;
  }

  destruir() {
    cancelAnimationFrame(this.raf);
    this.scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose();
      const mat = m.material as Material | Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.tex.dispose();
    this.scene.environment?.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }

  private soltarChispas(dt: number, onde: Vector3, ativa: boolean) {
    const c = this.chispas;
    let novas = ativa ? Math.ceil(dt * 70) : 0;
    for (let i = 0; i < c.vida.length; i++) {
      if (c.vida[i] > 0) {
        c.vida[i] -= dt;
        c.vel[i * 3 + 1] -= 3.5 * dt;
        for (let k = 0; k < 3; k++) c.pos[i * 3 + k] += c.vel[i * 3 + k] * dt;
        if (c.vida[i] <= 0) c.pos[i * 3 + 1] = 999;
      } else if (novas > 0) {
        novas--;
        c.vida[i] = 0.2 + Math.random() * 0.35;
        c.pos.set([onde.x, onde.y, onde.z], i * 3);
        c.vel.set([(Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 1.3, (Math.random() - 0.5) * 1.6], i * 3);
      }
    }
    c.pts.geometry.getAttribute('position').needsUpdate = true;
  }

  private quadro = (agora: number) => {
    this.raf = requestAnimationFrame(this.quadro);
    if (document.hidden) return;
    const dt = Math.min(0.05, (agora - this.antes) / 1000);
    this.antes = agora;
    this.t += dt;
    const t = this.t;
    const calmo = reduzido();
    const frac = clamp(this.fracao());
    const u = 1 - frac; // urgência
    this.aoQuadro?.(frac);

    // Respira (mais rápido e mais forte quando o tempo acaba)
    const freq = 1.3 + 6.5 * u * u;
    const amp = calmo ? 0 : 0.016 + 0.05 * u * u;
    const s = 1 + Math.sin(t * freq * Math.PI) * amp;
    this.corpo.scale.set(s, 1 / s, s);
    this.raiz.position.y = calmo ? 0 : Math.sin(t * 1.7) * 0.06;

    // Olha para o aluno da vez
    const ry = this.olharPara.x * 0.5;
    const rx = -this.olharPara.y * 0.32;
    const k = clamp(dt * 5);
    this.corpo.rotation.y += (ry - this.corpo.rotation.y) * k;
    this.corpo.rotation.x += (rx - this.corpo.rotation.x) * k;
    for (const o of this.olhos) {
      o.pupila.position.x += (this.olharPara.x * 0.075 - o.pupila.position.x) * k * 1.6;
      o.pupila.position.y += (this.olharPara.y * 0.075 - o.pupila.position.y) * k * 1.6;
    }

    // Pisca de vez em quando; arregala os olhos no fim
    if (t > this.piscaEm) {
      this.piscando = t;
      this.piscaEm = t + 2.2 + Math.random() * 3;
    }
    const pk = this.piscando >= 0 ? (t - this.piscando) / 0.16 : 1;
    const piscada = pk < 1 ? Math.abs(Math.cos(pk * Math.PI)) * 0.9 + 0.1 : 1;
    const susto = 1 + 0.18 * u * u;
    for (const o of this.olhos) o.grupo.scale.set(susto, susto * piscada, susto);
    this.boca.rotation.z = u > 0.62 ? 0 : Math.PI;
    this.boca.scale.setScalar(u > 0.62 ? 0.8 : 1);

    // Tremedeira nos últimos 30%
    const treme = !calmo && u > 0.7 ? (u - 0.7) / 0.3 : 0;
    this.corpo.position.x = (Math.random() - 0.5) * 0.06 * treme;
    this.corpo.position.y = (Math.random() - 0.5) * 0.04 * treme;

    // Vermelho pulsando
    const pulso = 0.6 + 0.4 * Math.sin(t * freq * Math.PI);
    this.matCorpo.emissive.setRGB(0.6 * u * u * pulso, 0.03 * u, 0.02 * u);
    (this.brilho.material as SpriteMaterial).color.setRGB(0.36 + 0.64 * u, 0.48 - 0.3 * u, 1 - 0.78 * u);
    (this.brilho.material as SpriteMaterial).opacity = this.giro.visible ? 0.22 + 0.3 * u * pulso : 0;

    // Pavio queima
    const resta = 0.12 + 0.88 * frac;
    const passo = 8 * 6;
    this.pavio.geometry.setDrawRange(0, Math.max(passo, Math.round((this.pavioTotal * resta) / passo) * passo));
    this.ponta.position.copy(this.curva.getPointAt(resta));
    const tremula = 0.8 + Math.random() * 0.4;
    this.faisca.scale.setScalar(0.5 * tremula * (1 + u * 0.5));
    this.luzPonta.intensity = 2.4 * tremula;
    const pontaMundo = this.ponta.getWorldPosition(new Vector3());
    this.soltarChispas(dt, pontaMundo, this.giro.visible);

    // Acerto: pula e dá uma volta
    this.giro.position.set(0, 0, 0);
    this.giro.rotation.y = 0;
    if (this.pulo >= 0) {
      const kp = (t - this.pulo) / 0.6;
      if (kp < 1) {
        this.raiz.position.y += Math.sin(kp * Math.PI) * (calmo ? 0.1 : 0.5);
        if (!calmo) this.giro.rotation.y = easeOut(kp) * Math.PI * 2;
      } else this.pulo = -1;
    }
    // Erro: balança para os lados
    if (this.erro >= 0) {
      const ke = (t - this.erro) / 0.42;
      if (ke < 1) this.giro.position.x = Math.sin(ke * Math.PI * 6) * 0.14 * (1 - ke);
      else this.erro = -1;
    }

    // Explosão: estilhaços, onda, clarão; depois a bomba nova nasce
    if (this.explosao >= 0) {
      const ke = t - this.explosao;
      const e = this.estilhacos;
      for (let i = 0; i < e.vida.length; i++) {
        if (e.vida[i] <= 0) continue;
        e.vida[i] -= dt;
        for (let a = 0; a < 3; a++) {
          e.vel[i * 3 + a] *= 1 - 2.6 * dt; // para antes da borda do canvas
          e.pos[i * 3 + a] += e.vel[i * 3 + a] * dt;
        }
        e.vel[i * 3 + 1] -= 1.2 * dt;
        if (e.vida[i] <= 0) e.pos[i * 3 + 1] = 999;
      }
      e.pts.geometry.getAttribute('position').needsUpdate = true;
      e.mat.opacity = clamp(1.2 - ke);
      // A onda some antes de chegar à borda do canvas (senão aparece um quadrado).
      this.onda.scale.setScalar(1 + ke * 2.2);
      (this.onda.material as MeshBasicMaterial).opacity = clamp(0.9 - ke * 2.2);
      this.flash.intensity = Math.max(0, 40 * (1 - ke / 0.35));
      if (ke > 1.15 && this.nasce < 0) {
        this.nasce = t;
        this.giro.visible = true;
      }
      if (ke > 1.6) {
        this.explosao = -1;
        this.onda.visible = false;
        this.flash.intensity = 0;
      }
    }
    if (this.nasce >= 0) {
      const kn = (t - this.nasce) / 0.55;
      this.giro.scale.setScalar(kn < 1 ? Math.max(0.01, easeOutBack(clamp(kn))) : 1);
      if (kn >= 1) this.nasce = -1;
    } else if (this.giro.visible) this.giro.scale.setScalar(1);

    this.renderer.render(this.scene, this.camera);
  };
}
