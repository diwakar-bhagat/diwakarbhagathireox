import { UNITS_PER_RADIUS } from "./mesh";

// The coin turns about an axis that leans in the plane of the screen, and is seen from a little over three
// diameters away, so its near edge swings towards you.
export const VERTEX = `
attribute vec3 position;
attribute vec3 normal;
attribute float open;
uniform mat3 uTurn;
uniform float uFill;
varying vec3 vNormal;
varying vec3 vPlace;
varying float vOpen;
const float EYE = 6.5;
const float RADIUS = ${(32767 / UNITS_PER_RADIUS).toFixed(6)};
void main() {
  vPlace = uTurn * (position * RADIUS);
  vNormal = uTurn * normal;
  vOpen = open;
  gl_Position = vec4(vPlace.xy * uFill * EYE, -vPlace.z * 0.5, EYE - vPlace.z);
}`;

// Brushed steel in a small studio. Each light is a soft patch of the room that the metal mirrors: a wide one up and
// to the left, a tall strip on the right, a low glow from the floor. The room is otherwise dark.
export const FRAGMENT = `
precision highp float;
varying vec3 vNormal;
varying vec3 vPlace;
varying float vOpen;
uniform vec3 uSteel;
const float EYE = 6.5;
float lamp(vec3 ray, vec3 towards, float from, float to) {
  return smoothstep(from, to, dot(ray, normalize(towards)));
}
void main() {
  vec3 normal = normalize(vNormal);
  vec3 toEye = normalize(vec3(0.0, 0.0, EYE) - vPlace);
  // The lamps stand close, so one flat face catches them unevenly: that is the slow sheen across it.
  vec3 ray = normalize(reflect(-toEye, normal) + vPlace * 0.34);
  float light = 0.19
    + 0.50 * lamp(ray, vec3(-0.55, 0.62, 0.56), 0.35, 1.0)
    + 0.46 * lamp(ray, vec3(0.94, 0.16, 0.20), 0.62, 0.97)
    + 0.40 * lamp(ray, vec3(-0.10, 0.18, 1.0), 0.55, 1.02)
    + 0.14 * lamp(ray, vec3(0.1, -1.0, 0.35), 0.20, 1.0)
    + 0.34 * lamp(ray, vec3(-0.96, -0.10, 0.12), 0.80, 0.99);
  float edge = pow(1.0 - max(dot(normal, toEye), 0.0), 3.0);
  light += 0.18 * edge;
  light *= mix(0.16, 1.0, vOpen * vOpen);
  gl_FragColor = vec4(uSteel * pow(min(light, 1.0), 0.80), 1.0);
}`;
