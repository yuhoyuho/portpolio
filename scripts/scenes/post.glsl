// One grade for the whole series: bloom, AgX-style curve, navy floor, vignette.
uniform sampler2D picture;
uniform float samples, exposure, bloom;

vec3 fetchBloom(vec2 uv) {
  vec3 sum = vec3(0); float total = 0.0;
  for (int level = 2; level < 8; level++) {
    vec2 size = resolution / exp2(float(level)), p = uv * size;
    vec3 blur = vec3(0); float w = 0.0;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
      vec2 q = floor(p) + 0.5 + vec2(x, y), d = q - p; float g = exp(-dot(d, d) * 0.7);
      blur += g * textureLod(picture, q / size, float(level)).rgb; w += g;
    }
    float weight = 1.0 / (1.0 + 0.35 * float(level - 2));
    sum += weight * blur / w; total += weight;
  }
  return sum / total / samples;
}

vec3 agx(vec3 c) {
  c = mat3(0.842479062, 0.042328242, 0.042375655, 0.0784336, 0.878468636, 0.0784336, 0.079223745, 0.079166127, 0.879142974) * max(c, 0.0);
  c = sat((log2(max(c, 1e-6)) + 12.47393) / 16.5);
  vec3 c2 = c * c, c4 = c2 * c2;
  return 15.5 * c4 * c2 - 40.14 * c4 * c + 31.96 * c4 - 6.868 * c2 * c + 0.4298 * c2 + 0.1191 * c - 0.00232;
}
vec3 agxOut(vec3 c) {
  return mat3(1.196879005, -0.052896852, -0.052971636, -0.098020881, 1.151903130, -0.098043450, -0.099029744, -0.098961177, 1.151073673) * c;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec3 c = textureLod(picture, uv, 0.0).rgb / samples;
  c = mix(c, fetchBloom(uv), bloom) * exposure;
  vec2 v = (uv - vec2(0.56, 0.5)) * vec2(1.0, 0.8);
  c *= exp(-1.1 * dot(v, v));
  c = agx(c);
  c = pow(max(c, 0.0), vec3(1.18));                 // a little more contrast than the neutral curve
  c = mix(vec3(luma(c)), c, 1.22);
  c *= mix(vec3(0.80, 0.96, 1.08), vec3(1.05, 1.0, 0.95), smoothstep(0.08, 0.55, luma(c)));   // navy shadows, warm lights
  c = agxOut(c);
  const vec3 ink = vec3(6, 7, 14) / 255.0;          // the page background is the blackest black
  c = ink + (1.0 - ink) * sat(c);
  float d = hash1(ivec2(gl_FragCoord.xy)) + hash1(ivec2(gl_FragCoord.yx) + 4099) - 1.0;
  color = vec4(c + d / 255.0, 1.0);
}
