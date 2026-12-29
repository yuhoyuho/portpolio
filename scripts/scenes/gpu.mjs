// Runs inside the page: compiles the passes, bakes the textures, accumulates samples in tiles.
// Windows resets the GPU when one draw takes about two seconds, so tiles are resized on the fly
// to stay near 120 ms each. Returns the graded picture as a base64 PNG.
export async function gpu({ common, post, passes, width, height, spp }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const gl = canvas.getContext('webgl2', { powerPreference: 'high-performance', preserveDrawingBuffer: true, antialias: false });
  for (const name of ['EXT_color_buffer_float', 'OES_texture_float_linear', 'EXT_float_blend']) {
    if (!gl.getExtension(name)) throw new Error(`${name} is not available`);
  }
  const formats = { rgba8: gl.RGBA8, rgba16f: gl.RGBA16F, rgba32f: gl.RGBA32F, r32f: gl.R32F };
  const baked = [];
  gl.bindVertexArray(gl.createVertexArray());

  function compile(name, code, hasVertexStage) {
    const samplers = baked.map((t) => `uniform highp ${t.depth ? 'sampler3D' : 'sampler2D'} ${t.name};`).join('\n');
    const program = gl.createProgram();
    for (const [stage, define] of [[gl.VERTEX_SHADER, 'VERTEX'], [gl.FRAGMENT_SHADER, 'FRAGMENT']]) {
      const plain = define === 'VERTEX' && !hasVertexStage;
      const body = plain
        ? 'void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }'
        : `${samplers}\n${common}\n#line 1\n${code}`;
      const shader = gl.createShader(stage);
      gl.shaderSource(shader, `#version 300 es\n#define ${define}\nprecision highp float;\nprecision highp int;\n${body}`);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`${name} ${define}: ${gl.getShaderInfoLog(shader)}`);
      gl.attachShader(program, shader);
    }
    const start = performance.now();
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`${name}: ${gl.getProgramInfoLog(program)}`);
    if (performance.now() - start > 3000) console.log(`${name} compiled in ${((performance.now() - start) / 1000).toFixed(1)} s`);
    return program;
  }

  function texture({ size: [w, h, depth], format, repeat }, levels = 1) {
    const target = depth ? gl.TEXTURE_3D : gl.TEXTURE_2D;
    const handle = gl.createTexture();
    gl.bindTexture(target, handle);
    if (depth) gl.texStorage3D(target, levels, formats[format], w, h, depth);
    else gl.texStorage2D(target, levels, formats[format], w, h);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) {
      gl.texParameteri(target, axis, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    }
    return { handle, target, depth };
  }

  function bind(program, values, extra = {}) {
    gl.useProgram(program);
    const at = (name) => gl.getUniformLocation(program, name);
    const textures = [...baked, ...Object.entries(extra).map(([name, t]) => ({ ...t, name }))];
    textures.forEach((t, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(t.target, t.handle);
      gl.uniform1i(at(t.name), unit);
    });
    gl.activeTexture(gl.TEXTURE0 + 15);
    for (const [name, value] of Object.entries(values)) {
      if (Array.isArray(value)) gl.uniform2f(at(name), ...value);
      else if (name.startsWith('i')) gl.uniform1i(at(name), value);
      else gl.uniform1f(at(name), value);
    }
  }

  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  const attach = (t, layer = 0) => {
    if (t.depth) gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t.handle, 0, layer);
    else gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.handle, 0);
  };
  const pixel = new Float32Array(4);
  const byte = new Uint8Array(4);
  const wait = (isFloat) => gl.readPixels(0, 0, 1, 1, gl.RGBA, isFloat ? gl.FLOAT : gl.UNSIGNED_BYTE, isFloat ? pixel : byte);

  for (const pass of passes.slice(0, -1)) {
    const start = performance.now();
    const [w, h, depth = 1] = pass.size;
    const program = compile(pass.name, pass.code, Boolean(pass.verts));
    const levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
    let target = texture(pass, levels);
    let previous = pass.iterate ? texture(pass, levels) : null;
    gl.viewport(0, 0, w, h);
    for (let i = 0; i < (pass.iterate ?? 1); i++) {
      if (previous) [target, previous] = [previous, target];
      for (let layer = 0; layer < depth; layer++) {
        attach(target, layer);
        bind(program, { resolution: [w, h], layer: (layer + 0.5) / depth, iFrame: i }, previous ? { previous } : {});
        if (pass.verts) {
          const zbuffer = gl.createRenderbuffer();
          gl.bindRenderbuffer(gl.RENDERBUFFER, zbuffer);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, zbuffer);
          gl.enable(gl.DEPTH_TEST);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          for (let first = 0; first < pass.verts; first += 300000) gl.drawArrays(gl.TRIANGLES, first, Math.min(300000, pass.verts - first));
          gl.disable(gl.DEPTH_TEST);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null);
          gl.deleteRenderbuffer(zbuffer);
        } else gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (i % 16 === 0) wait(pass.format !== 'rgba8');
    }
    wait(pass.format !== 'rgba8');
    gl.bindTexture(target.target, target.handle);
    gl.generateMipmap(target.target);
    baked.push({ ...target, name: pass.name });
    console.log(`${pass.name}: ${(performance.now() - start).toFixed(0)} ms`);
  }

  const main = passes.at(-1);
  const program = compile(main.name, main.code);
  const picture = texture({ size: [width, height], format: 'rgba32f' }, Math.floor(Math.log2(width)) + 1);
  attach(picture);
  gl.viewport(0, 0, width, height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.SCISSOR_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  let tile = 64;
  const begin = performance.now();
  for (let sample = 0; sample < spp; sample++) {
    bind(program, { resolution: [width, height], iFrame: sample });
    let slowest = 1;
    for (let y = 0; y < height; y += tile) {
      for (let x = 0; x < width; x += tile * 2) {
        const start = performance.now();
        gl.scissor(x, y, tile * 2, tile);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        wait(true);
        if (x || y) slowest = Math.max(slowest, performance.now() - start);
      }
    }
    if (gl.isContextLost()) throw new Error('GPU context lost');
    tile = Math.round(Math.max(16, Math.min(512, tile * Math.min(2, Math.sqrt(120 / slowest)))));
    if (sample % 16 === 15) console.log(`${sample + 1}/${spp} samples, ${((performance.now() - begin) / 1000).toFixed(0)} s, tile ${tile}`);
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.disable(gl.BLEND);
  gl.bindTexture(gl.TEXTURE_2D, picture.handle);
  gl.generateMipmap(gl.TEXTURE_2D);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const grade = compile('post', post);
  bind(grade, { resolution: [width, height], samples: spp, exposure: main.exposure ?? 1, bloom: main.bloom ?? 0.06 }, { picture });
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binary);
}
