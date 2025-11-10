#start vertex_shader
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec4 aColor;
uniform   mat4 uWorldMatrix;
uniform   mat4 uWorldMatrixSub;
uniform   mat4 uViewMatrix;
uniform   float uWidth;
uniform   float uPower;
uniform   vec4 uExtraColor;
varying   vec4 vColor;
varying   vec3 vPosition;
varying   vec3 vNormal;


void main(void){
	float d = aPosition.x / uWidth + 0.5;
	float r;
	if(d <= 0.0){
		r = 0.0;
	}else if(d >= 1.0){
		r = 1.0;
	}else{
		float a = pow(1.0 / d, uPower);
		float b = pow(1.0 / (1.0 - d), uPower);
		r = b / (a + b);
	}
	vec4 pos1 = uWorldMatrix * vec4(aPosition, 1.0);
	vec4 pos2 = uWorldMatrixSub * vec4(aPosition, 1.0);
	vec4 pos = mix(pos1, pos2, r);

	vec3 normal1 = (uWorldMatrix * vec4(aNormal, 0.0)).xyz;
	vec3 normal2 = (uWorldMatrixSub * vec4(aNormal, 0.0)).xyz;
	vNormal = mix(normal1, normal2, r);
	vColor = mix(aColor, uExtraColor, r);
	vPosition = pos.xyz;
	gl_Position = uViewMatrix * pos;
}
#end vertex_shader
#start fragment_shader
precision mediump float;

uniform   vec3 uParallelLightV;
uniform   vec3 uAmbientLightC;
uniform   vec3 uEyePosition;

uniform	  int uFlagAmbient;
uniform	  int uFlagDiffuse;
uniform	  int uFlagSpecular;

varying   vec3 vNormal;
varying   vec3 vPosition;
varying   vec4 vColor;

void main(void){
	vec3 eyeV = normalize(vPosition - uEyePosition);
	vec3 halfLE = normalize(uParallelLightV + eyeV);
	vec3 normal = normalize(vNormal);
	vec4 color = vColor;

	float specular = pow(clamp(dot(-normal, halfLE), 0.0, 1.0), 50.0);
	vec3 ambient = clamp(color.xyz * vec3(uAmbientLightC), 0.0, 1.1);
	vec3 diffuse = clamp(color.xyz * vColor.xyz * dot(normal, -uParallelLightV), 0.0, 1.0);

	if(uFlagAmbient == 1){
		ambient = vec3(0.0);
	}
	if(uFlagDiffuse == 1){
		diffuse = vec3(0.0);
	}
	if(uFlagSpecular == 1){
		specular = 0.0;
	}

	gl_FragColor.xyz = clamp(ambient + diffuse + specular, 0.0, 1.0);
	gl_FragColor.w = color.w;
}
#end fragment_shader
