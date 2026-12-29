// TripRush: the wing seen from a window seat behind it, over a sea of clouds at sunset.
// Units are metres. The aircraft flies towards +x (right), +z points out along the wing, y is up,
// and the eye is the origin. Cloud heights are therefore negative.

//@ billow 256x256x256 rgba8 repeat
// Tileable cloud noise: soft Perlin-Worley mass, then two finer bands of cauliflower detail.
float cell3(ivec3 p, int period) { return hash1((p % period + period) % period + period * 101); }
float perlin(vec3 p, int period) {
  p *= float(period); ivec3 i = ivec3(floor(p)); vec3 f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float sum = 0.0;
  for (int k = 0; k < 8; k++) {
    ivec3 o = ivec3(k & 1, (k >> 1) & 1, k >> 2), c = (i + o) % period; vec3 g = normalize(hash3(c + period * 57) - 0.5), w = mix(1.0 - u, u, vec3(o));
    sum += w.x * w.y * w.z * dot(g, f - vec3(o));
  }
  return sum;
}
float worley(vec3 p, int period) {
  p *= float(period); ivec3 i = ivec3(floor(p)); vec3 f = fract(p); float best = 9.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec3 o = ivec3(x, y, z); vec3 d = vec3(o) + hash3((i + o + period) % period + period * 31) - f; best = min(best, dot(d, d));
  }
  return 1.0 - sqrt(best);
}
void main() {
  vec3 p = vec3(PIXEL / resolution, layer);
  float soft = 0.5 + 0.75 * (perlin(p, 4) + 0.5 * perlin(p, 8) + 0.25 * perlin(p, 16));
  float lumps = 0.6 * worley(p, 4) + 0.27 * worley(p, 8) + 0.13 * worley(p, 16);
  float fine = 0.6 * worley(p, 12) + 0.27 * worley(p, 24) + 0.13 * worley(p, 40);
  color = vec4(soft, lumps, fine, 1);
}

//@ main spp=192 exposure=0.80 bloom=0.09
const float FOV = radians(55.0), LOOK = radians(10.0), DROP = radians(0.5);
const vec3 SUN = normalize(vec3(sin(radians(24.0)), 0.014, cos(radians(24.0))));
const vec3 SUNLIGHT = vec3(1.0, 0.40, 0.17) * 1.35;

vec3 sky(vec3 d, float sun) {
  float up = d.y + 0.018, near = max(dot(d, SUN), 0.0);
  float side = pow(sat(dot(normalize(d.xz + 1e-5), normalize(SUN.xz)) * 0.5 + 0.5), 10.0), h = max(up, 0.0);
  vec3 c = mix(vec3(0.005, 0.006, 0.021), vec3(0.016, 0.017, 0.066), side);
  c += mix(vec3(0.008, 0.010, 0.036), vec3(0.115, 0.068, 0.190), side) * exp(-h * 6.5);
  c += mix(vec3(0.002, 0.001, 0.004), vec3(1.0, 0.33, 0.11) * 0.62, side * side * side) * exp(-h * 19.0);
  c += sun * vec3(1.0, 0.42, 0.16) * (0.28 * pow(near, 70.0) + 1.1 * pow(near, 900.0) + 14.0 * pow(near, 60000.0));
  return c;
}
vec3 sky(vec3 d) { return sky(d, 1.0); }

// ---- clouds ----------------------------------------------------------------------------------------
float altitude(vec3 p) { return p.y + dot(p.xz, p.xz) / 12.74e6; }    // over a round earth

float density(vec3 p, bool detail) {
  float y = altitude(p);
  if (y > -560.0 || y < -1750.0) return 0.0;
  float broad = textureLod(billow, vec3(p.xz / 15000.0, 0.37).xzy, 0.0).x, mid = textureLod(billow, vec3(p.xz / 5200.0 + 0.2, 0.71).xzy, 0.0).y;
  float top = -1330.0 + 760.0 * smoothstep(0.30, 0.80, broad) * mid + 330.0 * (mid - 0.45);
  p.xy = mat2(0.921, 0.391, -0.391, 0.921) * p.xy; p.yz = mat2(0.875, 0.485, -0.485, 0.875) * p.yz;   // keeps voxel rows off the horizontal
  vec4 n = textureLod(billow, p / vec3(2300.0, 1900.0, 2300.0), 0.0);
  float d = (top - y) / 300.0 + 1.9 * (n.y - 0.52) + 0.5 * (n.x - 0.5);
  if (detail && d > -0.4 && d < 1.2) {
    vec4 f = textureLod(billow, p / vec3(690.0, 610.0, 690.0), 0.0);
    d += 0.62 * (f.y - 0.5) + 0.26 * (textureLod(billow, p / 310.0, 0.0).z - 0.5);
  }
  return smoothstep(0.0, 0.55, d);
}

float phase(float c, float g) { return (1.0 - g * g) / (4.0 * PI * pow(1.0 + g * g - 2.0 * g * c, 1.5)); }

vec3 clouds(vec3 rd, vec3 behind) {
  const float SIGMA = 0.028;
  float a = dot(rd.xz, rd.xz) / 12.74e6, b = rd.y, disc = b * b - 4.0 * a * 560.0;
  if (b >= 0.0 || disc < 0.0) return behind;
  float t = (-b - sqrt(disc)) / (2.0 * a), clear = 1.0, c = dot(rd, SUN);
  t = max(t, 400.0);
  vec3 sum = vec3(0), air = sky(normalize(vec3(rd.x, 0.004, rd.z)), 0.15);
  vec2 shift = rand2();
  vec3 warm = SUNLIGHT * mix(0.10, 1.0, smoothstep(-0.34, 0.42, rd.x));      // the far left lies in the dusk
  vec3 above = vec3(0.012, 0.014, 0.050) + sky(normalize(vec3(rd.x * 0.3, 0.8, 0.3))) * 1.4 + sky(normalize(vec3(SUN.x, 0.12, SUN.z))) * 0.10;
  for (int i = 0; i < 170; i++) {
    float stride = max(26.0, t * 0.0125);
    vec3 p = rd * (t + stride * shift.x);
    float y = altitude(p), d = density(p, true);
    if (d > 0.002) {
      // optical depth towards the sun, in growing steps
      float depth = 0.0, s = 0.0, ds = 30.0, offset = fract(shift.y + float(i) * 0.618034);
      for (int k = 0; k < 8; k++) { depth += density(p + SUN * (s + ds * offset), k < 3) * ds; s += ds; ds *= 1.75; }
      depth *= SIGMA;
      // successive scattering orders: dimmer, less absorbed, less directional
      float light = 0.0, energy = 1.0, reach = 1.0, g = 1.0;
      for (int k = 0; k < 4; k++) { light += energy * exp(-depth * reach) * mix(phase(c, 0.78 * g), phase(c, -0.2 * g), 0.35); energy *= 0.55; reach *= 0.32; g *= 0.5; }
      vec3 source = warm * light * 2.6 + above * (0.10 + 0.90 * smoothstep(-1650.0, -700.0, y)) * (1.0 - 0.55 * d);
      float through = exp(-d * SIGMA * stride);
      float fog = 1.0 - exp(-t / 42000.0);
      sum += clear * (1.0 - through) * mix(source, air, fog);
      clear *= through;
      if (clear < 0.01) break;
    }
    t += stride;
    if (y < -1760.0 || t > 160000.0) break;
  }
  return sum + clear * mix(behind, air, rd.y < -0.02 ? 1.0 : 0.0);
}

// ---- wing --------------------------------------------------------------------------------------------
// The span line runs outwards, bends up through a blended arc and ends in the winglet. Points are
// unrolled along it into (chordwise x, arc length s, height above the chord plane n).
const float ARC_AT = 15.0, ARC_R = 1.25, ARC_TURN = 1.32, TIP = 18.3;
vec3 unroll(vec3 p) {
  p.y += 2.75 - 0.0032 * p.z * p.z;
  vec2 q = rot(radians(5.0)) * p.zy;            // q.x along the span, q.y above it
  if (q.x < ARC_AT) return vec3(p.x, q.x, q.y);
  vec2 c = vec2(q.x - ARC_AT, ARC_R - q.y);
  float a = atan(c.x, c.y);
  if (a < ARC_TURN && c.y > -2.0) return vec3(p.x, ARC_AT + ARC_R * a, ARC_R - length(c));
  vec2 d = vec2(cos(ARC_TURN), sin(ARC_TURN)), e = q - vec2(ARC_AT + ARC_R * d.y, ARC_R - ARC_R * d.x);
  return vec3(p.x, ARC_AT + ARC_R * ARC_TURN + dot(e, d), dot(e, vec2(-d.y, d.x)));
}
vec2 chordAt(float s) {                          // leading edge x and chord length
  float lead = 13.2 - 0.52 * min(s, ARC_AT) - 0.74 * max(s - ARC_AT, 0.0);
  float chord = s < 5.6 ? mix(8.2, 4.7, s / 5.6) : mix(4.7, 1.72, sat((s - 5.6) / (ARC_AT - 5.6)));
  chord -= 0.27 * max(s - ARC_AT, 0.0);
  float cut = chord * (1.0 - sqrt(max(1.0 - sq(max(s - 17.0, 0.0) / (TIP + 0.02 - 17.0)), 0.0)));   // leading edge sweeps into a rounded tip
  return vec2(lead - cut, chord - cut);
}
float profile(float u, float thick) { u = sat(u); return 5.0 * thick * (0.2969 * sqrt(u) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1030 * u * u * u * u); }

float wing(vec3 p) {
  vec3 w = unroll(p); vec2 c = chordAt(w.y);
  float u = (c.x - w.x) / c.y, thick = mix(0.125, 0.085, sat(w.y / 15.0));
  float camber = 0.018 * c.y * (1.0 - sq(2.0 * sat(u) - 0.9)) * step(w.y, 16.0);
  float skin = abs(w.z - camber) - c.y * profile(u, thick) - 0.004;
  float d = max(max(skin * 0.8, (abs(w.x - c.x + 0.5 * c.y) - 0.5 * c.y) * 0.8), w.y - TIP);
  // flap track fairings: slim canoes under the wing whose tails show behind the trailing edge
  for (int i = 0; i < 3; i++) {
    float s = i == 0 ? 6.6 : i == 1 ? 9.6 : 12.4; vec2 k = chordAt(s); float size = mix(1.0, 0.62, float(i) / 2.0);
    vec3 q = vec3(w.x - (k.x - k.y * 0.86), w.y - s, w.z + 0.20 * size);
    float along = q.x / (1.55 * size), body = 0.21 * size * sqrt(max(1.0 - along * along, 0.0)) * mix(0.75, 1.0, sat(along + 0.6));
    d = min(d, max((length(q.yz * vec2(1.0, 0.8)) - body) * 0.5, abs(q.x) - 1.55 * size));
  }
  // static wicks
  float sw = clamp(floor((w.y - 11.0) / 0.9 + 0.5), 0.0, 4.0) * 0.9 + 11.0; vec2 k = chordAt(sw);
  float back = k.x - k.y - w.x;
  d = min(d, max(length(vec2(w.y - sw, w.z)) - 0.005, abs(back - 0.10) - 0.14));
  return d;
}

float line(float x, float width) { return smoothstep(width, width * 0.35, abs(x)); }
vec3 paint(vec3 p, vec3 n, out float gloss) {
  vec3 w = unroll(p); vec2 c = chordAt(w.y); float u = (c.x - w.x) / c.y, s = w.y, px = 0.010 + 0.0006 * length(p);
  vec3 a = vec3(0.42, 0.43, 0.47); gloss = 0.16;
  if (u > 0.14 && u < 0.62 && s < 14.6) a = vec3(0.31, 0.32, 0.36);
  if (u < 0.085) { a = vec3(0.62, 0.62, 0.66); gloss = 0.07; }
  float seams = max(line((u - 0.135) * c.y, px), max(line((u - 0.63) * c.y, px), s < 12.8 ? line((u - 0.76) * c.y, px) : 0.0));
  float cross0 = u > 0.63 ? min(min(abs(s - 5.9), abs(s - 9.7)), min(abs(s - 12.8), min(abs(s - 14.4), abs(s - 7.8)))) : abs(mod(s, 2.35) - 1.17) + (u < 0.135 || s > 14.0 ? 0.0 : 0.35 * step(0.5, fract(s * 0.21)));
  seams = max(seams, line(cross0, px * 0.8) * step(s, 15.0));
  a *= 1.0 - 0.72 * seams;
  a *= 0.90 + 0.16 * noise(vec2(s * 1.7, u * 2.0)) + 0.10 * noise(vec2(s * 14.0, u * 3.0));
  if (s > 15.9) a = mix(a, vec3(0.055, 0.045, 0.20), smoothstep(15.9, 15.93, s + 0.10 * (u - 0.5) * c.y));
  return a;
}

float hitWing(vec3 ro, vec3 rd, float far) {
  vec2 span = boxHit(ro, rd, vec3(-1.0, -3.8, 0.6), vec3(14.0, 4.2, 18.5));
  if (span.x > span.y || span.y < 0.0) return -1.0;
  float t = max(span.x, 0.0) + 0.01;
  for (int i = 0; i < 150; i++) {
    float d = wing(ro + rd * t);
    if (d < 0.0006 + 0.00008 * t) return t;
    t += d * 0.6;
    if (t > min(span.y, far)) break;
  }
  return -1.0;
}

// What the wing sees below the horizon: the cloud deck, averaged.
vec3 surround(vec3 d) {
  vec3 deck = sky(normalize(vec3(d.x, 0.05, d.z))) * 0.42 + vec3(0.010, 0.010, 0.030);
  vec3 dome = sky(vec3(d.x, max(d.y, 0.0), d.z)) + vec3(0.050, 0.052, 0.135) * smoothstep(0.0, 0.5, d.y);
  return mix(deck, dome, smoothstep(-0.03, 0.01, d.y));
}

void main() {
  seedPixel();
  vec2 uv;
  vec3 ro = vec3(0), rd = cameraRay(vec3(0), vec3(sin(LOOK), -tan(DROP), cos(LOOK)), FOV, uv), sum = vec3(0), path = vec3(1);
  float t = hitWing(ro, rd, 40.0);
  if (t < 0.0) { emit(clouds(rd, sky(rd))); return; }
  for (int bounce = 0; bounce < 3; bounce++) {
    if (bounce > 0) t = hitWing(ro, rd, 40.0);
    if (t < 0.0) { sum += path * surround(rd); break; }
    vec3 p = ro + rd * t, n = vec3(0); float gloss, e = 0.002 + 0.0002 * t;
    for (int i = 0; i < 4; i++) { vec3 k = 0.5773 * (2.0 * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.0); n += k * wing(p + k * e); }
    n = normalize(n);
    vec3 albedo = paint(p, n, gloss);
    ro = p + n * 0.004;
    vec3 l = coneRay(SUN, 0.02), h = normalize(l - rd);
    float nl = dot(n, l), f = fresnel(-dot(n, rd), 0.05);
    if (nl > 0.0 && hitWing(ro, l, 40.0) < 0.0) {
      float a2 = sq(sq(gloss + 0.12)), nh = dot(n, h), D = a2 / (PI * sq(nh * nh * (a2 - 1.0) + 1.0));
      sum += path * SUNLIGHT * 2.2 * nl * (albedo / PI + D * fresnel(dot(h, l), 0.05) / (4.0 * max(nl, 0.05) * max(-dot(n, rd), 0.05)) * 0.25);
    }
    if (rand1() < f) rd = coneRay(reflect(rd, n), gloss * 0.6); else { path *= albedo; rd = cosineRay(n); }
    if (dot(rd, n) < 0.0) rd = reflect(rd, n);
  }
  emit(sum);
}
