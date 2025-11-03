#start vertex_shader
uniform	  int uFlagAmbient;
uniform	  int uFlagDiffuse;
uniform	  int uFlagSpecular;

attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec4 aColor;

attribute vec3 aExtraNormal;
uniform   float uMixRatio;

uniform   vec3 uEyePosition;
uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;
uniform   vec3 uParallelLightV;
uniform   vec3 uAmbientLightC;
varying   vec4 vColor;

void main(void){
	vec3 normal = normalize(mix(aNormal, aExtraNormal, uMixRatio));

	normal = (uWorldMatrix * vec4(normal, 0.0)).xyz;
	vec4 pos = uWorldMatrix * vec4(aPosition, 1.0);
	vec3 eyeV = normalize(pos.xyz - uEyePosition);
	vec3 halfLE  = normalize(uParallelLightV + eyeV);

	gl_Position = uViewMatrix * pos;

	vec4 color = aColor;

	float specular = pow(clamp(dot(-normal, halfLE), 0.0, 1.0), 50.0);
	vec3 ambient = clamp(color.xyz * vec3(uAmbientLightC), 0.0, 1.1);
	vec3 diffuse = clamp(color.xyz * dot(normal, -uParallelLightV), 0.0, 1.0);

	if(uFlagAmbient == 1){
		ambient = vec3(0.0);
	}
	if(uFlagDiffuse == 1){
		diffuse = vec3(0.0);
	}
	if(uFlagSpecular == 1){
		specular = 0.0;
	}

	vColor.xyz = clamp(ambient + diffuse + specular, 0.0, 1.0);
	vColor.w = color.w;
}
#end vertex_shader
#start fragment_shader
precision mediump float;

varying vec4 vColor;

void main(void){
	gl_FragColor = vColor;
}
#end fragment_shader
