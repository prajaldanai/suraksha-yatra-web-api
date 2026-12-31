// GLSL used by film.ts. A "plate" is a finished picture of the road (made in Blender from
// real elevation data). The vehicles are drawn live, so they need the same camera, the same
// haze and the same colour treatment as the picture they stand in.

/** Colour treatment of the plates: AgX tone curve, then a little contrast and saturation. */
export const grade = /* glsl */ `
  vec3 filmAgx(vec3 color) {
    const mat3 toRec2020 = mat3(0.6274, 0.0691, 0.0164, 0.3293, 0.9195, 0.0880, 0.0433, 0.0113, 0.8956);
    const mat3 fromRec2020 = mat3(1.6605, -0.1246, -0.0182, -0.5876, 1.1329, -0.1006, -0.0728, -0.0083, 1.1187);
    const mat3 inset = mat3(0.856627153315983, 0.137318972929847, 0.11189821299995, 0.0951212405381588, 0.761241990602591, 0.0767994186031903, 0.0482516061458583, 0.101439036467562, 0.811302368396859);
    const mat3 outset = mat3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826, -0.11060664309660323, 1.157823702216272, -0.11060664309660294, -0.016493938717834573, -0.016493938717834257, 1.2519364065950405);
    vec3 x = inset * (toRec2020 * color);
    x = clamp((log2(max(x, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0);
    vec3 x2 = x * x;
    vec3 x4 = x2 * x2;
    x = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
    x = pow(max(outset * x, 0.0), vec3(2.2));
    return clamp(fromRec2020 * x, 0.0, 1.0);
  }

  vec3 filmGrade(vec3 color, vec3 look) {
    vec3 c = filmAgx(color * look.x);
    float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = clamp(mix(vec3(grey), c, look.y), 0.0, 1.0);
    c = mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    return clamp((c - 0.5) * look.z + 0.5, 0.0, 1.0);
  }
`;

/** Soft clouds, made from noise. */
const clouds = /* glsl */ `
  // Whole numbers only, so that neighbouring squares always agree on their shared corner.
  float hash(vec2 p) {
    ivec2 cell = ivec2(p);
    uint n = uint(cell.x) * 1597334673u ^ uint(cell.y) * 3812015801u;
    n = (n ^ (n >> 15u)) * 2246822519u;
    n = (n ^ (n >> 13u)) * 3266489917u;
    return float((n ^ (n >> 16u)) >> 8u) / 16777216.0;
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float clouds(vec2 p) {
    float sum = 0.0;
    float size = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += noise(p) * size;
      p = p * 2.03 + vec2(17.1, 9.2);
      size *= 0.5;
    }
    return sum;
  }
`;

export const plateVertex = /* glsl */ `
  varying vec2 vScreen;
  void main() {
    vScreen = position.xy;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Draws the plate, moved a little by depth (parallax), lit by headlights, with drifting mist.
// With FRONT it draws only what stands in front of the road, so vehicles pass behind trees.
export const plateFragment = /* glsl */ `
  precision highp float;
  varying vec2 vScreen;

  uniform sampler2D plate;
  uniform sampler2D plateB;
  uniform float plateMix;       // 0 = plate, 1 = plateB (the same view in other light)
  uniform sampler2D depthMap;
  uniform sampler2D frontMap;
  uniform vec2 depthRange;
  uniform vec4 crop;            // screen -> plate: scale.xy, offset.xy
  uniform vec2 focal;
  uniform mat3 cameraTurn;      // camera -> world
  uniform vec3 cameraSpot;
  uniform vec2 sway;            // camera movement in metres
  uniform float swayDepth;      // the distance that stays still
  uniform vec2 reach;           // how near and how far the live camera can see
  uniform float time;
  uniform vec4 mist;            // amount, top height, softness, scale
  uniform vec3 mistColor;
  uniform vec3 lampSpot[4];
  uniform vec3 lampAim[4];
  uniform float lampPower[4];
  uniform float lampGain;

  float depthAt(vec2 uv) {
    return depthRange.x * pow(depthRange.y / depthRange.x, texture2D(depthMap, uv).r);
  }

  ${clouds}

  void main() {
    vec2 ndc = vScreen * crop.xy + crop.zw;
    vec2 uv = ndc * 0.5 + 0.5;

    // Parallax: look up the depth, move, then look again so edges stay put.
    vec2 shift = vec2(0.0);
    for (int i = 0; i < 2; i++) {
      float d = depthAt(uv + shift);
      shift = sway * focal * 0.5 * (1.0 / d - 1.0 / swayDepth);
    }
    uv += shift;

    vec3 color = mix(texture2D(plate, uv).rgb, texture2D(plateB, uv).rgb, plateMix);

    #ifdef FRONT
      float alpha = texture2D(frontMap, uv).r;
      if (alpha < 0.02) discard;
    #else
      float alpha = 1.0;
    #endif

    float depth = depthAt(uv);
    #ifdef FRONT
      // The same depth that a real object at this distance would have.
      gl_FragDepth = clamp(reach.y * (depth - reach.x) / (depth * (reach.y - reach.x)), 0.0, 1.0);
    #endif
    vec3 ray = cameraTurn * vec3((uv * 2.0 - 1.0) / focal, -1.0);
    vec3 spot = cameraSpot + ray * depth;

    #ifdef LAMPS
      vec3 lamp = vec3(0.0);
      for (int i = 0; i < 4; i++) {
        vec3 to = spot - lampSpot[i];
        float far = length(to);
        float cone = dot(to / far, lampAim[i]);
        float middle = smoothstep(0.84, 1.0, cone);
        float beam = middle * middle + 0.08 * smoothstep(0.2, 0.9, cone);
        lamp += vec3(1.0, 0.86, 0.62) * lampPower[i] * beam / (1.0 + far * far * 0.006) * smoothstep(0.0, 9.0, far);
      }
      vec3 linear = pow(color, vec3(2.2));
      vec3 surface = min(linear * lampGain, vec3(0.5));
      linear += surface * lamp;
      color = pow(linear, vec3(1.0 / 2.2));
    #endif

    // Mist lies in the valleys: thick below "mist.y", gone above it, and always moving.
    if (mist.x > 0.0) {
      float low = 1.0 - smoothstep(mist.y - mist.z, mist.y + mist.z, spot.y);
      vec2 flow = spot.xz * mist.w + vec2(time * 0.012, time * 0.007);
      float body = clouds(flow + clouds(flow * 0.6 - time * 0.01) * 0.9);
      float path = 1.0 - exp(-max(depth - depthRange.x * 1.5, 0.0) * mist.w * 0.35);
      float amount = clamp(low * smoothstep(0.30, 0.72, body) * path * mist.x, 0.0, 0.92);
      color = mix(color, mistColor, amount);
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

// Changing pictures: mist rolls in from one side, and the next picture appears behind it.
export const mistFragment = /* glsl */ `
  precision highp float;
  varying vec2 vScreen;
  uniform sampler2D next;
  uniform float amount;
  uniform float time;
  ${clouds}

  void main() {
    float body = clouds(vScreen * vec2(1.3, 1.0) + vec2(time * 0.06 - amount * 0.8, amount * 0.5));
    float front = amount * 2.1 - 0.55 + (body - 0.5) * 1.1 - (vScreen.x * 0.5 + 0.5) * 0.45;
    float shown = smoothstep(0.25, 0.75, front);
    float white = smoothstep(-0.25, 0.35, front) * (1.0 - smoothstep(0.55, 1.15, front));
    vec3 color = mix(texture2D(next, vScreen * 0.5 + 0.5).rgb, vec3(0.80, 0.84, 0.85), white * 0.9);
    gl_FragColor = vec4(color, max(shown, white * 0.92));
  }
`;
