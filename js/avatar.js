/* Avatar : vidéo détourée (couleur à gauche, transparence à droite), rendue en WebGL, lue une seule fois. */
const VS = "attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FS = "precision mediump float;varying vec2 uv;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(uv.x*.5,uv.y)).rgb;float a=texture2D(t,vec2(uv.x*.5+.5,uv.y)).r*smoothstep(0.,.1,uv.x)*smoothstep(1.,.9,uv.x)*smoothstep(1.,.97,uv.y);gl_FragColor=vec4(c*a,a);}";

export function initAvatar(avatar, canvas, still) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (reduce || !gl) { still.src = "last.webp"; return; }

  const video = document.createElement("video");
  video.src = "bitmoji-alpha.mp4";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");

  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const draw = () => {
    try {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      avatar.classList.add("live");
    } catch (e) { /* image pas encore prête : on réessaie à la frame suivante */ }
  };

  let raf = null;
  const loop = () => {
    draw();
    raf = !video.paused && !video.ended ? requestAnimationFrame(loop) : null;
  };
  const playOnce = () => {
    video.currentTime = 0;
    const p = video.play();
    if (p && p.then) p.then(() => { if (!raf) loop(); }).catch(() => {});
  };

  video.addEventListener("ended", draw);
  video.addEventListener("loadeddata", () => { draw(); setTimeout(playOnce, 600); }, { once: true });
  video.load();

  // Clic ou Entrée sur l'avatar : il refait coucou
  const replay = () => { if (video.paused || video.ended) playOnce(); };
  avatar.addEventListener("click", replay);
  avatar.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); replay(); }
  });
}
