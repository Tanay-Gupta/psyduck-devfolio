import { BackSide, Color, DoubleSide, FrontSide, ShaderMaterial, Vector2, Vector3 } from 'three';

/**
 * Two shaders do all the drawing:
 *
 *   tone     flat colour, screentone dots where it gets darker, solid black
 *            in the deepest folds. The dots live in screen space, the way
 *            adhesive tone sheets sit flat on a manga page.
 *   outline  the model again, inside out and slightly fatter, in ink. A little
 *            noise in the width keeps it from looking like a computer drew it.
 */
export const shared = {
  uLight: { value: new Vector3(-0.42, 0.72, 0.55).normalize() },
  uDot: { value: 7 },
  uRes: { value: new Vector2(1, 1) },
  uBoil: { value: 0 },
};

const INK = new Color('#111111');

export function toneMaterial(color, { shine = 0.93, dark = 0.2, tone = 0.6, ribbon = false } = {}) {
  return new ShaderMaterial({
    side: ribbon ? DoubleSide : FrontSide,
    vertexColors: !ribbon,
    uniforms: {
      ...shared,
      uColor: { value: new Color(color) },
      uInk: { value: INK },
      uShine: { value: shine },
      uDark: { value: dark },
      uTone: { value: tone },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vAO; varying vec2 vUv;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal; vV = -mv.xyz; vUv = uv;
        ${ribbon ? 'vAO = 1.0;' : 'vAO = color.r;'}
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLight, uColor, uInk; uniform float uDot, uShine, uDark, uTone;
      varying vec3 vN; varying vec3 vV; varying float vAO; varying vec2 vUv;
      void main() {
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(vV);
        float lit = dot(n, uLight) * 0.5 + 0.5;
        lit *= mix(0.42, 1.0, smoothstep(0.25, 0.95, vAO));

        // screentone, turned 45 degrees
        vec2 p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / uDot;
        float d = length(fract(p) - 0.5);
        float r = 0.60 * (1.0 - smoothstep(uDark, uTone, lit));
        float aa = 0.75 / uDot;
        float ink = r < 0.05 ? 0.0 : 1.0 - smoothstep(r - aa, r + aa, d);
        ink = max(ink, 1.0 - smoothstep(uDark - 0.012, uDark + 0.012, lit));

        vec3 col = mix(uColor, uInk, ink);
        float spec = pow(max(dot(n, normalize(uLight + v)), 0.0), 60.0);
        float w = fwidth(spec) + 0.001;
        col = mix(col, vec3(1.0), smoothstep(uShine - w, uShine + w, spec) * step(uShine, 1.0));
        ${ribbon ? `
        float ew = fwidth(vUv.y) * 2.6, el = fwidth(vUv.x) * 2.6;
        float edge = max(1.0 - smoothstep(ew * .8, ew, min(vUv.y, 1.0 - vUv.y)), 1.0 - smoothstep(el * .8, el, 1.0 - vUv.x));
        col = mix(col, uInk, edge);` : ''}
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function flatMaterial(color) {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color(color) } },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor,1.0);
      #include <colorspace_fragment>
    }`,
  });
}

export function outlineMaterial(width) {
  return new ShaderMaterial({
    side: BackSide,
    uniforms: { ...shared, uWidth: { value: width }, uInk: { value: INK } },
    vertexShader: /* glsl */ `
      uniform float uWidth, uBoil; uniform vec2 uRes;
      void main() {
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        float wob = sin(position.x * 5.1 + uBoil * 1.7) * sin(position.y * 4.3 - uBoil) * sin(position.z * 4.7 + uBoil * 2.3);
        // heavier underneath, lighter on top, like a brush pen
        float weight = 1.0 - 0.28 * n.y + 0.45 * wob;
        clip.xy += normalize(n.xy + 1e-5) * uWidth * weight * clip.w * 2.0 / uRes;
        gl_Position = clip;
      }`,
    fragmentShader: `uniform vec3 uInk; void main(){ gl_FragColor = vec4(uInk,1.0);
      #include <colorspace_fragment>
    }`,
  });
}
