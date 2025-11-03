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
uniform   sampler2D uExtraTexture;
uniform   int uFlag;
uniform   float uFurOffset;

uniform   float uShift;

varying   vec3 vNormal;
varying   vec3 vTangent;
varying   vec3 vPosition;
varying   vec4 vColor;
varying   vec2 vTextureCoordinate;

//#include <printf_standalone>
//#include <printf_texture>

void main(void){
	float filterColor = texture2D(uExtraTexture, vTextureCoordinate * 2.0).r;

//	gl_FragColor = vec4(10.0, 0.0, 0.0, 10.0);
//	return;

//	gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
//	return;
	
//	if(uFurOffset > 0.1){
//		discard;
//	}

	vec3  normal = normalize(vNormal);
	vec3  eyeVector = normalize(vPosition - uEyePosition);
	vec3  halfLE   = normalize(uParallelLightV + eyeVector);

	float a;
	a = filterColor - uFurOffset;

	if(uFlag == 1){
		a *= clamp((pow(abs(dot(normal, eyeVector)), 1.0) - 0.3) * 1.5, 0.0, 1.0);
	}
	if(a <= 0.0){
		discard;
		gl_FragColor.r = 0.0;
		gl_FragColor.g = 0.0;
		gl_FragColor.b = 0.0;
		gl_FragColor.a = 0.0;
	}else{
	
		vec4 color = texture2D(uTexture, vTextureCoordinate);

		float specular = pow(clamp(dot(-normal, halfLE), 0.0, 1.0), 50.0);
		vec3 ambient = clamp(color.xyz * vec3(uAmbientLightC), 0.0, 1.1);
		vec3 diffuse = clamp(color.xyz * vColor.xyz * dot(normal, -uParallelLightV), 0.0, 1.0);

		specular = 0.0;
		gl_FragColor.xyz = clamp(ambient + diffuse + specular, 0.0, 1.0);
		gl_FragColor.w = clamp(a, 0.0, 1.0);
	}
}
#end fragment_shader
