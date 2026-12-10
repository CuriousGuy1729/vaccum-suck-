import { useMemo } from "react";
import * as THREE from "three";
export default function Atmosphere() {
  const uniforms = useMemo(
    () => ({
      horizon: { value: new THREE.Color("#b2aa90") },
      zenith: { value: new THREE.Color("#4a6677") },
      sun: { value: new THREE.Vector3(-0.45, 0.15, -0.88).normalize() },
    }),
    [],
  );
  return (
    <mesh>
      <sphereGeometry args={[190, 32, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vPosition;void main(){vPosition=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
        fragmentShader={`varying vec3 vPosition;uniform vec3 horizon;uniform vec3 zenith;uniform vec3 sun;void main(){vec3 d=normalize(vPosition);float t=pow(max(d.y,0.),.55);vec3 col=mix(horizon,zenith,t);float s=max(dot(d,sun),0.);col+=vec3(1.,.62,.28)*pow(s,64.)*.24;col+=vec3(1.,.82,.52)*smoothstep(.99965,.99992,s)*2.;gl_FragColor=vec4(col,1.);#include <tonemapping_fragment>\n#include <colorspace_fragment>}`.replace(
          ";#include",
          ";\n#include",
        )}
      />
    </mesh>
  );
}
