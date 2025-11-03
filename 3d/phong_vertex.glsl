#start vertex_shader
attribute vec3 aPosition;
attribute vec4 aColor;
attribute vec3 aNormal;
attribute vec3 aTangent;
attribute vec3 aExtraNormal;
attribute vec3 aExtraTangent;
uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;
uniform   float uSize;
uniform   float uMixRatio;
varying   vec4 vColor;
varying   vec3 vPosition;
varying   vec3 vNormal;

void main(void){
	vec3 normal = normalize(mix(aNormal, aExtraNormal, uMixRatio));
	vec3 tangent;
	if(aTangent.x == 0.0 && aTangent.y == 0.0 && aTangent.z == 0.0){
		tangent = aTangent;
	}else{
		tangent = normalize(mix(aTangent, aExtraTangent, uMixRatio));
	}

	vec3 position = aPosition + tangent * uSize + aNormal * 0.001;
	vec4 pos = uWorldMatrix * vec4(position, 1.0);


	vNormal = (uWorldMatrix * vec4(normal, 0.0)).xyz;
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

	gl_FragColor.xyz = clamp(ambient + diffuse + specular, 0.0, 1.0);
	gl_FragColor.w = color.w;
}
#end fragment_shader
