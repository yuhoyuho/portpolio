// WE-TRADE: a laden container ship under way at dusk, seen low over the water.
// Units are metres, x right, y up, z into the picture. Ship space: x to the bow, y up, z to port.

//@ waves 1024x1024 rgba32f repeat
// One tile of open sea: 160 wind waves with whole wave numbers, crests sharpened by Gerstner
// displacement. Texel = height, slope x, slope z, all for a 256 m tile.
void main() {
  vec2 at = PIXEL / resolution, source = at;
  float h = 0.0; vec2 slope = vec2(0), shift;
  for (int pass = 0; pass < 4; pass++) {
    h = 0.0; slope = vec2(0); shift = vec2(0);
    for (int i = 0; i < 160; i++) {
      vec3 r = hash3(ivec3(i, 2, 9));
      float number = 3.0 * pow(38.0, (float(i) + r.x) / 160.0), turn = 0.55 + (r.y + r.z - 1.0) * mix(0.9, 2.2, float(i) / 160.0);
      vec2 k = floor(number * vec2(cos(turn), sin(turn)) + 0.5); float kk = max(length(k), 1.0);
      float amp = 0.030 * pow(kk / 5.0, -0.95), phase = 2.0 * PI * (dot(k, source) + hash1(float(i) + 0.5));
      h += amp * cos(phase);
      slope -= amp * k * 2.0 * PI / 256.0 * sin(phase);
      shift -= amp * k / kk * sin(phase);
    }
    source = at - shift / 256.0;
  }
  color = vec4(h, slope, 1);
}

//@ main spp=512 exposure=1.12 bloom=0.08
const vec3 EYE = vec3(0, 7.0, 0);
const float FOV = radians(34.0);
const vec3 SHIP = vec3(56, 0, 425);
const float HEADING = radians(27.0);
const vec3 FORE = vec3(-sin(HEADING), 0, -cos(HEADING)), PORT = vec3(cos(HEADING), 0, -sin(HEADING));
const vec3 GLOW = normalize(vec3(0.50, 0, 0.87));    // where the sun went down
const float HULL = 1.0, BOX = 2.0, HOUSE = 3.0, STEEL = 4.0, LAMP = 5.0, SEA = 6.0;

vec3 toShip(vec3 p) { return vec3(dot(p, FORE), p.y, dot(p, PORT)); }
vec3 toWorld(vec3 p) { return p.x * FORE + vec3(0, p.y, 0) + p.z * PORT; }

float cover(vec2 p) { return fbm(p * vec2(0.22, 0.42) + 0.35 * vec2(noise(p * 0.31), noise(p * 0.31 + 7.0)) + 4.7, 6); }
vec3 sky(vec3 d, bool detail) {
  float up = max(d.y, 0.0), toward = dot(normalize(d.xz + 1e-5), GLOW.xz), warm = pow(sat(toward * 0.5 + 0.5), 15.0);
  vec3 c = mix(vec3(0.0045, 0.0055, 0.019), vec3(0.016, 0.018, 0.066), warm);
  c += mix(vec3(0.007, 0.009, 0.027), vec3(0.175, 0.115, 0.290), warm) * exp(-up * 8.5);
  c += vec3(1.0, 0.36, 0.12) * 1.7 * sq(sq(warm)) * exp(-up * 24.0);
  if (!detail) c += vec3(1.0, 0.56, 0.48) * 2.8 * pow(sat(dot(normalize(d.xz + 1e-5), normalize(vec2(0.95, 0.30)))), 3.0) * exp(-up * 3.0) + vec3(0.014, 0.018, 0.046);
  if (detail && d.y > 0.012) {
    vec2 p = d.xz / (d.y + 0.03);
    float a = cover(p), b = cover(p + GLOW.xz * 0.35);
    float body = smoothstep(0.02, 0.42, a) * smoothstep(0.012, 0.07, d.y);
    vec3 lit = mix(vec3(0.006, 0.007, 0.020), vec3(0.66, 0.24, 0.23), pow(warm, 1.5) * exp(-up * 4.0)) * (0.35 + 1.5 * sat(0.35 + 2.4 * (a - b)));
    c = mix(c, lit * 0.75, body * 0.72);
  }
  return c;
}

// ---- ship ----------------------------------------------------------------------------------------
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float box(vec3 p, vec3 b) { vec3 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0); }
void add(inout vec2 hit, float d, float id) { if (d < hit.x) hit = vec2(d, id); }

float deckAt(float x) { return 14.0 + 2.2 * sq(sat((x - 40.0) / 110.0)) + 3.4 * smoothstep(114.0, 117.0, x); }
float hull(vec3 p) {
  float f = sat(p.y / 16.0), tip = mix(138.0, 150.0, pow(f, 1.4)), start = mix(48.0, 94.0, f);
  float u = sat((p.x - start) / (tip - start)), v = sat((-p.x - 104.0) / 46.0);
  float beam = 16.2 * pow(max(1.0 - pow(u, mix(1.6, 2.3, f)), 0.0), mix(1.0, 0.62, f)) - v * v * mix(7.0, 1.0, f);
  return max(max((abs(p.z) - beam) * 0.5, p.x - tip), max(-p.x - 150.0, p.y - deckAt(p.x)));
}

const float BAY = 13.9, ROW = 2.5, TIER = 2.6, BASE = 15.9;
float tiers(ivec2 stack) {   // containers on deck in this bay and row
  int bay = stack.x;
  if (bay < -10 || bay > 7 || bay == -6 || bay == -7) return 0.0;
  float full = bay > 5 ? 4.0 : bay > 2 ? 6.0 : 7.0, r = hash1(stack * ivec2(3, 7) + 40), whole = hash1(ivec2(bay, 77));
  return max(full - step(0.55, whole) - step(0.62, r) - step(0.90, r), 2.0);
}
float containers(vec3 p) {
  float bay = floor(p.x / BAY + 0.5), row = clamp(floor(p.z / ROW + 0.5), -6.0, 6.0), d = 1e3;
  float x = p.x - bay * BAY;
  for (float j = -1.0; j <= 1.0; j++) {
    float r = row + j; if (abs(r) > 6.0) continue;
    float n = tiers(ivec2(bay, r));
    if (n > 0.0) d = min(d, box(vec3(x, p.y - BASE - n * TIER * 0.5, p.z - r * ROW), vec3(6.1, n * TIER * 0.5, 1.22)));
  }
  return min(d, BAY * 0.5 - abs(x) + 0.75);          // never step past the neighbouring bay
}

vec2 ship(vec3 p) {
  vec2 hit = vec2(hull(p), HULL);
  add(hit, containers(p), BOX);
  add(hit, box(p - vec3(-21, 14.8, 0), vec3(125, 0.95, 13.8)), STEEL);     // hatch covers
  add(hit, box(p - vec3(-90.4, 25.5, 0), vec3(5.6, 12.5, 14.6)), HOUSE);
  add(hit, box(p - vec3(-88.8, 39.4, 0), vec3(4.4, 1.7, 12.0)), HOUSE);
  add(hit, box(p - vec3(-87.4, 37.9, 0), vec3(3.2, 0.55, 18.2)), HOUSE);
  add(hit, box(p - vec3(-101.5, 27.0, 0), vec3(3.4, 14.5, 4.2)), STEEL);
  // lashing bridges between the bays: posts at every row and a walkway on each tier
  float x = p.x - (floor(p.x / BAY) + 0.5) * BAY, inside = max(abs(p.z) - 16.0, max(p.x - 106.0, -p.x - 146.0)), z = mod(p.z, 2.5) - 1.25;
  float posts = box(vec2(x, 1.25 - abs(z)), vec2(0.30, 0.13)) + max(0.0, abs(p.y - 18.4) - 4.6);
  float walks = box(vec2(x, mod(p.y - 14.9, 2.6) - 1.3), vec2(0.45, 0.10)) + max(0.0, abs(p.y - 18.6) - 3.9);
  add(hit, max(min(posts, walks), inside), STEEL);
  float masts = min(length(vec2(p.x + 88.0, p.z)) - 0.26 + max(0.0, p.y - 52.0), length(vec2(p.x - 134.0, p.z)) - 0.17 + max(0.0, p.y - 30.0));
  masts = min(masts, min(box(p - vec3(-87.4, 46.0, 0), vec3(0.15, 0.15, 3.4)), box(p - vec3(-87.4, 49.2, 0), vec3(0.15, 0.15, 2.0))));
  masts = min(masts, min(box(p - vec3(134, 26.4, 0), vec3(0.10, 0.10, 1.5)), box(p - vec3(-86.0, 42.6, 5.0), vec3(1.0, 1.6, 0.16))));
  add(hit, max(masts, 14.0 - p.y), STEEL);
  add(hit, min(box(p - vec3(127, 18.8, 4.2), vec3(1.6, 1.5, 1.2)), box(p - vec3(127, 18.8, -4.2), vec3(1.6, 1.5, 1.2))), STEEL);
  add(hit, box(vec2(p.y - 15.2, abs(p.z) - 15.9), vec2(0.05, 0.05)) + max(0.0, abs(p.x + 22.0) - 125.0), STEEL);
  return hit;
}

// Walkway lamps down the port side, then floodlights on the house and the navigation lights.
const int LAMPS = 19;
void lamp(int i, out vec3 at, out vec3 power) {
  if (i < 13) { at = vec3((float(i) - 6.5) * BAY + (i > 0 ? 0.0 : -BAY), 18.0, 16.9); power = vec3(1.0, 0.60, 0.28) * 26.0; return; }
  if (i == 13) { at = vec3(-84.2, 36.6, 9.5); power = vec3(1.0, 0.72, 0.42) * 260.0; }
  if (i == 14) { at = vec3(-84.2, 36.6, -7.0); power = vec3(1.0, 0.72, 0.42) * 260.0; }
  if (i == 15) { at = vec3(-87.0, 38.8, 18.4); power = vec3(1.0, 0.06, 0.05) * 30.0; }
  if (i == 16) { at = vec3(134.0, 30.4, 0.0); power = vec3(1.0, 0.90, 0.75) * 34.0; }
  if (i == 17) { at = vec3(-88.0, 52.4, 0.0); power = vec3(1.0, 0.90, 0.75) * 34.0; }
  if (i == 18) { at = vec3(112.0, 24.5, 6.0); power = vec3(1.0, 0.66, 0.34) * 90.0; }
}


float shipMarch(vec3 ro, vec3 rd, out float id) {      // ro, rd in ship space
  vec2 span = boxHit(ro, rd, vec3(-151, -1, -18.6), vec3(151, 53, 18.6));
  id = 0.0;
  if (span.x > span.y || span.y < 0.0) return -1.0;
  float t = max(span.x, 0.0) + 0.02;
  for (int i = 0; i < 160; i++) {
    vec2 m = ship(ro + rd * t);
    if (m.x < 0.00012 * t + 0.006) { id = m.y; return t; }
    t += m.x * 0.95;
    if (t > span.y) break;
  }
  return -1.0;
}

// ---- sea -------------------------------------------------------------------------------------------
vec3 swell(vec2 p) {        // height and slope: two scales of the tile, turned against each other
  const mat2 TURN = mat2(0.788, 0.616, -0.616, 0.788);
  vec3 a = textureLod(waves, p / 256.0, 0.0).xyz, b = textureLod(waves, TURN * p / 47.0 + 0.3, 0.0).xyz;
  return vec3(a.x + 0.14 * b.x, a.yz + 0.14 * 256.0 / 47.0 * (b.yz * TURN));
}
float seaMarch(vec3 ro, vec3 rd) {
  if (rd.y >= -0.0004) return -1.0;
  float t = max((1.6 - ro.y) / rd.y, 0.0);
  for (int i = 0; i < 48; i++) {
    vec3 p = ro + rd * t; float gap = p.y - swell(p.xz).x;
    if (gap < 0.01) break;
    t += gap / max(-rd.y * 1.6, 0.22);
  }
  return t;
}
float foamAt(vec3 q) {      // broken water along the hull and in the bow wave, ship space
  float beam = hull(vec3(q.x, 1.0, q.z)) * 2.0, back = 138.0 - q.x;
  if (back < -6.0) return 0.0;
  float n = fbm(q.xz * vec2(0.10, 0.30), 5) + 0.5 * fbm(q.xz * vec2(0.5, 0.9), 4);
  float side = smoothstep(4.0, 0.0, beam) * (0.45 + 0.85 * exp(-sq((back - 6.0) / 22.0)));
  float arm = exp(-sq((abs(q.z) - 3.0 - back * 0.30) / (1.6 + back * 0.045))) * exp(-back / 60.0) * smoothstep(-2.0, 6.0, back);
  return sat(smoothstep(0.55, 1.05, side + 1.15 * arm + n * 0.95));
}

vec3 paint(vec3 q, vec3 n, float id, out vec3 glow) {
  glow = vec3(0);
  if (id == HULL) {
    float streak = 0.75 + 0.35 * noise(vec2(q.x * 0.9, q.y * 0.05)) + 0.15 * noise(q.xy * 0.7);
    float plate = 1.0 - 0.10 * step(0.985, fract(q.x / 11.0)) - 0.08 * step(0.97, fract(q.y / 2.9));
    vec3 c = q.y < 2.7 ? vec3(0.190, 0.046, 0.044) : q.y < 3.0 ? vec3(0.34, 0.34, 0.38) : vec3(0.040, 0.048, 0.125);
    float scupper = abs(fract(q.x / 7.3) - 0.5) * 7.3, run = 5.0 + 6.0 * hash1(floor(q.x / 7.3)), below = deckAt(q.x) - q.y;
    float rust = smoothstep(0.55, 0.0, scupper + 0.3 * noise(q.xy * vec2(1.5, 0.4))) * smoothstep(run, 0.0, below) * 0.7;
    rust = max(rust, 0.4 * smoothstep(0.35, 0.8, noise(vec2(q.x * 0.6, q.y * 0.08) + 9.0)));
    vec2 hawse = (q.xy - vec2(125.0, 11.6)) / vec2(1.3, 1.5);          // anchor pocket and anchor
    float pocket = smoothstep(1.1, 0.9, length(hawse)), anchor = smoothstep(0.12, 0.0, min(box(hawse - vec2(0, -0.3), vec2(0.10, 1.0)), box(hawse - vec2(0, -1.25), vec2(0.75, 0.14))));
    c = mix(mix(c, vec3(0.006), pocket), vec3(0.10, 0.09, 0.10), anchor);
    return mix(c, vec3(0.13, 0.065, 0.045), rust) * streak * plate;
  }
  if (id == BOX) {
    ivec3 cell = ivec3(floor(q.x / BAY + 0.5), floor((q.y - BASE) / TIER), clamp(floor(q.z / ROW + 0.5), -6.0, 6.0));
    vec3 h = hash3(cell + 11);
    vec3 c = h.x < 0.27 ? vec3(0.055, 0.075, 0.23) : h.x < 0.42 ? vec3(0.23, 0.060, 0.050) : h.x < 0.56 ? vec3(0.13, 0.085, 0.25)
      : h.x < 0.70 ? vec3(0.42, 0.42, 0.46) : h.x < 0.83 ? vec3(0.070, 0.13, 0.19) : h.x < 0.90 ? vec3(0.36, 0.17, 0.065) : vec3(0.15, 0.15, 0.19);
    float y = fract((q.y - BASE) / TIER), x = q.x - float(cell.x) * BAY, z = q.z - float(cell.z) * ROW;
    // frame, corrugated panel, then dirt washed down from the top rail
    float seam = smoothstep(0.0, 0.035, min(y, 1.0 - y)), rail = step(0.055, y) * step(y, 0.945) * step(abs(x), 5.85);
    if (abs(n.z) > 0.5) seam *= mix(1.0, 0.62 + 0.38 * smoothstep(-0.5, 0.5, sin(x * 2.0 * PI / 0.56)), rail);
    if (abs(n.x) > 0.5) seam *= smoothstep(0.0, 0.05, abs(z)) * (0.70 + 0.30 * step(0.10, abs(abs(z) - 0.55)));
    float dirt = noise(vec2(q.x * 1.3, q.y * 0.25)) * 0.5 + noise(q * 0.35) * 0.5;
    return c * mix(0.70, 1.15, h.y) * mix(0.10, 1.0, seam) * (0.62 + 0.62 * dirt) * (h.z > 0.85 ? 0.75 : 1.0);
  }
  if (id == HOUSE) {
    if (q.y > 38.6 && q.y < 40.3 && abs(n.y) < 0.5) { if (fract((abs(n.x) > 0.5 ? q.z : q.x) / 1.6) > 0.08) glow = vec3(1.0, 0.66, 0.36) * 0.75; return vec3(0.02); }
    vec2 w = vec2(abs(n.x) > 0.5 ? q.z : q.x, q.y - 14.0) / vec2(2.4, 2.9), f = fract(w); vec3 h = hash3(ivec3(floor(w), 5));
    if (abs(n.y) < 0.5 && q.y < 37.0 && abs(f.x - 0.5) < 0.20 && abs(f.y - 0.55) < 0.16) { if (h.x < 0.42) glow = vec3(1.0, 0.58, 0.26) * mix(0.9, 2.2, h.y); return vec3(0.02); }
    return vec3(0.42, 0.42, 0.46);
  }
  return q.x < -97.0 && q.y > 30.0 ? (abs(q.y - 37.0) < 1.3 ? vec3(0.34, 0.33, 0.38) : vec3(0.055, 0.050, 0.13)) : vec3(0.07, 0.07, 0.08);
}

vec3 lampLight(vec3 q, vec3 n) {
  vec3 sum = vec3(0), at, power;
  for (int i = 0; i < LAMPS; i++) {
    lamp(i, at, power); vec3 l = at - q; float d2 = dot(l, l) + 0.6;
    if (i == 15) power *= 0.4;
    sum += power * sat(dot(n, l) / sqrt(d2)) / d2;
  }
  return sum / PI;
}

vec3 haze(vec3 c, vec3 rd, float t) {
  vec3 air = sky(normalize(vec3(rd.x, 0.012, rd.z)), true);
  return mix(c, air * 0.85, 1.0 - exp(-t / 4600.0));
}

void main() {
  seedPixel();
  vec2 uv;
  vec3 ro = EYE, rd = cameraRay(EYE, EYE + vec3(0, 0.040, 1), FOV, uv), first = rd, sum = vec3(0), path = vec3(1);
  float reach = 0.0; bool mirror = true;             // diffuse bounces see the brighter sky outside the frame
  for (int bounce = 0; bounce < 4; bounce++) {
    float id, t = shipMarch(toShip(ro - SHIP), toShip(rd), id), s = seaMarch(ro, rd);
    if (s > 0.0 && (t < 0.0 || s < t)) { t = s; id = SEA; }
    if (bounce == 0) reach = id == 0.0 ? 0.0 : t;
    if (id == 0.0) { sum += path * sky(rd, mirror); break; }
    vec3 p = ro + rd * t, q = toShip(p - SHIP);
    if (id == SEA) {
      vec3 w = swell(p.xz), n = normalize(vec3(-w.y, 1, -w.z));
      if (dot(n, rd) > -0.01) n = normalize(n - rd * (dot(n, rd) + 0.01));
      if (rand1() < foamAt(q)) { path *= 0.62; mirror = false; ro = p + vec3(0, 0.05, 0); rd = cosineRay(vec3(0, 1, 0)); sum += path * lampLight(q, vec3(0, 1, 0)); continue; }
      float f = fresnel(-dot(n, rd), 0.02);
      vec3 r = reflect(rd, n); r.y = abs(r.y) + 0.002; r = normalize(r);
      // lamps are too small to hit by chance, so their glitter is evaluated on a rough facet
      vec3 at, power, local = toShip(n), eye = toShip(-rd);
      for (int i = 0; i < LAMPS; i++) {
        lamp(i, at, power); vec3 l = at - q; float d2 = dot(l, l); vec3 h = normalize(normalize(l) + eye);
        float c = sat(dot(local, h)), a2 = sq(0.075), D = a2 / (PI * sq(c * c * (a2 - 1.0) + 1.0));
        sum += path * power * D * f / (4.0 * max(-dot(n, rd), 0.12)) * sat(dot(local, l) / sqrt(d2)) / d2;
      }
      sum += path * (1.0 - f) * vec3(0.0016, 0.0026, 0.0075);
      path *= f; ro = p + vec3(0, 0.05, 0); rd = r;
      continue;
    }
    vec3 ld = toShip(rd), n = vec3(0);
    float e = 0.01 + 0.0001 * t;
    for (int i = 0; i < 4; i++) { vec3 k = 0.5773 * (2.0 * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.0); n += k * ship(q + k * e).x; }
    n = normalize(n);
    if (id == BOX && abs(n.z) > 0.8) n = normalize(n + vec3(0.55 * cos(q.x * 2.0 * PI / 0.56), 0, 0));
    vec3 glow, albedo = paint(q, abs(n.x) > abs(n.z) ? vec3(1, 0, 0) : n, id, glow);
    sum += path * (glow + albedo * lampLight(q, n));
    float f = fresnel(-dot(n, ld), 0.03) * 0.5;
    vec3 out3;
    if (rand1() < f) out3 = coneRay(reflect(ld, n), 0.25); else { path *= albedo; mirror = false; out3 = cosineRay(n); }
    ro = p + toWorld(n) * 0.05; rd = toWorld(out3);
  }
  if (reach > 0.0) sum = haze(sum, first, reach);
  // lamps seen directly: small discs, softened by the bloom
  vec3 lo = toShip(EYE - SHIP), ld = toShip(first), at, power;
  for (int i = 0; i < LAMPS; i++) {
    lamp(i, at, power); vec3 l = at - lo; float along = dot(l, ld), off = length(l - ld * along);
    if (reach == 0.0 || along < reach + 1.2) sum += power * 0.45 * smoothstep(0.26, 0.14, off);
  }
  emit(sum);
}
