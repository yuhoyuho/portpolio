/**
 * Hero particle surface in raw WebGL2, no framework and no dependencies.
 *
 *   sim   damped wave equation on two ping-pong float textures; the pointer writes impulses into it
 *   glow  a coarse copy of the surface as large sprites into a small half-float target (the light around crests)
 *   main  background + glow + spotlight in one triangle, then the points, added on top
 *
 * Points are generated from gl_VertexID, so there are no vertex buffers. The same height function exists in GLSL and in
 * JS (height()), which lets the pointer hit the visible surface and lets the labels ride on it.
 */
export type WaveState = 'running' | 'paused' | 'still' | 'lost';
export type WaveHandle = {
    /** Pointer position in client coordinates. */
    setPointer(clientX: number, clientY: number): void;
    clearPointer(): void;
    /** One soft ring on the surface under a client point (keyboard focus on a label). */
    pulse(clientX: number, clientY: number): void;
    pause(): void;
    resume(): void;
    destroy(): void;
};
export type WaveOptions = {
    canvas: HTMLCanvasElement;
    /** full = simulation and pointer; light = fewer points, lower resolution, no pointer. */
    tier: 'full' | 'light';
    /** Draw a single frame at the start time and never loop. */
    still: boolean;
    /** Elements that drift with the surface below them. Only their transform is written. */
    floats?: HTMLElement[];
    onState?: (state: WaveState) => void;
};

const TAU = Math.PI * 2;
/** Every speed below is a multiple of 1/64, so time can wrap here without a visible loop point. */
const PERIOD = TAU * 64;
/** The posters are rendered at this time. */
const START = 24;
/**
 * Direction (rad), wavelength, amplitude, speed (n/64 rad/s), phase, sway.
 * The large swells sway around their phase instead of travelling, so the composition holds for as long as the page is open.
 * The small ones (sway 0) travel through and keep the surface flowing.
 */
const WAVES = [
    [.35, 7.5, 1.3, 11, 2.07, .55],
    [1.3, 3.4, .8, 15, .9, .5],
    [1.9, 5.6, .7, 13, 4.74, .5],
    [.9, 2.9, .22, -22, 2.2, 0],
    [2.5, 1.9, .1, 38, 5.1, 0],
    [.2, .95, .03, 59, .3, 0],
] as const;
const WARP = .55, WARP_K = .42;
/** Reference frames. The live view is always the object-fit: cover crop of one of these, exactly like the posters. */
const FRAMES = {
    wide: { aspect: 1.6, x: .4, y: .5, eye: [.6, 2.75, 0], yaw: .04, pitch: .2, roll: -.15, f: 1.75 },
    tall: { aspect: .65, x: .5, y: 1, eye: [2.2, 3.3, -1.4], yaw: 0, pitch: .12, roll: -.13, f: 1.5 },
};
/** World rectangle covered by the simulation: x, z, width, depth. */
const DOMAIN = [-9, .8, 18, 13.2] as const;
const SIM = [288, 212] as const;
/** Device pixel ratio cap and whether the second half of the points is drawn, best first. */
const LEVELS = { full: [[1.5, 1], [1.25, 1], [1, 1], [1, 0]], light: [[1.25, 1], [1, 1], [1, 0]] };

const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const MASK = `uniform vec2 T;
float mask(vec2 s){
float v=smoothstep(-.92,-.36,s.y)*smoothstep(1.,.62,s.y)*smoothstep(1.,.9,s.x);
return T.x>.5?v*smoothstep(-1.,-.7,s.x):v*mix(.05*smoothstep(-1.,-.7,s.x),1.,smoothstep(T.y,T.y+.56,s.x-s.y*.22));
}
`;
const QUAD = `${HEAD}void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;
const POINTS = `
uniform vec4 W[${WAVES.length}];uniform vec2 Q;uniform mat3 R;uniform vec3 E;uniform vec4 F;uniform vec4 G;uniform vec4 P;uniform vec4 U;uniform int K;
#ifdef RING
uniform vec4 B[8];
#else
uniform sampler2D S;
#endif
out vec4 c;
vec4 surf(vec2 p){
vec2 a=p.yx*${WARP_K}+Q,q=p+${WARP}*sin(a),g=vec2(0),k=${(WARP * WARP_K).toFixed(4)}*cos(a);float h=0.,r=0.;
for(int i=0;i<${WAVES.length};i++){float f=dot(q,W[i].xy)+W[i].z,x=sin(f),y=cos(f),e=W[i].w*exp(x-1.);h+=e;g+=e*y*W[i].xy;r+=e*(x-y*y)*length(W[i].xy);}
float e=mix(.38,1.,smoothstep(-5.,4.,p.x+p.y*.2))*mix(.45,1.,smoothstep(1.5,6.,p.y));
return vec4(h,g+g.yx*k.yx,r)*e;
}
vec3 wake(vec2 p){
#ifdef RING
vec3 r=vec3(0);
for(int i=0;i<8;i++){vec2 d=p-B[i].xy;float l=length(d)+1e-3,t=B[i].z,x=(l-t*1.7)*5.,e=B[i].w*exp(-t*1.5-x*x*.16)*smoothstep(0.,.25,t);r+=e*vec3(cos(x),-sin(x)*5.*d/l);}
return r;
#else
vec2 u=(p-vec2(${DOMAIN[0]},${DOMAIN[1]}))/vec2(${DOMAIN[2]},${DOMAIN[3]}),t=vec2(1.5)/vec2(textureSize(S,0));
#define H(m,n) texture(S,u+vec2(m,n)*t).x
return vec3(H(0,0),(H(1,0)-H(-1,0))*${(SIM[0] / DOMAIN[2] / 3).toFixed(4)},(H(0,1)-H(0,-1))*${(SIM[1] / DOMAIN[3] / 3).toFixed(4)});
#endif
}
vec4 rnd(int n){uvec4 v=uvec4(n,n+7919,n+104729,n+1299709)*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v^=v>>16u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;return vec4(v>>8u)/16777216.;}
void main(){
int cols=int(G.x),rows=int(G.y),h=cols*rows/2,n=gl_VertexID%h,s=gl_VertexID/h,j=n/(cols/2);
vec4 r=rnd(gl_VertexID+K*999983);
float v=(float(j)+.5+(r.y-.5)*.16)/G.y,u=(float(2*(n%(cols/2))+((j+s)&1))+.5+(r.x-.5)*.16)/G.x;
if(K==1){v=r.x;u=r.y;}
float z=mix(1.5*pow(9.5,v),1.5+12.75*v,.35);
vec2 p=vec2((u-.5)*(3.+z*1.75)+.6+z*.04,z);
vec4 a=surf(p);vec3 k=wake(p);
vec2 g=a.yz+k.yz;
vec3 w=vec3(p.x,a.x+k.x,p.y);
w.xz-=a.yz*.12+k.yz*.1;
float life=1.;
if(K==1){vec4 t=sin(U.w*floor(r*vec4(9,9,13,17)+4.)/64.+r.wzyx*6.283);w.y+=.05+r.z*r.z*1.7+t.x*.12;w.xz+=t.yz*.3;life=.55+.45*t.w;}
vec3 e=w-E,q=e*R;
if(q.z<.4){gl_Position=vec4(2,2,0,1);gl_PointSize=1.;c=vec4(0);return;}
vec2 o=q.xy*U.x/q.z,d=o-P.xy;
float near=exp(-dot(d,d)*22.);
o+=d/(length(d)+.03)*near*P.z*.055;
vec2 m=(o-F.zw)*F.xy;
vec3 N=normalize(vec3(-g.x,1,-g.y)),V=-normalize(e);
float f=dot(N,V),face=smoothstep(-.06,.12,f),rim=pow(1.-clamp(f,0.,1.),4.)*face;
float open=1.;
if(K==0)for(int i=1;i<9;i++){float t=.2*float(i)+.07*float(i*i);vec3 b=w+V*t;if(b.y>3.2)break;open=min(open,(b.y-surf(b.xz).x)/t*6.+.55);}
open=clamp(open,0.,1.);
float lit=max(dot(N,normalize(vec3(-.35,.62,-.7))),0.),top=smoothstep(.35,2.1,a.x),ridge=smoothstep(-.35,1.05,a.w+a.x*.15),fog=smoothstep(15.,6.,z)*.7+.3;
float glint=.45+.55*r.z*r.z+step(.973,r.w)*1.1;
float I=(.08+2.1*ridge*ridge+.4*lit*top+1.3*rim+abs(k.x)*1.6+max(k.x,0.)*1.6+length(k.yz)*.42)*glint*fog*face*open;
if(K==1)I=(.16+1.1*r.w*r.w*r.w)*life*fog;
float hue=clamp(.12+top*.42+smoothstep(-1.,6.,p.x)*.42+k.x*1.5+near*P.w*.25,0.,1.);
vec3 C=mix(vec3(.15,.24,1.),vec3(.54,.25,1.),hue);
C=mix(C,vec3(.8,.75,1.),clamp(rim*.3+ridge*ridge*ridge*.38+step(.973,r.w)*.3+near*P.w*.2,0.,.85));
I*=1.+near*P.w*.65;
I*=1.12/(1.+.3*I)*mask(m);
gl_Position=vec4(m,0,1);
#ifdef GLOW
gl_PointSize=min(U.y*(.34+.5/q.z),96.);
c=vec4(C*I*.02,0);
#else
float b=(K==1?.019:.021)*(.8+.4*r.y)*U.x/q.z,x=abs(1./q.z-1./U.z)*.085,l=b+x*x*9.+x*.35,y=max(l*U.y,1.7);
I*=pow(b/l,1.35)*min(1.,pow(l*U.y/1.7,2.));
if(s==1)I*=G.w;
gl_PointSize=y+1.;
c=vec4(C*I*G.z,mix(.05,.55,smoothstep(.004,.03,x))-1./y);
#endif
}`;
const DOT = `${HEAD}in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(c.rgb*smoothstep(1.,min(c.a,.8),d),1);}`;
const GLOW = `${HEAD}in vec4 c;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float a=max(1.-dot(d,d),0.);o=vec4(c.rgb*a*a*a,1);}`;
const BACK = `${HEAD}uniform sampler2D L;uniform vec4 P,F,D;${MASK}out vec4 o;
void main(){
vec2 u=gl_FragCoord.xy/D.xy,s=u*2.-1.,d=s/F.xy+F.zw-P.xy;
float r=dot(d,d),m=smoothstep(-1.,-.5,s.y)*smoothstep(1.,.6,s.y)*smoothstep(1.,.85,abs(s.x));
vec3 c=texture(L,u).rgb*D.z+vec3(.36,.27,.9)*(exp(-r*5.)*.1+exp(-r*26.)*.05)*P.w*m;
uvec2 i=uvec2(gl_FragCoord.xy);uint n=(i.x*1597334677u)^(i.y*3812015801u);n=(n^(n>>15u))*2246822519u;n^=n>>13u;
float z=(float(n>>8u)/16777216.-.5)*min(dot(c,vec3(255)),1.);
o=vec4(vec3(6,7,14)/255.+c+z/255.,1);
}`;
const STEP = `${HEAD}uniform sampler2D S;uniform vec4 A,B;uniform float R;out vec4 o;
#define T(m,n) texelFetch(S,clamp(c+ivec2(m,n),ivec2(0),e),0).x
void main(){
ivec2 c=ivec2(gl_FragCoord.xy),e=textureSize(S,0)-1;vec2 s=texelFetch(S,c,0).xy;
float n=(T(1,0)+T(-1,0)+T(0,1)+T(0,-1))*.2+(T(1,1)+T(-1,1)+T(1,-1)+T(-1,-1))*.05;
float v=(s.y+(n-s.x)*.2)*.993-s.x*.0028,h=mix(s.x,n,.012)+v;
vec2 u=gl_FragCoord.xy/vec2(e+1),w=u*vec2(${DOMAIN[2]},${DOMAIN[3]})+vec2(${DOMAIN[0]},${DOMAIN[1]}),a=A.zw-A.xy;
vec2 q=(w-A.xy-a*clamp(dot(w-A.xy,a)/max(dot(a,a),1e-6),0.,1.))/R;float g=exp(-dot(q,q));
float i=g*(dot(q,B.xy)-B.z);h+=i;v+=i*.25;
vec2 b=smoothstep(vec2(0),vec2(.07),min(u,1.-u));
o=vec4(vec2(h,v)*mix(.94,1.,b.x*b.y),0,1);
}`;

type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null };
type Target = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };

export function createWave({ canvas, tier, still, floats = [], onState }: WaveOptions): WaveHandle | null {
    const context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true });
    if (!context) return null;
    const gl = context;
    const full = tier === 'full', levels = LEVELS[tier];
    const [cols, rows] = full ? [352, 236] : [186, 140];
    const narrow = matchMedia('(max-width: 48rem)');

    // GL objects. Everything here is rebuilt after a lost context.
    let points: Program, glow: Program | null, back: Program, step: Program | null;
    let sim: Target[] = [], light: Target | null = null, parallel: { COMPLETION_STATUS_KHR: number } | null = null;
    let ready = false, shown = false, lost = false, dead = false, paused = false, raf = 0;

    // View
    let frame: typeof FRAMES.wide = FRAMES.wide, tall = 0, css = [0, 0], box = [0, 0], crop = [1, 1, 0, 0], ratio = 0, dirty = true;
    let basis: number[] = [], eye = [0, 0, 0];
    // Time and quality
    let time = START, speed = 0, last = 0, level = 0, dense = 1, slow = 0, seen = -20, good = 0;
    const failed = [0, 0, 0, 0];
    // Pointer, in frame units (y up, half height 1)
    let target: number[] | null = null, moved = false;
    const at = [0, 0], follow = [0, 0], look = [0, 0];
    let presence = 0, push = 0, awake = 0, carry = 0, hit: number[] | null = null, ringAge = 0;
    const rings = new Float32Array(32);
    let queue: { from: number[]; to: number[]; force: number[]; radius: number } | null = null;
    let anchors: { p: number[]; x: number; y: number; move: string }[] = [];

    const program = (vs: string, fs: string): Program => {
        const p = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(p, shader);
            gl.deleteShader(shader);
        }
        gl.linkProgram(p);
        const cache: Record<string, WebGLUniformLocation | null> = {};
        return { p, u: name => name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(p, name)) };
    };
    const makeTarget = (w: number, h: number, internal: number, format: number, type: number): Target | null => {
        const t = gl.createTexture(), f = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
        for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
            gl.texParameteri(gl.TEXTURE_2D, key, value);
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        if (ok) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        if (ok) return { t, f, w, h };
        gl.deleteTexture(t); gl.deleteFramebuffer(f);
        return null;
    };
    const free = (t: Target | null) => { if (t) { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); } };

    let renderable = false;
    function build() {
        ready = false;
        parallel = gl.getExtension('KHR_parallel_shader_compile');
        renderable = !!gl.getExtension('EXT_color_buffer_float');
        // 32-bit height keeps the tail of a ripple from sticking at a rounding step; it needs linear filtering.
        const float32 = renderable && !!gl.getExtension('OES_texture_float_linear');
        renderable ||= !!gl.getExtension('EXT_color_buffer_half_float');
        sim = [];
        if (full && !still && renderable)
            for (let i = 0; i < 2; i++) {
                const t = makeTarget(SIM[0], SIM[1], float32 ? gl.RG32F : gl.RG16F, gl.RG, float32 ? gl.FLOAT : gl.HALF_FLOAT);
                if (t) sim.push(t);
            }
        const define = sim.length === 2 ? '' : '#define RING\n';
        points = program(HEAD + define + MASK + POINTS, DOT);
        glow = renderable ? program(HEAD + define + '#define GLOW\n' + MASK + POINTS, GLOW) : null;
        back = program(QUAD, BACK);
        step = define ? null : program(QUAD, STEP);
        light = null;
        gl.disable(gl.DITHER);
        gl.blendFunc(gl.ONE, gl.ONE);
    }
    const linked = () => [points, glow, back, step].every(p => !p || !parallel || gl.getProgramParameter(p.p, parallel.COMPLETION_STATUS_KHR));

    /* ── The same surface and camera on the CPU ── */
    const phase = (n: number) => (time * n / 64) % TAU;
    /** Current phase of one wave. */
    const swing = ([, , , w, p, sway]: (typeof WAVES)[number]) => sway ? p + sway * Math.sin(phase(w)) : p - phase(w);
    const height = (x: number, z: number) => {
        const qx = x + WARP * Math.sin(z * WARP_K + phase(9)), qz = z + WARP * Math.sin(x * WARP_K + phase(7) + 2);
        let h = 0;
        for (const wave of WAVES) {
            const [a, l, amp] = wave;
            h += amp * Math.exp(Math.sin((qx * Math.cos(a) + qz * Math.sin(a)) * TAU / l + swing(wave)) - 1);
        }
        const smooth = (v: number) => { const s = Math.min(Math.max(v, 0), 1); return s * s * (3 - 2 * s); };
        return h * (.38 + .62 * smooth((x + z * .2 + 5) / 9)) * (.45 + .55 * smooth((z - 1.5) / 4.5));
    };
    function camera(px: number, py: number) {
        // Parallax moves the eye and turns it back, so the middle of the surface stays in place.
        const yaw = frame.yaw - px * .034, pitch = frame.pitch - py * .016, r = frame.roll;
        eye = [frame.eye[0] + px * .3, frame.eye[1] - py * .13, frame.eye[2]];
        const [sy, cy, sp, cp, sr, cr] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch), Math.sin(r), Math.cos(r)];
        const right = [cy, 0, -sy], up = [sy * sp, cp, cy * sp];
        basis = [...right.map((v, i) => v * cr + up[i] * sr), ...up.map((v, i) => v * cr - right[i] * sr), sy * cp, -sp, cy * cp];
    }
    const project = ([x, z]: number[]) => {
        const e = [x - eye[0], height(x, z) - eye[1], z - eye[2]];
        const dot = (i: number) => e[0] * basis[i] + e[1] * basis[i + 1] + e[2] * basis[i + 2];
        return [dot(0) * frame.f / dot(6), dot(3) * frame.f / dot(6)];
    };
    /** First point of the surface along the view ray, or the crest nearest to it when the ray only meets sky. */
    const pick = (x: number, y: number) => {
        const d = [0, 1, 2].map(i => basis[i] * x / frame.f + basis[3 + i] * y / frame.f + basis[6 + i]);
        let best = [0, 0], gap = 1e9, before = 0, t0 = 0;
        for (let i = 0, t = 1.7; i < 48; i++, t *= 1.046) {
            const wx = eye[0] + d[0] * t, wz = eye[2] + d[2] * t, over = eye[1] + d[1] * t - height(wx, wz);
            if (over < 0) {
                const s = i ? t0 + (t - t0) * before / (before - over) : t;
                return [eye[0] + d[0] * s, eye[2] + d[2] * s, s];
            }
            if (over / t < gap) { gap = over / t; best = [wx, wz, t]; }
            before = over; t0 = t;
        }
        return best;
    };
    const toFrame = (clientX: number, clientY: number) => {
        const r = canvas.getBoundingClientRect();
        return [((clientX - r.left) / r.width * 2 - 1) / crop[0] + crop[2], (1 - (clientY - r.top) / r.height * 2) / crop[1] + crop[3]];
    };

    /** Layout is read only when something changed: a new size, pixel ratio or quality level. */
    function resize() {
        if (!dirty && ratio === devicePixelRatio) return true;
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return false;
        dirty = false;
        ratio = devicePixelRatio;
        const scale = Math.min(ratio, levels[level][0]), changed = w !== css[0] || h !== css[1];
        css = [w, h]; box = [Math.round(w * scale), Math.round(h * scale)];
        if (canvas.width !== box[0]) canvas.width = box[0];
        if (canvas.height !== box[1]) canvas.height = box[1];
        if (!changed) return true;
        tall = narrow.matches ? 1 : 0;
        frame = tall ? FRAMES.tall : FRAMES.wide;
        const a = w / h, A = frame.aspect;
        crop = a > A ? [1 / A, a / A, 0, (1 - A / a) * (1 - 2 * frame.y)] : [1 / a, 1, (A - a) * (2 * frame.x - 1), 0];
        if (renderable) { free(light); light = makeTarget(Math.ceil(w / 6), Math.ceil(h / 6), gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT); }
        anchors = [];
        if (tall) for (const el of floats) el.style.transform = '';
        return true;
    }

    /* ── Per frame ── */
    function interact(dt: number) {
        const ease = (rate: number) => 1 - Math.exp(-rate * dt);
        presence += ((target ? 1 : 0) - presence) * ease(target ? 5 : 2.6);
        const from = [...at];
        let v = 0;
        if (target) {
            if (!moved) { at[0] = from[0] = target[0]; at[1] = from[1] = target[1]; if (presence < .05) { follow[0] = at[0]; follow[1] = at[1]; } moved = true; hit = null; }
            for (const i of [0, 1]) { at[i] += (target[i] - at[i]) * ease(26); follow[i] += (at[i] - follow[i]) * ease(9); }
            v = Math.hypot(at[0] - from[0], at[1] - from[1]) / dt;
        }
        const strength = v > .03 ? 1 - Math.exp(-v / 2.4) : 0;
        push += (strength - push) * ease(strength > push ? 9 : 1.6);
        for (const i of [0, 1]) look[i] += ((target ? target[i] / (i ? 1 : frame.aspect) : 0) - look[i]) * ease(2.2);
        camera(look[0], look[1]);
        if (target && strength) {
            const next = pick(at[0], at[1]), prev = hit;
            hit = next;
            if (prev) {
                const dx = next[0] - prev[0], dz = next[1] - prev[1], length = Math.hypot(dx, dz), screen = v * dt * next[2] / frame.f;
                // Crossing a crest line jumps to the slope behind it; start a new wake there instead of drawing across.
                if (length < screen * 7 + .25) impulse(prev, next, [dx / (length || 1), dz / (length || 1)], strength, next[2]);
            }
        } else if (!strength) hit = null;
    }
    function impulse(from: number[], to: number[], direction: number[], strength: number, distance: number) {
        const radius = .13 + distance * .036;
        queue = { from: queue ? queue.from : from, to, force: [direction[0] * strength * .024, direction[1] * strength * .024, strength * .011], radius };
        awake = 7;
        if (!step && (ringAge += .016) > .09) {
            ringAge = 0;
            rings.copyWithin(4, 0, 28);
            rings.set([to[0], to[1], 0, -strength * .16], 0);
        }
    }
    function simulate(dt: number) {
        if (!step) { for (let i = 0; i < 32; i += 4) rings[i + 2] += dt; return; }
        if (awake <= 0) return;
        awake -= dt;
        carry = Math.min(carry + dt * 120, 6);
        const n = Math.floor(carry);
        carry -= n;
        gl.useProgram(step.p);
        gl.viewport(0, 0, SIM[0], SIM[1]);
        gl.activeTexture(gl.TEXTURE0);
        const q = queue;
        for (let i = 0; i < n; i++) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, sim[1].f);
            gl.bindTexture(gl.TEXTURE_2D, sim[0].t);
            const mix = (t: number, k: number) => q ? q.from[k] + (q.to[k] - q.from[k]) * t : 0;
            gl.uniform4f(step.u('A'), mix(i / n, 0), mix(i / n, 1), mix((i + 1) / n, 0), mix((i + 1) / n, 1));
            gl.uniform4f(step.u('B'), q ? q.force[0] : 0, q ? q.force[1] : 0, q ? q.force[2] : 0, 0);
            gl.uniform1f(step.u('R'), q ? q.radius : 1);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            sim.reverse();
        }
        if (n) queue = null;
        if (awake <= 0) for (const t of sim) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    }
    function drawPoints(p: Program, c: number, r: number, unit: number, gain: number, count: number, specks: number) {
        gl.useProgram(p.p);
        const waves = WAVES.flatMap(wave => [Math.cos(wave[0]) * TAU / wave[1], Math.sin(wave[0]) * TAU / wave[1], swing(wave), wave[2]]);
        gl.uniform4fv(p.u('W'), waves);
        gl.uniform2f(p.u('Q'), phase(9), phase(7) + 2);
        gl.uniformMatrix3fv(p.u('R'), false, basis);
        gl.uniform3fv(p.u('E'), eye);
        gl.uniform4fv(p.u('F'), crop);
        gl.uniform4f(p.u('G'), c, r, gain, dense);
        gl.uniform4f(p.u('P'), follow[0], follow[1], push, presence);
        gl.uniform4f(p.u('U'), frame.f, unit, 5, time);
        // The text column ends near 40% of a wide screen, or about 450px in; the wave rises to the right of it.
        gl.uniform2f(p.u('T'), tall, Math.max(900 / css[0] - 1, -.2));
        gl.uniform1i(p.u('K'), 0);
        if (step) gl.bindTexture(gl.TEXTURE_2D, sim[0].t); else gl.uniform4fv(p.u('B'), rings);
        gl.drawArrays(gl.POINTS, 0, count);
        if (specks) { gl.uniform1i(p.u('K'), 1); gl.drawArrays(gl.POINTS, 0, specks); }
    }
    function draw() {
        const unit = box[1] / 2 * crop[1];
        gl.activeTexture(gl.TEXTURE0);
        if (glow && light) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, light.f);
            gl.viewport(0, 0, light.w, light.h);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.enable(gl.BLEND);
            drawPoints(glow, 64, 44, light.h / 2 * crop[1], 1, 64 * 44, 0);
            gl.disable(gl.BLEND);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, box[0], box[1]);
        gl.useProgram(back.p);
        gl.bindTexture(gl.TEXTURE_2D, light && light.t);
        gl.uniform4f(back.u('D'), box[0], box[1], light ? 1 - tall * .45 : 0, 0);
        gl.uniform4fv(back.u('F'), crop);
        gl.uniform4f(back.u('P'), follow[0], follow[1], push, presence);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.BLEND);
        drawPoints(points, cols, rows, unit, 1 + (1 - dense) * .7, cols * rows / (dense > .01 ? 1 : 2), full ? 900 : 260);
        gl.disable(gl.BLEND);
    }
    function float() {
        if (still || tall || !floats.length) return;
        if (!anchors.length) {
            // Read layout once per size: where each label rests, and the piece of surface under it.
            const eyeNow = eye, basisNow = basis, now = time;
            time = START; camera(0, 0);
            for (const el of floats) el.style.transform = '';
            anchors = floats.map(el => {
                const r = el.getBoundingClientRect(), [fx, fy] = toFrame(r.left + r.width / 2, r.top + r.height / 2), p = pick(fx, fy);
                const [x, y] = project(p);
                return { p, x, y, move: '' };
            });
            time = now; eye = eyeNow; basis = basisNow;
        }
        const scale = css[1] / 2 * crop[1], soft = (v: number, limit: number) => limit * Math.tanh(v / limit / 2.6);
        floats.forEach((el, i) => {
            const a = anchors[i], [x, y] = project(a.p);
            // Tenths of a pixel: smooth to the eye, and still for several frames in a row, so hit testing sees a stable target.
            const move = `translate3d(${soft((x - a.x) * scale, 7).toFixed(1)}px,${soft((a.y - y) * scale, 10).toFixed(1)}px,0)`;
            if (move !== a.move) el.style.transform = a.move = move;
        });
    }
    function adapt(ms: number) {
        dense += (levels[level][1] - dense) * Math.min(ms / 500, 1);
        if (Math.abs(dense - Math.round(dense)) < .01) dense = Math.round(dense);
        if (ms > 250 || ++seen <= 0) return;
        if (ms > 20.5) slow++;
        if (seen < 45) return;
        if (slow > 24 && level < levels.length - 1) { failed[level]++; level++; good = 0; seen = -10; dirty = true; }
        else {
            good = slow < 4 ? good + 1 : 0;
            // One retry per level after about 12 calm seconds; a level that fails twice stays off.
            if (good > 16 && level && failed[level - 1] < 2) { level--; good = 0; seen = -10; dirty = true; }
            else seen = 0;
        }
        slow = 0;
    }
    function tick(now: number) {
        raf = 0;
        if (dead || lost || paused) return;
        if (!ready) {
            if (!linked()) { raf = requestAnimationFrame(tick); return; }
            if ([points, glow, back, step].some(p => p && !gl.getProgramParameter(p.p, gl.LINK_STATUS))) { lost = true; onState?.('lost'); return; }
            ready = true;
        }
        const ms = last ? now - last : 16.7, dt = Math.min(Math.max(ms, 1) / 1000, .05);
        last = now;
        if (!still) {
            adapt(ms);
            speed += (1 - speed) * (1 - Math.exp(-dt * 1.1));
            time = (time + dt * speed) % PERIOD;
        }
        if (resize()) {
            if (still) camera(0, 0); else { interact(dt); simulate(dt); }
            draw();
            float();
            if (!shown) { shown = true; onState?.(still ? 'still' : 'running'); }
        }
        if (!still) raf = requestAnimationFrame(tick);
    }
    const start = () => { if (!raf && !dead && !lost && !paused) { last = 0; seen = Math.min(seen, -5); raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    // Setting canvas.width clears it, so a new size is drawn in the same frame instead of flashing.
    const observer = new ResizeObserver(() => {
        dirty = true;
        if (!ready || lost || !resize()) return;
        camera(look[0], look[1]);
        draw();
    });
    const onLost = (event: Event) => { event.preventDefault(); lost = true; shown = false; stop(); onState?.('lost'); };
    const onRestored = () => { lost = false; css = [0, 0]; dirty = true; build(); start(); };

    build();
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    observer.observe(canvas);
    start();

    return {
        setPointer(x, y) { if (full && !still && !tall) { if (!target) moved = false; target = toFrame(x, y); } },
        clearPointer() { target = null; },
        pulse(x, y) {
            if (!full || still || !ready || lost) return;
            const [fx, fy] = toFrame(x, y), p = pick(fx, fy);
            impulse(p, p, [0, 0], 9, p[2]);
        },
        pause() { if (paused) return; paused = true; stop(); if (shown && !still) onState?.('paused'); },
        resume() { if (!paused) return; paused = false; if (still && shown) return; start(); if (shown) onState?.('running'); },
        destroy() {
            dead = true;
            stop();
            observer.disconnect();
            canvas.removeEventListener('webglcontextlost', onLost);
            canvas.removeEventListener('webglcontextrestored', onRestored);
            for (const el of floats) el.style.transform = '';
            for (const p of [points, glow, back, step]) if (p) gl.deleteProgram(p.p);
            sim.forEach(free); free(light);
            // Browsers keep only a few live contexts; do not wait for garbage collection.
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        },
    };
}
