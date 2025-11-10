#start vertex_shader

attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec4 aColor;

uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;

varying   vec4 vColor;
varying   vec3 vPosition;
varying   vec3 vNormal;

void main(void){
	vec4 pos = uWorldMatrix * vec4(aPosition, 1.0);

	vNormal = (uWorldMatrix * vec4(aNormal, 0.0)).xyz;
	vColor = aColor;
	vPosition = pos.xyz;
	gl_Position = uViewMatrix * pos;
}
#end vertex_shader
#start fragment_shader
precision mediump float;

uniform   vec3 uParallelLightV;
uniform   vec3 uAmbientLightC;
uniform   vec3 uEyePosition;

varying   vec3 vNormal;
varying   vec3 vPosition;
varying   vec4 vColor;

void main(void){
	float c = length(uEyePosition - vPosition);
	gl_FragColor = vec4(c, c, c, 255.0);
}
#end fragment_shader
