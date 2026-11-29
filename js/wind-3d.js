/**
 * Prana Saarthi - 3D Atmospheric Wind & Vector Streamline Simulation Engine
 * True 3D perspective projection with aerodynamic fluid curl, depth-of-field, and mouse-tilt parallax.
 * Calibrated for elegant Light Theme aesthetics.
 */

class Wind3DEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;

    // 3D Camera & Perspective Parameters
    this.camera = {
      fov: 350,
      zNear: 5,
      zFar: 1200,
      posX: 0,
      posY: 0,
      posZ: 0,
      rotX: 0,
      rotY: 0,
      targetRotX: 0,
      targetRotY: 0
    };

    // Aerodynamic Streamlines & Particle System
    this.streamlineCount = 130;
    this.streamlines = [];
    this.mode = 'smog'; // 'smog' or 'clean'
    this.globalSpeed = 1.0;

    // Mouse Tracking for Parallax
    this.mouse = { x: 0, y: 0, normX: 0, normY: 0 };

    this.initStreamlines();
    this.bindEvents();
    this.animate();
  }

  initStreamlines() {
    this.streamlines = [];
    const spreadX = this.width * 1.5;
    const spreadY = this.height * 1.4;
    const spreadZ = 900;

    for (let i = 0; i < this.streamlineCount; i++) {
      this.streamlines.push(this.createStreamline(spreadX, spreadY, spreadZ));
    }
  }

  createStreamline(spreadX, spreadY, spreadZ) {
    const segmentsCount = Math.floor(Math.random() * 8) + 12; // Segmented ribbon
    const headX = (Math.random() - 0.5) * spreadX;
    const headY = (Math.random() - 0.5) * spreadY;
    const headZ = Math.random() * spreadZ + 50;

    const speed = (Math.random() * 1.8 + 1.2) * (this.mode === 'smog' ? 0.9 : 1.4);
    const waveFrequency = Math.random() * 0.008 + 0.004;
    const waveAmplitude = Math.random() * 25 + 15;
    const phaseOffset = Math.random() * Math.PI * 2;

    const points = [];
    for (let s = 0; s < segmentsCount; s++) {
      points.push({ x: headX - s * 14, y: headY, z: headZ });
    }

    return {
      points,
      speed,
      waveFrequency,
      waveAmplitude,
      phaseOffset,
      baseX: headX,
      baseY: headY,
      baseZ: headZ,
      length: segmentsCount,
      colorVariant: Math.random()
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.width = this.canvas.width = window.innerWidth;
      this.height = this.canvas.height = window.innerHeight;
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.normX = (e.clientX / this.width - 0.5) * 2;
      this.mouse.normY = (e.clientY / this.height - 0.5) * 2;

      // 3D Tilt angles based on mouse
      this.camera.targetRotY = this.mouse.normX * 0.28; // Subtle yaw
      this.camera.targetRotX = -this.mouse.normY * 0.22; // Subtle pitch
    });
  }

  setMode(mode) {
    this.mode = mode; // 'smog' or 'clean'
  }

  setWindSpeed(multiplier) {
    this.globalSpeed = Math.max(0.2, Math.min(3.0, multiplier));
  }

  // 3D to 2D Perspective Projection
  project3D(x, y, z) {
    const cosY = Math.cos(this.camera.rotY);
    const sinY = Math.sin(this.camera.rotY);
    const cosX = Math.cos(this.camera.rotX);
    const sinX = Math.sin(this.camera.rotX);

    const x1 = x * cosY - z * sinY;
    const z1 = z * cosY + x * sinY;

    const y2 = y * cosX - z1 * sinX;
    const z2 = z1 * cosX + y * sinX;

    if (z2 <= this.camera.zNear) return null;

    const scale = this.camera.fov / (this.camera.fov + z2);
    const screenX = this.width / 2 + x1 * scale;
    const screenY = this.height / 2 + y2 * scale;

    return {
      x: screenX,
      y: screenY,
      scale: scale,
      depth: z2
    };
  }

  animate() {
    this.camera.rotX += (this.camera.targetRotX - this.camera.rotX) * 0.05;
    this.camera.rotY += (this.camera.targetRotY - this.camera.rotY) * 0.05;

    this.ctx.clearRect(0, 0, this.width, this.height);

    const time = Date.now() * 0.002;
    const spreadX = this.width * 1.5;

    // Depth sorting
    this.streamlines.sort((a, b) => b.points[0].z - a.points[0].z);

    for (let i = 0; i < this.streamlines.length; i++) {
      const line = this.streamlines[i];

      line.baseX += line.speed * this.globalSpeed * 2.2;
      line.baseY += Math.sin(time + line.phaseOffset) * 0.4;
      line.baseZ += Math.cos(time * 0.7 + line.phaseOffset) * 0.3;

      if (line.baseX > spreadX / 2 + 100) {
        line.baseX = -spreadX / 2 - 100;
        line.baseY = (Math.random() - 0.5) * this.height * 1.3;
        line.baseZ = Math.random() * 850 + 50;
      }

      const headX = line.baseX;
      const headY = line.baseY + Math.sin(headX * line.waveFrequency + line.phaseOffset) * line.waveAmplitude;
      const headZ = line.baseZ + Math.cos(headX * line.waveFrequency * 0.8) * (line.waveAmplitude * 0.5);

      line.points.unshift({ x: headX, y: headY, z: headZ });
      line.points.pop();

      this.ctx.beginPath();
      let started = false;

      for (let s = 0; s < line.points.length; s++) {
        const p3d = line.points[s];
        const proj = this.project3D(p3d.x, p3d.y, p3d.z);
        if (!proj) continue;

        if (!started) {
          this.ctx.moveTo(proj.x, proj.y);
          started = true;
        } else {
          this.ctx.lineTo(proj.x, proj.y);
        }
      }

      if (started) {
        const avgDepth = line.points[0].z;
        const depthAlpha = Math.max(0.08, Math.min(0.42, 1 - (avgDepth / 950)));

        if (this.mode === 'smog') {
          // Elegant Light-Theme Smog Palette: Terracotta, Smoky Amber, Muted Slate
          if (line.colorVariant > 0.7) {
            this.ctx.strokeStyle = `rgba(225, 29, 72, ${depthAlpha * 0.55})`; // Terracotta Rose
          } else if (line.colorVariant > 0.35) {
            this.ctx.strokeStyle = `rgba(217, 119, 6, ${depthAlpha * 0.5})`; // Warm Amber
          } else {
            this.ctx.strokeStyle = `rgba(100, 116, 139, ${depthAlpha * 0.45})`; // Atmospheric Slate
          }
        } else {
          // Elegant Light-Theme Clean Palette: Sky Azure, Soft Emerald
          if (line.colorVariant > 0.5) {
            this.ctx.strokeStyle = `rgba(2, 132, 199, ${depthAlpha * 0.6})`; // Azure
          } else {
            this.ctx.strokeStyle = `rgba(5, 150, 105, ${depthAlpha * 0.55})`; // Emerald
          }
        }

        this.ctx.lineWidth = Math.max(0.9, (1 - avgDepth / 1000) * 2.5);
        this.ctx.lineCap = 'round';
        this.ctx.stroke();

        const tipProj = this.project3D(line.points[0].x, line.points[0].y, line.points[0].z);
        if (tipProj && Math.random() > 0.35) {
          this.ctx.beginPath();
          this.ctx.arc(tipProj.x, tipProj.y, Math.max(1.2, (1 - avgDepth / 1000) * 2.2), 0, Math.PI * 2);
          this.ctx.fillStyle = this.mode === 'smog' 
            ? `rgba(225, 29, 72, ${depthAlpha * 0.85})` 
            : `rgba(2, 132, 199, ${depthAlpha * 0.85})`;
          this.ctx.fill();
        }
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// Attach to window
if (typeof window !== 'undefined') {
  window.Wind3DEngine = Wind3DEngine;
}
