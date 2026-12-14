import { FACE, THICK } from "./disc";

// Seen flat, without perspective, like the coin it is measured from.
export const VERTEX = `
attribute vec3 position;
attribute vec3 normal;
uniform mat3 uView;
uniform float uFill;
varying vec3 vNormal;
varying vec3 vPlace;
void main() {
  vPlace = position;
  vNormal = normal;
  vec3 seen = uView * position;
  gl_Position = vec4(seen.xy * uFill, -seen.z * 0.5, 1.0);
}`;

// Two pictures make the face (tools/coin/relief.py): uVolume, how the surface leans and how high it stands, and
// uLines, the engraver's lines. From each pixel on the lid the shader follows your line of sight down until it meets
// the carving, so near parts cover far ones as the coin turns. From there it follows a line to the lamp: whatever
// stands in the way throws its shadow.
export const FRAGMENT = `
precision highp float;
varying vec3 vNormal;
varying vec3 vPlace;
uniform mat3 uView;
uniform vec3 uLamp;
uniform vec3 uCrop;
uniform float uPixel;
uniform float uLift;
uniform float uHush;
uniform sampler2D uStudio;
uniform sampler2D uVolume;
uniform sampler2D uLines;
const float FACE = ${FACE.toFixed(3)};
const float THICK = ${THICK.toFixed(3)};
const float DEPTH = 0.09;
const float VIEWER = 15.25;
const float GROOVES = 110.0;
const int SIGHT_STEPS = 28;
const int LIGHT_STEPS = 20;

vec2 pictureAt(vec2 place) { return (uCrop.xy + place / FACE * uCrop.z) * 0.5 + 0.5; }
// The rim is a wall round the picture.
float heightAt(vec2 place) { return length(place) > FACE ? 1.0 : texture2D(uVolume, pictureAt(place)).b; }
float lineAt(vec2 picture) { return texture2D(uLines, picture).r; }

vec3 studio(vec3 normal, vec3 viewer) {
  vec3 across = normalize(vec3(viewer.z, 0.0, -viewer.x));
  vec2 place = vec2(dot(across, normal), dot(cross(viewer, across), normal));
  return texture2D(uStudio, place * 0.495 + 0.5).rgb;
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 seen = uView * vPlace;
  vec3 viewer = normalize(vec3(-seen.xy, VIEWER - seen.z));
  vec3 lamp = uLamp * uView;
  float tone = 0.55;
  float lit = 1.0;
  float ring = length(vPlace.xy);

  if (abs(normal.z) > 0.99 && ring < FACE) {
    // Both faces are carved alike: the back is the front turned half round the upright line.
    vec3 flip = vec3(sign(normal.z), 1.0, sign(normal.z));
    vec3 eye = vec3(0.0, 0.0, 1.0) * uView * flip;
    vec3 light = lamp * flip;
    vec2 sight = -eye.xy / max(eye.z, 0.12) * DEPTH / float(SIGHT_STEPS);
    vec2 place = vPlace.xy * flip.xy;
    float level = 1.0;
    float above = 1.0 - heightAt(place);
    for (int i = 0; i < SIGHT_STEPS; i++) {
      vec2 next = place + sight;
      float nextLevel = level - 1.0 / float(SIGHT_STEPS);
      float gap = nextLevel - heightAt(next);
      if (gap <= 0.0) {
        float back = above / max(above - gap, 0.0001);
        place += sight * back;
        level -= back / float(SIGHT_STEPS);
        break;
      }
      place = next;
      level = nextLevel;
      above = gap;
    }

    if (length(place) > FACE - 0.002) {
      normal = vec3(-normalize(place), 0.25);
      tone = 0.45;
    } else {
      vec2 picture = pictureAt(place);
      vec2 lean = texture2D(uVolume, picture).rg * 2.0 - 1.0;
      float reach = max(1.0 / 1024.0, uPixel * uCrop.z / max(eye.z, 0.25));
      // Every engraved line is a ridge of its own.
      vec2 ridge = vec2(lineAt(picture + vec2(reach, 0.0)) - lineAt(picture - vec2(reach, 0.0)),
                        lineAt(picture + vec2(0.0, reach)) - lineAt(picture - vec2(0.0, reach)));
      normal = normalize(vec3(lean - 0.42 * ridge, sqrt(max(1.0 - dot(lean, lean), 0.05))));
      tone = lineAt(picture) * mix(1.0, smoothstep(0.08, 0.3, heightAt(place)), uHush);
    }

    if (light.z > 0.02) {
      vec2 walk = light.xy / light.z * DEPTH;
      float open = 1.0;
      for (int i = 1; i <= LIGHT_STEPS; i++) {
        float climbed = float(i) / float(LIGHT_STEPS);
        climbed *= climbed;
        float blocked = heightAt(place + walk * climbed) - level - climbed;
        // The lamp has a size, so a shadow's edge softens with the distance it falls.
        open = min(open, 1.0 - blocked / (0.04 + 0.5 * climbed));
        if (level + climbed > 1.0) break;
      }
      lit = clamp(open, 0.0, 1.0);
    } else {
      lit = 0.0;
    }
    normal *= flip;
  } else if (abs(normal.z) < 0.3) {
    // The grooves round a coin's edge.
    float angle = atan(vPlace.y, vPlace.x);
    float groove = sin(angle * GROOVES);
    normal = normalize(normal + 0.55 * cos(angle * GROOVES) * vec3(-normal.y, normal.x, 0.0));
    tone = 0.42 + 0.3 * groove;
  }

  vec3 facing = normalize(uView * normal);
  // Old silver: bright where fingers rub it, dark where they can't reach.
  float polish = mix(0.2, 1.0, smoothstep(0.02, 0.7, tone));
  float square = max(dot(facing, uLamp), 0.0) * lit;
  // A weaker light from the other side, so the coin never sinks into the black page.
  float fill = max(dot(facing, normalize(vec3(0.75, 0.1, 0.55))), 0.0);
  vec3 steel = studio(facing, viewer);
  vec3 colour = polish * (uLift + 0.8 * steel + 0.72 * square + 0.3 * fill);
  colour += 0.7 * polish * lit * pow(max(dot(facing, normalize(uLamp + viewer)), 0.0), 42.0);
  colour *= vec3(1.0, 0.99, 0.965);
  gl_FragColor = vec4(min(colour, 1.0), 1.0);
}`;
