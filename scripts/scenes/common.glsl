// Shared by every pass: uniforms, random numbers, noise, sampling helpers.
uniform vec2 resolution;
uniform float layer;
uniform int iFrame;
#ifdef FRAGMENT
out vec4 color;
#define PIXEL gl_FragCoord.xy
#else
#define PIXEL vec2(0)
#endif

const float PI = 3.14159265359;

float sat(float x) { return clamp(x, 0.0, 1.0); }
vec3 sat(vec3 x) { return clamp(x, 0.0, 1.0); }
float sq(float x) { return x * x; }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }

// ---- hashes --------------------------------------------------------------------------------
uint hashu(uint x) { x = x * 747796405u + 2891336453u; x = ((x >> ((x >> 28) + 4u)) ^ x) * 277803737u; return (x >> 22) ^ x; }
uint hashu(ivec3 p) { return hashu(uint(p.x) + hashu(uint(p.y) + hashu(uint(p.z)))); }
float unit(uint x) { return float(x >> 8) / 16777216.0; }
float hash1(float p) { return unit(hashu(floatBitsToUint(p))); }
float hash1(ivec2 p) { return unit(hashu(ivec3(p, 0))); }
float hash1(ivec3 p) { return unit(hashu(p)); }
vec2 hash2(ivec2 p) { uint h = hashu(ivec3(p, 7)); return vec2(unit(h), unit(hashu(h))); }
vec3 hash3(ivec3 p) { uint h = hashu(p); uint g = hashu(h); return vec3(unit(h), unit(g), unit(hashu(g))); }

// ---- Owen-scrambled Sobol points (Burley 2020), one scramble per pixel and dimension pair ---
uint pixelSeed, dimension;
uint reverseBits(uint x) {
  x = (x >> 16) | (x << 16);
  x = ((x & 0x00ff00ffu) << 8) | ((x & 0xff00ff00u) >> 8);
  x = ((x & 0x0f0f0f0fu) << 4) | ((x & 0xf0f0f0f0u) >> 4);
  x = ((x & 0x33333333u) << 2) | ((x & 0xccccccccu) >> 2);
  return ((x & 0x55555555u) << 1) | ((x & 0xaaaaaaaau) >> 1);
}
uint scramble(uint x, uint seed) {
  x = reverseBits(x);
  x += seed; x ^= x * 0x6c50b47cu; x ^= x * 0xb82f1e52u; x ^= x * 0xc7afe638u; x ^= x * 0x8d22f6e6u;
  return reverseBits(x);
}
vec2 rand2() {
  uint seed = hashu(pixelSeed + hashu(dimension++));
  uint index = scramble(uint(iFrame), seed);
  uint x = reverseBits(index), y = 0u;
  for (uint v = 1u << 31, i = index; i != 0u; i >>= 1, v ^= v >> 1) if ((i & 1u) != 0u) y ^= v;
  return vec2(unit(scramble(x, hashu(seed + 1u))), unit(scramble(y, hashu(seed + 2u))));
}
float rand1() { return rand2().x; }
void seedPixel() { pixelSeed = hashu(ivec3(PIXEL, 91)); dimension = 0u; }

// ---- value and gradient noise ----------------------------------------------------------------
vec2 grad2(ivec2 p) { float a = hash1(p) * 2.0 * PI; return vec2(cos(a), sin(a)); }
float noise(vec2 p) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return 1.4 * mix(mix(dot(grad2(i), f), dot(grad2(i + ivec2(1, 0)), f - vec2(1, 0)), u.x),
                   mix(dot(grad2(i + ivec2(0, 1)), f - vec2(0, 1)), dot(grad2(i + 1), f - 1.0), u.x), u.y);
}
float fbm(vec2 p, int octaves) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < octaves; i++) { sum += amp * noise(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p + 17.3; amp *= 0.5; }
  return sum;
}
float noise(vec3 p) {
  ivec3 i = ivec3(floor(p)); vec3 f = fract(p), u = f * f * (3.0 - 2.0 * f);
  const ivec2 e = ivec2(0, 1);
  return mix(mix(mix(hash1(i), hash1(i + e.yxx), u.x), mix(hash1(i + e.xyx), hash1(i + e.yyx), u.x), u.y),
             mix(mix(hash1(i + e.xxy), hash1(i + e.yxy), u.x), mix(hash1(i + e.xyy), hash1(i + 1), u.x), u.y), u.z);
}

// ---- sampling and shading --------------------------------------------------------------------
mat3 basis(vec3 n) {
  float s = n.z >= 0.0 ? 1.0 : -1.0, a = -1.0 / (s + n.z), b = n.x * n.y * a;
  return mat3(vec3(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3(b, s + n.y * n.y * a, -n.y), n);
}
vec3 cosineRay(vec3 n) {
  vec2 r = rand2(); float a = 2.0 * PI * r.x, q = sqrt(r.y);
  return basis(n) * vec3(q * cos(a), q * sin(a), sqrt(1.0 - r.y));
}
vec3 coneRay(vec3 d, float radius) {
  vec2 r = rand2(); float a = 2.0 * PI * r.x, q = sqrt(r.y) * radius;
  return normalize(d + basis(d) * vec3(q * cos(a), q * sin(a), 0.0));
}
float fresnel(float cosine, float f0) { return f0 + (1.0 - f0) * pow(1.0 - sat(cosine), 5.0); }
vec2 boxHit(vec3 ro, vec3 rd, vec3 lo, vec3 hi) {
  vec3 a = (lo - ro) / rd, b = (hi - ro) / rd, n = min(a, b), f = max(a, b);
  return vec2(max(max(n.x, n.y), n.z), min(min(f.x, f.y), f.z));
}

// Pinhole ray through this pixel with a Blackman-Harris-like jitter. fov is horizontal, x is right.
vec3 cameraRay(vec3 eye, vec3 target, float fov, out vec2 uv) {
  vec2 r = rand2() + rand2() - 1.0;
  uv = (PIXEL + r * 0.8 - 0.5 * resolution) / resolution.x * 2.0;
  vec3 f = normalize(target - eye), s = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, s);
  return normalize(f + (uv.x * s + uv.y * u) * tan(fov * 0.5));
}

#ifdef FRAGMENT
// Adds one sample; the clamp keeps rare bright paths from becoming fireflies.
void emit(vec3 radiance) { color = any(isnan(radiance)) || any(isinf(radiance)) ? vec4(0) : vec4(min(radiance, vec3(60.0)), 1.0); }
#endif
