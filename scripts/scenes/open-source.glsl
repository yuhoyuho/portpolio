// Open source: glass branches that leave and rejoin one main line, lit from within at each merge.
// Units are metres, x right, y up, z into the picture. Graph space: u along the main line, v across.

//@ main spp=512 exposure=1.0 bloom=0.10
const vec3 EYE = vec3(0.0, 1.02, -2.5), TARGET = vec3(0.0, 0.31, 0.4);
const float FOV = radians(33.0), LENS = 0.017;
const vec2 ORIGIN = vec2(0.155, 0.25), ALONG = normalize(vec2(0.275, 0.944));   // the main line recedes
const float R = 0.034;

// Merge points: position along the main line and brightness.
const vec2 MERGES[4] = vec2[](vec2(-0.75, 0.6), vec2(0.40, 1.0), vec2(2.15, 1.0), vec2(4.3, 1.3));
vec2 toGraph(vec2 p) { p -= ORIGIN; return vec2(dot(p, ALONG), dot(p, vec2(ALONG.y, -ALONG.x))); }

float ease(float a, float b, float x) { x = sat((x - a) / (b - a)); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

// One branch: lateral offset and radius at u. It thins to nothing inside the main line once merged.
void tube(inout float d, vec3 q, float lane, float rise, float from, float leave, float join, float at) {
  float away = ease(from, leave, q.x) * (1.0 - ease(join, at, q.x)), e = 0.01;
  float next = ease(from, leave, q.x + e) * (1.0 - ease(join, at, q.x + e));
  float bend = lane * (next - away) / e, r = R * 0.74 * mix(0.35, 1.0, smoothstep(0.0, R, abs(lane) * away));
  float side = (q.z - lane * away) / sqrt(1.0 + bend * bend);
  d = smin(d, length(vec2(side, q.y - R - rise * away)) - r, 0.022);
}

float glass(vec3 p) {
  vec2 h = toGraph(p.xz);
  vec3 q = vec3(h.x, p.y, h.y);
  float d = length(q.yz - vec2(R, 0)) - R;
  tube(d, q, 0.26, 0.0, -9.0, -8.0, -1.90, -0.35);
  tube(d, q, -0.26, 0.0, -1.70, -0.50, -0.60, 0.80);
  tube(d, q, 0.27, 0.0, -0.10, 1.10, 1.10, 2.70);
  tube(d, q, -0.40, 0.0, -9.0, -8.0, 0.70, 5.20);
  tube(d, q, 0.52, 0.0, -9.0, -8.0, 3.20, 8.50);
  tube(d, q, -0.26, 0.0, 4.80, 6.50, 7.00, 9.50);
  return d;
}

vec3 emission(vec3 p, float d) {
  vec2 h = toGraph(p.xz);
  float r = max(d + 0.90 * R, 0.0) / R, core = exp(-sq(r / 0.13)), halo = exp(-sq(r / 0.45));
  float quiet = mix(1.0, 0.36, smoothstep(0.03, 0.0, abs(h.y)));       // the main line would clip otherwise
  vec3 sum = vec3(0);
  for (int i = 0; i < 4; i++) {
    float a = length(vec2(h.x - MERGES[i].x, h.y * 1.3)), near = exp(-a / 0.12), far = exp(-a / 0.55);
    sum += MERGES[i].y * (vec3(1.0, 0.47, 0.19) * 330.0 * near + vec3(0.36, 0.20, 1.0) * 46.0 * far);
  }
  return (sum + vec3(0.30, 0.20, 1.0) * 3.0) * (core + 0.05 * halo) * quiet;
}

// A dark studio: two long soft boxes and a low violet backdrop on the right.
vec3 studio(vec3 d) {
  float right = smoothstep(-0.5, 0.75, d.x);
  vec3 c = vec3(0.0015, 0.0018, 0.005) + vec3(0.070, 0.045, 0.165) * right * exp(-abs(d.y) * 11.0) * step(0.0, d.z);
  vec2 at = degrees(vec2(atan(d.x, d.z), asin(clamp(d.y, -1.0, 1.0))));
  c += vec3(0.50, 0.52, 1.0) * 5.0 * smoothstep(17.0, 13.0, abs(at.x - 38.0)) * smoothstep(6.0, 4.5, abs(at.y - 27.0));
  c += vec3(0.42, 0.30, 1.0) * 2.5 * smoothstep(30.0, 22.0, abs(at.x + 75.0)) * smoothstep(14.0, 9.0, abs(at.y - 32.0));
  return c;
}

void main() {
  seedPixel();
  vec2 uv;
  vec3 ro = EYE, rd = cameraRay(EYE, TARGET, FOV, uv);
  vec3 axis = normalize(TARGET - EYE), s = normalize(cross(vec3(0, 1, 0), axis)), up = cross(axis, s);
  float focus = 3.36 / dot(rd, axis);
  vec2 r = rand2(); float a = 2.0 * PI * r.x;
  vec3 lens = (s * cos(a) + up * sin(a)) * sqrt(r.y) * LENS;
  rd = normalize(rd * focus - lens); ro += lens;

  vec3 sum = vec3(0), path = vec3(1);
  float inside = 1.0;
  for (int bounce = 0; bounce < 9; bounce++) {
    float floorAt = rd.y < 0.0 && inside > 0.0 ? -ro.y / rd.y : 1e3, t = 0.003, d = 1.0;
    bool hit = false;
    for (int i = 0; i < 130; i++) {
      d = glass(ro + rd * t) * inside;
      if (d < 0.0004) { hit = true; break; }
      t += d * 0.8;
      if (t > min(floorAt, 14.0)) break;
    }
    if (inside < 0.0) {
      for (int i = 0; i < 5; i++) { vec3 p = ro + rd * t * (float(i) + rand1()) / 5.0; sum += path * emission(p, glass(p)) * t / 5.0; }
      path *= exp(-t * vec3(2.6, 3.4, 1.0));
    }
    if (!hit) {
      if (floorAt > 100.0) { sum += path * studio(rd); break; }
      vec3 p = ro + rd * floorAt;
      float worn = 0.022 + 0.045 * smoothstep(-0.3, 0.5, fbm(p.xz * 1.7, 4));
      vec3 n = normalize(vec3(0, 1, 0) + worn * (coneRay(vec3(0, 1, 0), 1.0) - vec3(0, 1, 0)));
      // the stone itself catches a little of the light pooled around each merge
      vec2 h = toGraph(p.xz); float stone = 0.075 * (1.0 + 0.6 * fbm(p.xz * 26.0, 4));
      for (int i = 0; i < 4; i++) {
        vec2 e = h - vec2(MERGES[i].x, 0); float q = dot(e, e) + 0.0016;
        sum += path * stone * MERGES[i].y * (vec3(1.0, 0.45, 0.22) * 0.0045 / (q * sqrt(q)) * 0.05 + vec3(0.30, 0.18, 1.0) * 0.012 / (q + 0.02));
      }
      path *= fresnel(-rd.y, 0.045);
      rd = reflect(rd, n); rd.y = abs(rd.y); ro = p + vec3(0, 0.0005, 0);
    } else {
      vec3 p = ro + rd * t, n = vec3(0);
      for (int i = 0; i < 4; i++) { vec3 k = 0.5773 * (2.0 * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.0); n += k * glass(p + k * 0.0008); }
      n = normalize(normalize(n) + 0.014 * (hash3(ivec3(rand2() * 1e6, 1)) - 0.5)) * inside;
      float eta = inside > 0.0 ? 1.0 / 1.48 : 1.48;
      vec3 bent = refract(rd, n, eta);
      float f = bent == vec3(0) ? 1.0 : fresnel(inside > 0.0 ? -dot(rd, n) : abs(dot(bent, n)), 0.0375);
      if (rand1() < f) { rd = reflect(rd, n); ro = p + n * 0.0015; }
      else { rd = bent; ro = p - n * 0.0015; inside = -inside; }
    }
    if (max(path.x, max(path.y, path.z)) < 0.003) break;
  }
  emit(min(sum, vec3(24.0)));
}
