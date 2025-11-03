#start vertex_shader

attribute vec3 aPosition;
attribute vec4 aColor;
attribute vec3 aNormal;
attribute vec3 aTangent;
attribute vec2 aTextureCoordinate;

uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;
varying   vec4 vColor;
varying   vec3 vPosition;
varying   vec3 vNormal;
varying   vec2 vTextureCoordinate;
varying   vec3 vTangent;

void main(void){
	vNormal = (uWorldMatrix * vec4(aNormal, 0.0)).xyz;
	vTangent = (uWorldMatrix * vec4(aTangent, 0.0)).xyz;
	vColor = aColor;
	vec4 worldPos = uWorldMatrix * vec4(aPosition, 1.0);
	vPosition = worldPos.xyz;
	vTextureCoordinate = aTextureCoordinate;
	gl_Position = uViewMatrix * worldPos;
}
#end vertex_shader
#start fragment_shader
precision mediump float;

uniform   vec3 uParallelLightV;
uniform   vec3 uAmbientLightC;
uniform   vec3 uEyePosition;
uniform   sampler2D uTexture;
uniform   sampler2D uBumpMap;
uniform   int uFlag;


uniform   float uShift;

varying   vec3 vNormal;
varying   vec3 vTangent;
varying   vec3 vPosition;
varying   vec4 vColor;
varying   vec2 vTextureCoordinate;

//#in clude <printf_standalone>
//#in clude <printf_texture>

void main(void){
	float c = clamp(vPosition.z / 2.0 + 0.2, 0.0, 1.0);
	gl_FragColor = vec4(c, c, c, 1.0);
}
#end fragment_shader
