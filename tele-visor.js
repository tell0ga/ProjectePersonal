(() => {
const canvas = document.querySelector('.crt-model');
const status = canvas.parentElement.querySelector('[role=status]');
const powerOnView = canvas.parentElement.hasAttribute('data-crt-intro');
const screenInterface = canvas.parentElement.querySelector('.crt-interface');
const powerButton = canvas.parentElement.querySelector('.tv-power');
// Inner visible CRT area, aligned to the screen opening in the current TELE atlas.
const glassCorners = [
  [-.815, 1.2383, .934], [.4314, 1.2383, .934],
  [.4314, .399, .934], [-.815, .399, .934],
];
const powerSwitch = [-.87078, .16009, .9836];
const gl = canvas.getContext('webgl2', {alpha: true, antialias: true});
const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
uniform vec3 center;
uniform vec4 rotation;
uniform vec2 fit;
uniform vec2 framing;
uniform float size;
uniform vec2 offset;
out vec3 n;
out vec2 tex;
vec3 orbit(vec3 p) {
  vec3 q = vec3(rotation.x*p.x+rotation.y*p.z,p.y,-rotation.y*p.x+rotation.x*p.z);
  return vec3(q.x,rotation.z*q.y-rotation.w*q.z,rotation.w*q.y+rotation.z*q.z);
}
void main() {
  vec3 p=orbit((position-center)/size);
  float w=1.0-p.z*.42;
  gl_Position=vec4(p.xy*fit+framing*w,-p.z*.65,w);
  n=orbit(normal);
  tex=uv+offset;
}`;
const fragment = `#version 300 es
precision mediump float;
in vec3 n;
in vec2 tex;
uniform sampler2D colorMap;
uniform bool translucent;
uniform float ignition;
out vec4 color;
void main() {
  vec4 t=texture(colorMap,tex);
  float light=.83+.17*max(0.0,dot(normalize(n),normalize(vec3(-.5,.85,.65))));
  vec3 rgb=t.rgb*light;
  if (ignition < 1.0) {
    // Glass rectangle in TEXTURA TELE.png (the glTF atlas uses top-left UVs).
    vec2 screen=(tex*vec2(440.,256.)-vec2(80.5,66.))/vec2(59.5,39.);
    vec2 corner=max(abs(screen)-vec2(.93,.94),0.);
    if (length(corner)<.07) {
      float opening=smoothstep(.29,.71,ignition);
      float halfHeight=mix(.012,1.08,opening);
      float halfWidth=mix(.035,1.16,smoothstep(.13,.46,ignition));
      float lit=(1.-smoothstep(halfHeight,halfHeight+.05,abs(screen.y)))
        *(1.-smoothstep(halfWidth,halfWidth+.07,abs(screen.x)));
      float flash=smoothstep(.13,.35,ignition)*(1.-smoothstep(.43,.93,ignition));
      rgb=mix(vec3(.018,.023,.02),rgb,lit*opening);
      rgb+=vec3(.60,.82,.69)*lit*flash;
      rgb=mix(rgb,t.rgb*light,smoothstep(.76,1.,ignition));
    }
  }
  color=vec4(rgb,translucent?t.a:1.0);
}`;

function shader(type, source) {
  const item = gl.createShader(type);
  gl.shaderSource(item, source);
  gl.compileShader(item);
  if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(item));
  return item;
}

function positionInterface(points) {
  const [a, b, c, d] = points;
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x;
  const dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  screenInterface.style.transform = `matrix3d(${[
    (b.x - a.x + g * b.x) / 320, (b.y - a.y + g * b.y) / 320, 0, g / 320,
    (d.x - a.x + h * d.x) / 224, (d.y - a.y + h * d.y) / 224, 0, h / 224,
    0, 0, 1, 0, a.x, a.y, 0, 1,
  ].join(',')})`;
}

// Split a convex polygon at an oriented edge, keeping the inside half-plane.
function clipEdge(poly, a, b) {
  const side = p => (b.x-a.x)*(p.y-a.y) - (b.y-a.y)*(p.x-a.x);
  const result = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i+1) % poly.length];
    const u = side(p), v = side(q);
    if (u >= 0) result.push(p);
    if ((u < 0) !== (v < 0)) {
      const t = u / (u-v);
      result.push({x:p.x+t*(q.x-p.x), y:p.y+t*(q.y-p.y)});
    }
  }
  return result;
}

async function loadModel() {
  if (!gl) throw Error('WebGL 2 no disponible');
  const binary = Uint8Array.from(atob(typeof conjuntoTeleDvdBase64 === 'string' ? conjuntoTeleDvdBase64 : teleModelBase64), character => character.charCodeAt(0));
  const header = new DataView(binary.buffer);
  const jsonLength = header.getUint32(12, true);
  const data = JSON.parse(new TextDecoder().decode(binary.subarray(20, 20 + jsonLength)));
  const bin = 28 + jsonLength;
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = Object.fromEntries(['center', 'rotation', 'fit', 'framing', 'size', 'offset', 'translucent', 'ignition']
    .map(name => [name, gl.getUniformLocation(program, name)]));
  const hourOutput = canvas.parentElement.querySelector('.hour-control output');
  let updateClock = () => {};
  const materials = await Promise.all(data.materials.map(async material => {
    if (material.name === 'Pantalla_Hora') {
      const face = document.createElement('canvas');
      face.width = 144;
      face.height = 56;
      const ctx = face.getContext('2d');
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      const segments = [[4,0,16,4],[20,4,4,15],[20,23,4,15],[4,38,16,4],
        [0,23,4,15],[0,4,4,15],[4,19,16,4]];
      const digits = ['012345','12','01643','01623','5612','05623','056432','012','0123456','015623'];
      let previous;
      updateClock = () => {
        const time = hourOutput?.value || '00:00';
        if (time === previous) return;
        previous = time;
        ctx.fillStyle = '#190f10';
        ctx.fillRect(0, 0, face.width, face.height);
        let x = 10;
        for (const char of time) {
          if (char === ':') {
            ctx.fillStyle = '#ff6545';
            ctx.fillRect(x, 19, 4, 4);
            ctx.fillRect(x, 32, 4, 4);
            x += 10;
            continue;
          }
          segments.forEach(([dx, dy, w, h], i) => {
            ctx.fillStyle = digits[char].includes(String(i)) ? '#ff6545' : '#34191a';
            ctx.fillRect(x + dx, 7 + dy, w, h);
          });
          x += 29;
        }
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, face);
      };
      return {texture, offset: [0, 0], blend: false};
    }
    const info = material.pbrMetallicRoughness.baseColorTexture;
    const image = data.images[data.textures[info.index].source];
    const view = data.bufferViews[image.bufferView];
    const start = bin + (view.byteOffset ?? 0);
    const bitmap = await createImageBitmap(new Blob([binary.subarray(start, start + view.byteLength)], {type: image.mimeType}));
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    bitmap.close();
    return {texture, offset: info.extensions?.KHR_texture_transform?.offset ?? [0, 0], blend: material.alphaMode === 'BLEND'};
  }));
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  const shapes = [];
  const positions = [];
  const clockTriangles = [];
  const types = {5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array};
  function read(index, width) {
    const a = data.accessors[index];
    const view = data.bufferViews[a.bufferView];
    return new types[a.componentType](binary.buffer, bin + (view.byteOffset ?? 0) + (a.byteOffset ?? 0), a.count * width);
  }
  function upload(target, values) {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, values, gl.STATIC_DRAW);
  }
  function visit(index, parent) {
    const node = data.nodes[index];
    const world = node.matrix ? parent.multiply(new DOMMatrix(node.matrix)) : parent;
    if (node.mesh !== undefined) {
      for (const part of data.meshes[node.mesh].primitives) {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        for (const [slot, key] of ['POSITION', 'NORMAL', 'TEXCOORD_0'].entries()) {
          const width = slot === 2 ? 2 : 3;
          const values = read(part.attributes[key], width).slice();
          if (slot < 2) {
            for (let i = 0; i < values.length; i += 3) {
              const p = world.transformPoint(new DOMPoint(values[i], values[i+1], values[i+2], slot === 0 ? 1 : 0));
              [p.x, p.y, p.z].forEach((value, axis) => {
                values[i + axis] = value;
                if (slot === 0) {
                  low[axis] = Math.min(low[axis], value);
                  high[axis] = Math.max(high[axis], value);
                }
              });
            }
          }
          if (slot === 0) positions.push(values);
          upload(gl.ARRAY_BUFFER, values);
          gl.vertexAttribPointer(slot, width, gl.FLOAT, false, 0, 0);
          gl.enableVertexAttribArray(slot);
        }
        const indices = read(part.indices, 1);
        if (node.name === 'Despertador') {
          const vertices = positions[positions.length - 1];
          for (let i = 0; i < indices.length; i += 3) {
            clockTriangles.push(Array.from(indices.subarray(i,i+3), id => vertices.slice(id*3,id*3+3)));
          }
        }
        upload(gl.ELEMENT_ARRAY_BUFFER, indices);
        shapes.push({vao, count: indices.length, type: data.accessors[part.indices].componentType, material: materials[part.material], television: node.name === 'TELE'});
      }
    }
    for (const child of node.children ?? []) visit(child, world);
  }
  for (const root of data.scenes[data.scene ?? 0].nodes) visit(root, new DOMMatrix());
  const center = low.map((value, axis) => (value + high[axis]) / 2);
  const size = Math.hypot(...high.map((value, axis) => value - low[axis]));
  gl.uniform3fv(uniform.center, center);
  gl.uniform1f(uniform.size, size);
  shapes.sort((a, b) => Number(a.material.blend) - Number(b.material.blend));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  // Measure the front view once so orbiting preserves the chosen zoom.
  let maxX = 0;
  let maxY = 0;
  for (const vertices of positions) {
    for (let i = 0; i < vertices.length; i += 3) {
      const z = (vertices[i + 2] - center[2]) / size;
      const divisor = size * (1 - z * .42);
      maxX = Math.max(maxX, Math.abs((vertices[i] - center[0]) / divisor));
      maxY = Math.max(maxY, Math.abs((vertices[i + 1] - center[1]) / divisor));
    }
  }
  return (turn, tilt, zoom, ignition = 1, focus = 0) => {
    updateClock();
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    const [ct, st, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
    const framingLimit = Math.min(width / maxX, height / maxY);
    const baseFit = powerOnView ? framingLimit * .88 : Math.min(2.22 * Math.min(width * .92, height * .78, 540 * ratio), framingLimit * .94);
    const normalFit = Math.min(baseFit * zoom, framingLimit * 1.55);
    let fit = normalFit;
    let frameX = 0;
    let frameY = 0;
    if (screenInterface) {
      function project(point) {
        const [x, y, z] = point.map((value, axis) => (value - center[axis]) / size);
        const q = -st * x + ct * z;
        const w = 1 - (sp * y + cp * q) * .42;
        return {x: (ct * x + st * z) / w, y: (cp * y - sp * q) / w};
      }
      const points = glassCorners.map(project);
      const xs = points.map(p => p.x);
      const ys = points.map(p => p.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      if (focus > 0) {
        const screenFit = 1.76 * Math.min(width / (maxX - minX), height / (maxY - minY));
        fit += (screenFit - fit) * focus;
        frameX = -(maxX + minX) * fit * focus / (2 * width);
        frameY = -(maxY + minY) * fit * focus / (2 * height);
      }
      // Projection uses Y-up coordinates: the glass corners wind clockwise
      // while the viewer can see the front of the screen.
      const [a, b, c] = points;
      const facing = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      const visible = facing < -1e-10 && ignition >= .68;
      screenInterface.hidden = !visible;
      const toPixels = p => ({
        x: (width * (1 + frameX) + p.x * fit) / (2 * ratio),
        y: (height * (1 - frameY) - p.y * fit) / (2 * ratio),
      });
      if (visible) {
        screenInterface.style.opacity = Math.min(1, (ignition - .68) / .32);
        positionInterface(points.map(toPixels));
        const inverse = new DOMMatrix(screenInterface.style.transform).inverse();
        const local = point => {
          const px = toPixels(project(point));
          const p = inverse.transformPoint(new DOMPoint(px.x, px.y));
          return {x:p.x/p.w, y:p.y/p.w};
        };
        const rim = [[-.818,1.2462,1],[.449,1.2462,1],[.449,.3961,1],[-.818,.3961,1]].map(local);
        let opening = [{x:0,y:0},{x:320,y:0},{x:320,y:224},{x:0,y:224}];
        rim.forEach((p,i) => { opening = clipEdge(opening,p,rim[(i+1)%4]); });
        const path = poly => poly.length ? 'M'+poly.map(p => p.x.toFixed(3)+' '+p.y.toFixed(3)).join('L')+'Z' : '';
        // Project the outer clock silhouette. Clip its hole to the opening
        // before applying one local CSS path (also works on file:// pages).
        const clockPoints = clockTriangles.flatMap(tri => tri.map(local));
        clockPoints.sort((a,b) => a.x-b.x || a.y-b.y);
        function halfHull(points) {
          const hull = [];
          for (const p of points) {
            while (hull.length >= 2) {
              const a = hull[hull.length-2], b = hull[hull.length-1];
              if ((b.x-a.x)*(p.y-a.y) > (b.y-a.y)*(p.x-a.x)) break;
              hull.pop();
            }
            hull.push(p);
          }
          hull.pop();
          return hull;
        }
        let hole = halfHull(clockPoints).concat(halfHull(clockPoints.reverse()));
        for (let i=0; hole.length && i<opening.length; i++) {
          hole = clipEdge(hole, opening[i], opening[(i+1)%opening.length]);
        }
        screenInterface.style.clipPath = opening.length
          ? 'path(evenodd, "'+path(opening)+path(hole)+'")' : 'inset(50%)';
      }
      if (powerButton) {
        const {x, y} = toPixels(project(powerSwitch));
        powerButton.hidden = ct * cp <= .46 || x < 0 || y < 0 || x > width / ratio || y > height / ratio;
        powerButton.style.left = `${x}px`;
        powerButton.style.top = `${y}px`;
      }
    }
    gl.uniform2f(uniform.fit, fit / width, fit / height);
    gl.uniform2f(uniform.framing, frameX, frameY);
    gl.uniform4f(uniform.rotation, ct, st, cp, sp);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const {vao, count, type, material, television} of shapes) {
      gl.depthMask(!material.blend);
      gl.uniform1i(uniform.translucent, Number(material.blend));
      gl.uniform2fv(uniform.offset, material.offset);
      gl.uniform1f(uniform.ignition, television ? ignition : 1);
      gl.bindTexture(gl.TEXTURE_2D, material.texture);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, count, type, 0);
    }
    return normalFit / baseFit;
  };
}

async function start() {
  const draw = await loadModel();
  let turn = powerOnView ? 0 : -.36;
  let tilt = powerOnView ? 0 : .17;
  let zoom = 1;
  let drag;
  let ignition = 1;
  let powered = true;
  let frame;
  let focus = 0;
  let focusFrame;
  let visibleZoom;
  const redraw = () => { visibleZoom = draw(turn, tilt, zoom, ignition, focus); };
  canvas.parentElement.addEventListener('crt:time', redraw);
  function finishIntro() {
    if (frame === undefined) return;
    cancelAnimationFrame(frame);
    frame = undefined;
    ignition = 1;
    redraw();
  }
  function igniteScreen() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ignition = 1;
      redraw();
      return;
    }
    ignition = 0;
    const start = performance.now();
    function lightScreen(now) {
      ignition = Math.min(1, (now - start) / 850);
      redraw();
      frame = ignition < 1 ? requestAnimationFrame(lightScreen) : undefined;
    }
    frame = requestAnimationFrame(lightScreen);
    redraw();
  }
  powerButton?.addEventListener('click', () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    powered = !powered;
    powerButton.setAttribute('aria-pressed', String(powered));
    powerButton.setAttribute('aria-label', powered ? 'Apagar televisor' : 'Encender televisor');
    if (powered) igniteScreen();
    else {
      ignition = 0;
      redraw();
    }
    canvas.parentElement.dispatchEvent(new CustomEvent('crt:power', {detail: powered}));
  });
  const setTilt = value => Math.max(-1.25, Math.min(1.25, value));
  screenInterface?.addEventListener('crt:focus', event => {
    finishIntro();
    cancelAnimationFrame(focusFrame);
    drag = undefined;
    const target = event.detail ? 1 : 0;
    const from = {focus, turn, tilt};
    const started = performance.now();
    function move(now) {
      const progress = matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 1 : Math.min(1, (now - started) / 580);
      const t = progress * progress * (3 - 2 * progress);
      focus = from.focus + (target - from.focus) * t;
      turn = from.turn * (1 - t);
      tilt = from.tilt * (1 - t);
      redraw();
      focusFrame = progress < 1 ? requestAnimationFrame(move) : undefined;
    }
    focusFrame = requestAnimationFrame(move);
  });

  const zoomTarget = document.body.contains(document.querySelector('.turntable')) ? canvas : window;
  zoomTarget.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.deltaY === 0 || focus > 0 || focusFrame !== undefined) return;
    finishIntro();
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    zoom = Math.max(.35, Math.min(4, visibleZoom * Math.exp(-event.deltaY * unit * .0015)));
    redraw();
  }, {passive: false});

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || focus > 0 || focusFrame !== undefined) return;
    finishIntro();
    drag = {x: event.clientX, y: event.clientY, turn, tilt};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    turn = drag.turn + (event.clientX - drag.x) * .009;
    tilt = setTilt(drag.tilt + (event.clientY - drag.y) * .009);
    redraw();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  canvas.addEventListener('keydown', event => {
    if (focus > 0 || focusFrame !== undefined) return;
    switch (event.key) {
      case 'ArrowLeft': turn -= .12; break;
      case 'ArrowRight': turn += .12; break;
      case 'ArrowUp': tilt = setTilt(tilt - .12); break;
      case 'ArrowDown': tilt = setTilt(tilt + .12); break;
      default: return;
    }
    finishIntro();
    event.preventDefault();
    redraw();
  });
  new ResizeObserver(redraw).observe(canvas);
  if (powerOnView) igniteScreen();
  else redraw();
  status.hidden = true;

}

start().catch(error => {
  console.error(error);
  status.textContent = 'No se pudo cargar el modelo 3D.';
});
})();
