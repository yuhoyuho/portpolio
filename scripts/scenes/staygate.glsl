// StayGate: a timber lodge under an alpine ridge at blue hour.
// Units are metres, x right, y up, z into the picture. The camera stands near the origin.
uniform sampler2D previous;

const vec2 TILE_MIN = vec2(-3950, 2700);   // ground covered by the eroded heightfield
const float TILE = 6400.0;

// ---- mountains: uplift against stream-power erosion, coarse to fine --------------------------
// Texel = height, drainage area, index of the neighbour that receives the water.
const ivec2 NEAR[8] = ivec2[](ivec2(1,0), ivec2(1,1), ivec2(0,1), ivec2(-1,1), ivec2(-1,0), ivec2(-1,-1), ivec2(0,-1), ivec2(1,-1));

float uplift(vec2 uv) {
  vec2 p = uv * 6.4 + vec2(fbm(uv * 5.0 + 3.1, 4), fbm(uv * 5.0 + 11.7, 4)) * 0.9;
  float crest = 2.6 + 0.35 * sin(p.x * 1.7) - 0.12 * (p.x - 3.0);
  float ridge = exp(-sq((p.y - crest) / 1.25));
  float summit = exp(-length(vec2((p.x - 4.15) / 0.62, (p.y - 2.5) / 0.8)));
  float second = exp(-sq((p.x - 2.45) / 0.6) - sq((p.y - 2.9) / 0.8));
  float along = 0.52 + 2.6 * summit + 0.30 * second;
  return ridge * along * smoothstep(0.0, 0.12, min(min(uv.x, uv.y), min(1.0 - uv.x, 1.0 - uv.y)) + 0.02);
}

vec4 erode(vec4 start) {
  ivec2 at = ivec2(PIXEL), size = ivec2(resolution);
  if (iFrame == 0) return start;
  float cell = TILE / resolution.x;
  vec4 c = texelFetch(previous, at, 0);
  float area = cell * cell, best = 0.0, receiver = -1.0, receiverHeight = c.x, receiverDistance = cell, talus = 0.0;
  for (int i = 0; i < 8; i++) {
    ivec2 q = at + NEAR[i];
    if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, size))) continue;
    vec4 n = texelFetch(previous, q, 0);
    float d = cell * length(vec2(NEAR[i]));
    if (int(n.z) == (i + 4) % 8) area += n.y;
    float slope = (c.x - n.x) / d * mix(0.75, 1.0, hash1(ivec3(at, iFrame * 8 + i)));
    if (slope > best) { best = slope; receiver = float(i); receiverHeight = n.x; receiverDistance = d; }
    float limit = 1.15 + 0.5 * noise(vec2(at) * cell / 260.0);
    talus += clamp((n.x - c.x) / d - limit, 0.0, 1.0) - clamp((c.x - n.x) / d - limit, 0.0, 1.0);
  }
  float up = uplift(PIXEL / resolution) * 2.0;
  float k = receiver < 0.0 ? 0.0 : 2.0 / 60.0 * pow(area, 0.46) / receiverDistance;
  float h = (c.x + up + k * receiverHeight) / (1.0 + k) + talus * cell * 0.04;
  float hardness = 0.95 + 0.42 * noise(vec2(at) * cell / 420.0) + 0.25 * noise(vec2(at) * cell / 90.0);
  vec2 horn = (PIXEL / resolution * 6.4 - vec2(4.05, 2.55)) / vec2(0.42, 0.5);
  hardness += 0.42 * exp(-dot(horn, horn));
  if (receiver >= 0.0) h = min(h, receiverHeight + hardness * receiverDistance);
  return vec4(h, mix(c.y, area, 0.6), receiver, 0);
}

vec4 cubic(sampler2D map, vec2 uv) {
  vec2 size = vec2(textureSize(map, 0)), p = uv * size - 0.5, f = fract(p), i = floor(p);
  vec2 f2 = f * f, f3 = f2 * f, w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3, a = w0 + w1, b = w2 + w3;
  vec2 pa = (i - 0.5 + w1 / a) / size, pb = (i + 1.5 + w3 / b) / size;
  return a.y * (a.x * textureLod(map, pa, 0.0) + b.x * textureLod(map, vec2(pb.x, pa.y), 0.0))
       + b.y * (a.x * textureLod(map, vec2(pa.x, pb.y), 0.0) + b.x * textureLod(map, pb, 0.0));
}

//@ coarse 256x256 rgba32f iterate=900
void main() { color = erode(vec4(20.0 * noise(PIXEL * 0.11), 0, -1, 0)); }

//@ medium 1024x1024 rgba32f iterate=700
void main() { vec4 c = iFrame == 0 ? cubic(coarse, PIXEL / resolution) : vec4(0); color = erode(vec4(c.x + 5.0 * noise(PIXEL * 0.13), c.y, -1, 0)); }

//@ fine 2048x2048 rgba32f iterate=260
void main() { vec4 c = iFrame == 0 ? cubic(medium, PIXEL / resolution) : vec4(0); color = erode(vec4(c.x + 1.5 * noise(PIXEL * 0.17), c.y, -1, 0)); }

//@ terrain 4096x4096 r32f
// Adds crag detail below the resolution of the simulation, only where the rock is steep.
void main() {
  vec2 uv = PIXEL / resolution, e = vec2(1.5 / 2048.0, 0), p = uv * TILE;
  float h = cubic(fine, uv).x;
  vec2 g = vec2(cubic(fine, uv + e.xy).x - cubic(fine, uv - e.xy).x, cubic(fine, uv + e.yx).x - cubic(fine, uv - e.yx).x) / (2.0 * e.x * TILE);
  float steep = smoothstep(0.55, 1.3, length(g));
  float crag = 0.0, amp = 1.0;
  vec2 q = p / 46.0 + g * 0.6;
  for (int i = 0; i < 5; i++) { crag += amp * (abs(noise(q)) - 0.25); q = mat2(1.7, 1.1, -1.1, 1.7) * q + 9.1; amp *= 0.5; }
  color = vec4(h - crag * mix(0.8, 11.0, steep), 0, 0, 1);
}

//@ trees 4096x4096 rgba8 verts=2400000
// Eight snow-dusted spruces grown needle by needle, drawn side by side as an atlas.
// Texel = snow cover, normal x, normal y, coverage. A tree is 1 high and 0.5 wide.
const int NEEDLES = 100000, TRUNK = 400;
#ifdef VERTEX
out vec3 shade;
vec3 seed3(int a, int b) { return hash3(ivec3(a, b, 5)); }
void main() {
  int id = gl_VertexID / 3, corner = gl_VertexID % 3, tree = id / NEEDLES, n = id % NEEDLES;
  vec3 look = seed3(tree, 1), p, normal;
  if (n < TRUNK) {
    float a = float(n % 8) / 8.0 * 2.0 * PI, y0 = float(n / 16) / 25.0, side = (n / 8) % 2 == 0 ? 0.0 : 1.0;
    float da = corner == int(side) ? 0.0 : 0.8, dy = corner == 2 ? 1.0 - side : side;
    float y = y0 + dy / 25.0, r = 0.0105 * (1.0 - y);
    p = vec3(cos(a + da) * r, y * 0.98, sin(a + da) * r);
    normal = normalize(vec3(p.x, 0, p.z)); shade.x = 0.0;
  } else {
    n -= TRUNK;
    int branch = n / 640, twig = (n % 640) / 16, needle = n % 16;
    vec3 a = seed3(branch + tree * 1000, 2), b = seed3(twig + branch * 64, 3 + tree), c = seed3(needle + twig * 16 + branch * 640, 20 + tree);
    float h = 0.05 + 0.94 * pow((float(branch) + a.x) / 156.0, 0.92);
    float reach = (0.008 + (0.17 + 0.06 * look.x) * pow(1.0 - h, 0.80 + 0.25 * look.y)) * mix(0.62, 1.12, a.y) * smoothstep(0.0, 0.10, h);
    float turn = float(branch) * 2.39996 + a.z * 0.9;
    vec3 out3 = vec3(cos(turn), 0, sin(turn)), cross3 = vec3(-out3.z, 0, out3.x);
    float s = (float(twig) + b.x) / 40.0, hang = mix(0.30, 0.75, look.z) * mix(0.5, 1.0, 1.0 - h);
    vec3 base = vec3(0, h, 0) + out3 * reach * s + vec3(0, reach * (0.10 * s - hang * s * s + 0.22 * s * s * s * s), 0);
    float flip = twig % 2 == 0 ? 1.0 : -1.0;
    vec3 along = normalize(out3 * 0.75 + cross3 * flip * mix(0.45, 1.0, b.y) + vec3(0, -0.15 - 0.55 * b.z * look.z, 0));
    float len = reach * 0.46 * (1.05 - s) * smoothstep(-0.12, 0.2, s) + 0.004;
    float u = (float(needle) + c.x) / 16.0;
    vec3 root = base + along * len * u + vec3(0, -0.25 * len * u * u, 0);
    vec3 spike = normalize(along * 0.7 + (c - 0.5) * 2.2), wide = normalize(cross(spike, vec3(0.3, 0.2, 1)));
    float size = mix(0.0050, 0.0085, c.y) * mix(0.75, 1.0, 1.0 - h);
    p = root + (corner == 0 ? spike * size : wide * size * (corner == 1 ? 0.19 : -0.19));
    normal = normalize(out3 * (0.4 + s) + spike * 0.5 + vec3(0, 0.55, 0));
    float clump = noise(vec3(base * 42.0 + float(tree) * 9.0));
    shade.x = smoothstep(0.50, 0.72, clump + 0.22 * spike.y) * step(-0.2, spike.y);
  }
  shade.yz = normal.xy * 0.5 + 0.5;
  vec2 cell = vec2(tree % 4, tree / 4);
  gl_Position = vec4((cell + vec2(p.x * 1.9 + 0.5, p.y * 0.985 + 0.004)) / vec2(4, 2) * 2.0 - 1.0, p.z, 1);
}
#else
in vec3 shade;
void main() { color = vec4(shade, 1.0); }
#endif

//@ main spp=160 exposure=1.05 bloom=0.07
const vec3 EYE = vec3(0, 7.5, 0);
const float FOV = radians(35.0);
const vec3 MOON = normalize(vec3(-0.78, 0.40, -0.40));
const vec3 MOONLIGHT = vec3(0.60, 0.70, 1.0) * 0.16;

vec3 sky(vec3 d) {
  float up = max(d.y, 0.0), side = smoothstep(-0.42, 0.34, d.x / max(length(d.xz), 1e-3) + 0.0) * step(0.0, d.z) + 0.25 * step(d.z, 0.0);
  vec3 low = mix(vec3(0.010, 0.012, 0.034), vec3(0.128, 0.090, 0.225) + vec3(0.07, 0.02, 0.0) * exp(-up * 14.0), side);
  vec3 high = mix(vec3(0.0035, 0.0045, 0.015), vec3(0.015, 0.017, 0.058), side);
  return mix(high, low, exp(-up * 7.5));
}
vec3 stars(vec3 d) {
  vec2 q = d.xy / d.z * 260.0; ivec2 cell = ivec2(floor(q)); vec3 h = hash3(ivec3(cell, 3));
  float glow = smoothstep(0.10, 0.02, length(fract(q) - 0.2 - 0.6 * h.xy));
  return vec3(0.75, 0.8, 1.0) * glow * step(0.955, h.z) * mix(0.03, 0.32, sq(sq(hash1(cell)))) * smoothstep(0.03, 0.16, d.y);
}

// ---- distance: mountains ---------------------------------------------------------------------
float ground(vec2 xz) { return textureLod(terrain, (xz - TILE_MIN) / TILE, 0.0).x - 150.0; }

float march(vec3 ro, vec3 rd, float near, float far) {
  float t = near, last = near;
  for (int i = 0; i < 200; i++) {
    vec3 p = ro + rd * t;
    float gap = p.y - ground(p.xz);
    if (gap < 0.0) {
      float a = last, b = t;
      for (int j = 0; j < 7; j++) { float m = 0.5 * (a + b); vec3 q = ro + rd * m; if (q.y < ground(q.xz)) b = m; else a = m; }
      return 0.5 * (a + b);
    }
    last = t;
    t += max(1.5, gap * 0.45);
    if (t > far || p.y > 2400.0) break;
  }
  return -1.0;
}

vec2 slopeAt(vec2 p, float e) {
  return vec2(ground(p + vec2(e, 0)) - ground(p - vec2(e, 0)), ground(p + vec2(0, e)) - ground(p - vec2(0, e))) / (2.0 * e);
}

vec3 mountain(vec3 p) {
  vec2 g = slopeAt(p.xz, 1.6), wide = slopeAt(p.xz, 9.0);
  float slope = length(mix(g, wide, 0.6)) + 0.35 * fbm(p.xz / 38.0, 4) - 0.1;
  float ledge = 0.30 * noise(vec2(p.y / 26.0, dot(p.xz, vec2(0.9, 0.4)) / 210.0)) + 0.18 * noise(vec2(p.y / 9.0, p.x / 60.0));
  float snow = 1.0 - smoothstep(0.92, 1.16, slope + ledge);
  vec3 albedo = mix(vec3(0.060, 0.058, 0.072), vec3(0.80, 0.83, 0.90), snow);
  float treeline = 330.0 + 260.0 * fbm(p.xz / 420.0, 4) - p.y;
  float woods = smoothstep(-30.0, 60.0, treeline) * smoothstep(-1.0, -0.4, 0.7 * noise(p.xz / 11.0) + 0.9 * noise(p.xz / 190.0) + 0.0015 * treeline);
  albedo = mix(albedo, vec3(0.012, 0.016, 0.018), woods);
  vec3 n = normalize(mix(normalize(vec3(-g.x, 1, -g.y)), normalize(vec3(-wide.x, 1, -wide.y)), snow * 0.55));
  bool moon = rand1() < 0.5;
  vec3 d = moon ? coneRay(MOON, 0.02) : cosineRay(n);
  if (dot(d, n) <= 0.0) return vec3(0);
  bool open = march(p + n * 3.0, d, 4.0, 2200.0) < 0.0;
  return 2.0 * albedo * (moon ? (open ? 2.4 * MOONLIGHT * dot(d, n) : vec3(0)) : (open ? sky(d) : vec3(0.004, 0.004, 0.010)));
}

// ---- middle distance: rows of forest falling into a misty valley -----------------------------
float hill(vec2 p) {
  float right = smoothstep(0.02, 0.36, p.x / p.y);
  return -27.0 - 0.050 * (p.y - 150.0) + 26.0 * noise(p / 330.0) + 9.0 * noise(p / 90.0) + right * (26.0 + 0.055 * p.y);
}

vec4 treeAt(int kind, vec2 uv, float lod) {
  if (uv.x <= 0.01 || uv.x >= 0.99 || uv.y <= 0.0 || uv.y >= 1.0) return vec4(0);
  return textureLod(trees, (vec2(kind % 4, kind / 4) + uv) / vec2(4, 2), lod);
}

bool forest(vec3 rd, float chance, out float t, out vec3 lit) {
  float z = 150.0;
  for (int row = 0; row < 24; row++, z *= 1.12) {
    t = z / rd.z;
    vec3 p = EYE + rd * t;
    float base = hill(p.xz);
    if (p.y > base + 30.0) continue;
    float gap = 4.6 + z * 0.0012;
    for (int j = -1; j <= 1; j++) {
      int cell = int(floor(p.x / gap)) + j;
      vec3 h = hash3(ivec3(cell, row, 1));
      float tall = mix(11.0, 26.0, h.x * h.x * 0.6 + 0.4 * h.z), x = (float(cell) + 0.15 + 0.7 * h.y) * gap;
      vec4 s = treeAt(int(h.z * 7.99), vec2((p.x - x) / (tall * 0.5) + 0.5, (p.y - base + 1.5) / tall), max(0.0, log2(t * 0.5 / tall)));
      if (s.a > chance) {
        vec3 n = vec3(s.yz / s.a * 2.0 - 1.0, 0); n.z = -sqrt(max(0.05, 1.0 - dot(n, n)));
        vec3 albedo = mix(vec3(0.010, 0.014, 0.014), vec3(0.60, 0.64, 0.72), s.x / s.a);
        float depth = smoothstep(0.0, 0.7, (p.y - base) / tall);
        lit = albedo * depth * (sky(normalize(n + vec3(0, 1.0, 0))) + MOONLIGHT * max(dot(n, MOON), 0.0) / 1.5);
        return true;
      }
    }
    if (p.y < base) { lit = vec3(0.5, 0.55, 0.65) * sky(vec3(0, 1, 0)) * 0.3; return true; }
  }
  return false;
}

// ---- foreground: the lodge, its trees and the snow around them -------------------------------
const vec3 LODGE = vec3(15.5, 0.0, 92.0);
const float YAW = radians(35.0), PITCH = 0.6240;   // roof pitch, tan = 0.72
const float SNOW = 1.0, LOG = 2.0, BEAM = 3.0, STONE = 4.0, PANE = 5.0;

vec3 toLodge(vec3 p) { p.xz = mat2(cos(YAW), sin(YAW), -sin(YAW), cos(YAW)) * p.xz; return p; }
vec3 toWorld(vec3 p) { p.xz = mat2(cos(YAW), -sin(YAW), sin(YAW), cos(YAW)) * p.xz; return p; }

float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float box(vec3 p, vec3 b) { vec3 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0); }
void add(inout vec2 hit, float d, float id) { if (d < hit.x) hit = vec2(d, id); }

// The eight lit windows: centre and half size on the gable (0-4) and on the long side (5-7).
const vec4 WINDOWS[8] = vec4[](vec4(-2.9, 2.35, 1.05, 0.85), vec4(2.9, 2.35, 1.05, 0.85), vec4(-2.7, 5.15, 0.85, 1.10), vec4(2.7, 5.15, 0.85, 1.10),
  vec4(0.0, 8.30, 0.80, 0.65), vec4(-3.6, 5.20, 0.80, 0.95), vec4(3.6, 5.20, 0.80, 0.95), vec4(-3.6, 2.30, 1.10, 0.80));
float gableWindows(vec2 q) {
  q.x = abs(q.x);
  return min(min(box(q - WINDOWS[1].xy, WINDOWS[1].zw), box(q - WINDOWS[3].xy, WINDOWS[3].zw)), box(q - WINDOWS[4].xy, WINDOWS[4].zw));
}
float sideWindows(vec2 q) {
  return min(box(vec2(abs(q.x), q.y) - WINDOWS[6].xy, WINDOWS[6].zw), box(q - WINDOWS[7].xy, WINDOWS[7].zw));
}

float snowField(vec2 p) {
  vec2 q = p - LODGE.xz;
  float pad = exp(-dot(q, q) / 700.0);
  float h = mix(1.7 * noise(p / 23.0) + 0.35 * noise(p / 6.1 + 5.0), 0.15 * noise(p / 5.0), pad * 0.8);
  h -= 0.0045 * sq(min(p.x + 1.0, 0.0)) + 0.0022 * sq(max(p.y - 112.0, 0.0));
  // a trodden path from the porch towards the camera
  float along = sat((p.y - 26.0) / 58.0), trail = mix(-5.0, 9.6, along * along) + 1.6 * sin(p.y * 0.11) * (1.0 - along);
  float tread = exp(-sq((p.x - trail) / 0.75)) * step(p.y, 86.0);
  h -= tread * (0.24 + 0.16 * noise(p / 0.42));
  return h + 0.03 * noise(p / vec2(0.9, 1.6)) + 0.012 * noise(p / 0.31);
}

vec2 scene(vec3 world) {
  vec2 hit = vec2((world.y - snowField(world.xz)) * 0.8, SNOW);
  vec3 p = toLodge(world - LODGE);
  float bound = box(p - vec3(0.3, 6.0, -0.7), vec3(7.8, 8.2, 10.2));
  if (bound > 1.0) { hit.x = min(hit.x, bound); return hit; }
  float ax = abs(p.x), az = abs(p.z);

  // walls under a gable, with the windows cut in
  float walls = max(max(az - 8.0, ax - 6.0), dot(vec2(ax - 6.0, p.y - 6.8), vec2(sin(PITCH), cos(PITCH))));
  float gable = gableWindows(p.xy), side = sideWindows(p.zy);
  float front = abs(p.z + 8.0), flank = abs(p.x - 6.0);
  float cut = min(max(gable, front - 0.24), max(side, flank - 0.24));
  add(hit, max(walls + 0.035 * abs(sin(p.y * PI / 0.31)), -cut), LOG);
  add(hit, max(walls + 0.22, min(gable, side) - 0.02), PANE);
  add(hit, min(max(abs(gable - 0.05) - 0.075, front - 0.075), max(abs(side - 0.05) - 0.075, flank - 0.075)), BEAM);
  add(hit, box(vec2(ax - 6.0, az - 8.0), vec2(0.17)) + max(0.0, p.y - 6.8), BEAM);
  add(hit, box(p - vec3(0, 0.1, 0), vec3(6.2, 0.95, 8.2)) - 0.05 * noise(p * 2.6), STONE);

  // roof slab, half a metre of snow, purlins and the open truss
  vec2 q = vec2(ax, p.y - 11.3), r = vec2(dot(q, vec2(cos(PITCH), -sin(PITCH))), dot(q, vec2(sin(PITCH), cos(PITCH))));
  float slab = box(vec2(r.x - 4.35, r.y - 0.12), vec2(4.35, 0.12));
  add(hit, max(slab, az - 9.75), BEAM);
  float lump = 0.10 * noise(p.xz / 1.9) + 0.02 * noise(p.xz / 0.8);
  add(hit, (box(vec3(r.x - 4.2, r.y - 0.46, p.z), vec3(4.42, 0.24 + lump, 9.66)) - 0.13) * 0.85, SNOW);
  float purlin = min(box(vec2(ax, p.y - 10.95), vec2(0.13)), min(box(vec2(ax - 3.0, p.y - 8.78), vec2(0.12, 0.15)), box(vec2(ax - 6.0, p.y - 6.62), vec2(0.12, 0.15))));
  add(hit, max(purlin, az - 9.6), BEAM);
  add(hit, min(box(p - vec3(0, 9.62, -9.45), vec3(2.0, 0.11, 0.10)), box(p - vec3(0, 10.3, -9.45), vec3(0.11, 0.75, 0.10))), BEAM);

  // balcony wrapping two sides: deck, posts, rails, balusters, snow on the handrail
  float deck = min(box(p - vec3(0.35, 3.85, -8.95), vec3(6.95, 0.10, 0.98)), box(p - vec3(6.65, 3.85, -2.4), vec3(0.65, 0.10, 7.5)));
  add(hit, max(box(p.xy - vec2(0, 2.15), vec2(0.62, 1.15)), front - 0.05), BEAM);
  add(hit, box(p - vec3(0, 0.45, -8.9), vec3(1.3, 0.55, 0.8)), STONE);
  float posts = min(box(vec2(min(abs(ax - 6.4), abs(abs(p.x - 0.85) - 1.05)), p.z + 9.8), vec2(0.11)) + max(0.0, p.y - (ax > 4.0 ? 7.0 : 3.8)), box(vec2(p.x - 7.2, abs(p.z + 2.4) - 2.5), vec2(0.10)) + max(0.0, p.y - 3.8));
  add(hit, min(deck, posts), BEAM);
  float frontRun = max(abs(p.x - 0.35) - 6.95, 0.0), sideRun = max(abs(p.z + 2.4) - 7.5, 0.0);
  vec2 a = vec2(p.z + 9.88, frontRun), b = vec2(p.x - 7.24, sideRun);
  float ra = length(a), rb = length(b), run = min(ra, rb);
  float rails = min(box(vec2(run, p.y - 4.94), vec2(0.06, 0.05)), box(vec2(run, p.y - 4.14), vec2(0.035, 0.05)));
  float bars = min(length(vec3(a, abs(mod(p.x, 0.17) - 0.085))), length(vec3(b, abs(mod(p.z, 0.17) - 0.085)))) - 0.030;
  add(hit, min(rails, max(bars, abs(p.y - 4.54) - 0.42)), BEAM);
  add(hit, box(vec2(run, p.y - 5.03), vec2(0.045, 0.03)) - 0.03, SNOW);
  add(hit, box(vec2(p.y - 4.02 - 0.04 * lump, max(box(p.xz - vec2(0.35, -9.2), vec2(6.7, 0.55)), 0.0)), vec2(0.05, 0.02)) - 0.03, SNOW);

  add(hit, box(p - vec3(2.6, 11.0, 2.0), vec3(0.62, 2.3, 0.62)) - 0.04 * noise(p * 3.1), STONE);
  add(hit, box(p - vec3(2.6, 13.5, 2.0), vec3(0.62, 0.10, 0.62)) - 0.13, SNOW);
  return hit;
}

// x, z, height, atlas index
const vec4 TREES[15] = vec4[](vec4(29.5, 70, 29, 1), vec4(31.0, 97, 21, 4), vec4(33.0, 108, 29, 2), vec4(3.2, 106, 13, 3), vec4(-6.4, 112, 23, 0), vec4(-9.2, 116, 16, 5),
  vec4(-3.6, 118, 18, 6), vec4(-12.6, 121, 11, 7), vec4(24.0, 118, 22, 7), vec4(27.5, 114, 27, 5), vec4(19.5, 122, 17, 2), vec4(26.0, 74, 6, 6), vec4(-7.6, 104, 7, 1), vec4(-1.2, 108, 9, 2), vec4(36.0, 96, 25, 0));

struct Hit { float t; float id; vec3 n; vec3 albedo; };

Hit trace(vec3 ro, vec3 rd, float far, bool shade) {
  Hit h = Hit(far, 0.0, vec3(0, 1, 0), vec3(0));
  // trees are cards that turn to face the ray; coverage is resolved stochastically
  float flatLength = max(length(rd.xz), 1e-3);
  for (int i = 0; i < 15; i++) {
    vec2 to = TREES[i].xy - ro.xz;
    float t = dot(to, rd.xz) / (flatLength * flatLength), tall = TREES[i].z;
    if (t < 0.3 || t > h.t) continue;
    float across = (to.x * rd.z - to.y * rd.x) / flatLength;
    vec3 p = ro + rd * t;
    vec4 s = treeAt(int(TREES[i].w), vec2(-across / (tall * 0.5) + 0.5, (p.y - snowField(TREES[i].xy) + 0.8) / tall), shade ? 0.0 : 2.0);
    if (s.a > 0.02 && s.a >= unit(hashu(pixelSeed + uint(iFrame * 31 + i) + dimension * 77u))) {
      h.t = t; h.id = 6.0;
      vec3 n = vec3(s.yz / s.a * 2.0 - 1.0, 0); n.z = sqrt(max(0.05, 1.0 - dot(n, n)));
      vec2 f = rd.xz / flatLength;
      h.n = normalize(vec3(f.y, 0, -f.x) * n.x + vec3(0, n.y, 0) - vec3(f.x, 0, f.y) * n.z);
      h.albedo = mix(vec3(0.020, 0.030, 0.024), vec3(0.72, 0.76, 0.82), s.x / s.a);
    }
  }
  float t = 0.02; vec2 m = vec2(1, 0);
  for (int i = 0; i < 260; i++) {
    m = scene(ro + rd * t);
    if (m.x < 0.0004 * t + 0.0015 || t > h.t) break;
    t += m.x;
  }
  if (t >= h.t || m.x > 0.12) return h;
  h.t = t; h.id = m.y;
  if (!shade) return h;
  vec3 p = ro + rd * t, n = vec3(0);
  float e = 0.004 + t * 0.0001;
  for (int i = 0; i < 4; i++) { vec3 k = 0.5773 * (2.0 * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.0); n += k * scene(p + k * e).x; }
  h.n = normalize(n);
  vec3 q = toLodge(p - LODGE);
  if (m.y == SNOW) h.albedo = vec3(0.84, 0.87, 0.93);
  else if (m.y == STONE) {
    // rubble masonry: uneven courses with dark joints
    float row = floor(q.y / 0.34), along = (abs(h.n.y) > 0.8 ? q.x : q.x + q.z) / 0.62 + 0.5 * hash1(row) + 0.18 * noise(q * 2.3);
    vec2 f = vec2(fract(along), fract(q.y / 0.34)); float joint = min(min(f.x, 1.0 - f.x) * 1.8, min(f.y, 1.0 - f.y));
    h.albedo = vec3(0.15, 0.14, 0.145) * mix(0.45, 1.25, hash1(ivec2(floor(along), row))) * mix(0.25, 1.0, smoothstep(0.03, 0.13, joint)) * (0.7 + 0.6 * noise(q * 7.0));
  }
  else {
    float grain = noise(q * vec3(1.3, 22.0, 1.3)) * 0.6 + noise(q * vec3(5.0, 60.0, 5.0)) * 0.4;
    h.albedo = mix(vec3(0.15, 0.075, 0.036), vec3(0.29, 0.155, 0.078), grain) * (m.y == LOG ? 0.7 + 0.6 * hash1(floor(q.y / 0.31)) : 0.72);
  }
  return h;
}

// A lamp-lit room behind the glass: back wall, curtains, mullions.
vec3 room(vec3 p, vec3 rd) {
  vec3 q = toLodge(p - LODGE), d = toLodge(rd);
  bool gable = q.z < -7.0;
  vec2 at = gable ? q.xy : q.zy; vec3 inward = gable ? vec3(d.xy, d.z) : vec3(d.zy, -d.x);
  int id = 0; float best = 1e3;
  for (int i = 0; i < 8; i++) { float w = box(at - WINDOWS[i].xy, WINDOWS[i].zw); if ((i < 5) == gable && w < best) { best = w; id = i; } }
  vec2 w = at - WINDOWS[id].xy, size = WINDOWS[id].zw; vec3 h = hash3(ivec3(id, 4, 4));
  if (min(abs(w.x), abs(w.y - size.y * 0.35)) < 0.035) return vec3(0.02, 0.010, 0.004);
  vec2 back = at + inward.xy / max(inward.z, 0.15) * 3.0 - WINDOWS[id].xy;
  vec2 lamp = vec2((h.x - 0.5) * 1.6, 0.35 + 0.4 * h.y);
  float light = 0.16 + 1.9 / (1.0 + 5.0 * dot(back - lamp, back - lamp));
  vec3 c = vec3(1.0, 0.43, 0.115) * light * mix(0.8, 1.25, h.z);
  c *= 0.62 + 0.38 * step(0.0, sin(back.x * 2.1 + h.x * 9.0));                 // furniture and door frames
  c *= mix(0.55, 1.0, smoothstep(-size.y, -size.y * 0.2, back.y));
  float edge = abs(w.x) / size.x, drape = smoothstep(0.62, 0.66, edge + 0.03 * sin(w.y * 3.0));
  c = mix(c, vec3(1.0, 0.36, 0.09) * (0.40 + 0.20 * sin(w.x * 60.0)), drape * step(0.25, h.y));
  return c * 3.3;
}

vec3 foreground(vec3 ro, vec3 rd, Hit h) {
  vec3 sum = vec3(0), path = vec3(1);
  for (int bounce = 0; bounce < 3; bounce++) {
    if (bounce > 0) h = trace(ro, rd, 260.0, true);
    if (h.id == 0.0) { sum += path * sky(rd) * (rd.y > 0.0 ? 1.0 : 0.3); break; }
    vec3 p = ro + rd * h.t;
    if (h.id == PANE) { if (bounce == 0) sum += path * room(p, rd); break; }
    path *= h.albedo;
    // one shadow ray per bounce, aimed at the moon or at a point on a random window
    vec3 to, gain;
    if (rand1() < 0.25) { to = coneRay(MOON, 0.03) * 400.0; gain = MOONLIGHT * max(dot(h.n, normalize(to)), 0.0) / 0.25; }
    else {
      vec2 r = rand2(); int w = int(rand1() * 7.999); vec4 k = WINDOWS[w]; vec2 s = k.xy + (r * 2.0 - 1.0) * k.zw;
      vec3 light = LODGE + toWorld(w < 5 ? vec3(s, -7.86) : vec3(5.86, s.y, s.x)), face = toWorld(w < 5 ? vec3(0, 0, -1) : vec3(1, 0, 0));
      to = light - p; float d2 = max(dot(to, to), 0.25); vec3 l = to / sqrt(d2);
      gain = vec3(1.0, 0.45, 0.16) * 19.0 * 8.0 * 4.0 * k.z * k.w * max(dot(h.n, l), 0.0) * max(-dot(face, l), 0.0) / (PI * d2) / 0.75;
      to *= 0.995;
    }
    float far = length(to);
    vec3 start = p + h.n * 0.02;
    if (luma(gain * path) > 1e-5 && trace(start, to / far, far, false).id == 0.0) sum += path * min(gain, vec3(12.0));
    ro = start; rd = cosineRay(h.n);
  }
  return sum;
}

// Wood smoke drifting off the chimney: opacity along the primary ray.
float smoke(vec3 rd, float far) {
  vec3 top = LODGE + toWorld(vec3(2.6, 13.4, 2.0));
  float from = (top.z - 7.0) / rd.z, clear = 1.0;
  if (abs(rd.x * from - top.x) > 14.0 || rd.y * from + EYE.y < top.y - 2.0) return 0.0;
  for (int i = 0; i < 28; i++) {
    float t = from + (float(i) + unit(hashu(pixelSeed + uint(iFrame)))) * 0.5;
    if (t > far) break;
    vec3 p = EYE + rd * t - top;
    float rise = p.y;
    if (rise < 0.0) continue;
    vec2 axis = vec2(-0.85, 0.25) * (0.30 * rise + 0.055 * rise * rise) + 0.10 * rise * vec2(sin(rise * 0.9), cos(rise * 0.7));
    float radius = 0.38 + 0.27 * rise;
    vec3 q = vec3(p.xz - axis, rise * 0.55).xzy / (0.7 + 0.10 * rise);
    float puff = noise(q * 1.3 + 3.0) * 0.55 + noise(q * 2.9) * 0.3 + noise(q * 6.1) * 0.15;
    float density = smoothstep(1.0, 0.1, length(p.xz - axis) / radius) * smoothstep(0.36, 0.72, puff) * exp(-rise * 0.34) * smoothstep(0.0, 0.4, rise);
    clear *= exp(-density * 0.75);
  }
  return 1.0 - clear;
}

void main() {
  seedPixel();
  vec2 uv;
  vec3 rd = cameraRay(EYE, EYE + vec3(0, 0.036, 1), FOV, uv);
  float chance = 0.06 + 0.9 * rand1(), t;
  Hit near = trace(EYE, rd, 148.0, true);
  float plume = smoke(rd, near.t);
  const vec3 PLUME = vec3(0.080, 0.075, 0.135);
  if (near.id > 0.0) { emit(mix(foreground(EYE, rd, near), PLUME, plume)); return; }

  vec3 c, haze = sky(normalize(vec3(rd.x, 0.02, rd.z)));
  if (!forest(rd, chance, t, c)) {
    t = march(EYE, rd, 2700.0, 9000.0);
    c = t > 0.0 ? mountain(EYE + rd * t) : sky(rd) + stars(rd);
    if (t > 0.0) c = mix(c, haze, 1.0 - exp(-t / 40000.0)); else t = 9000.0;
  }
  // mist lying in the valley, integrated analytically through an exponential layer
  float deep = 38.0 * (1.0 + 0.55 * noise(vec2(rd.x * 6.0, 2.0)) + 0.30 * noise(vec2(rd.x * 17.0, 5.0)));
  float drop = rd.y * t / deep, y0 = exp(-(EYE.y + 70.0) / deep);
  float mist = 0.0014 * t * y0 * (abs(drop) < 1e-3 ? 1.0 : (1.0 - exp(-drop)) / drop);
  mist *= 0.7 + 0.9 * sat(0.5 + noise(vec2(rd.x * 9.0, rd.y * 40.0) + t / 900.0));
  c = mix(c, haze * 0.85, 1.0 - exp(-mist));
  emit(mix(c, PLUME, plume));
}
