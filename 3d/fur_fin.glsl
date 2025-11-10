#start vertex_shader

attribute vec3 aPosition;
attribute vec4 aColor;
attribute vec3 aNormal;
attribute vec3 aTangent;
attribute vec2 aTextureCoordinate;
attribute vec2 aExtraTextureCoordinate;

uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;
uniform   mat4 uFurMatrix;
uniform   float uFinLength;
varying   vec4 vColor;
varying   vec3 vPosition;
varying   vec3 vNormal;
varying   vec2 vTextureCoordinate;
varying   vec2 vExtraTextureCoordinate;
varying   vec3 vTangent;

void main(void){
	vTangent = aTangent;
	vTextureCoordinate = aTextureCoordinate;
	vExtraTextureCoordinate = aExtraTextureCoordinate;
	vColor = aColor;
	vec3 position = aPosition + aNormal * uFinLength * vExtraTextureCoordinate.y;

	vec3 normal1 = (uWorldMatrix * vec4(aNormal, 0.0)).xyz;
	vec3 normal2 = (uFurMatrix * vec4(aNormal, 0.0)).xyz;
	vNormal = mix(normal1, normal2, vExtraTextureCoordinate.y);

	vec4 worldPos1 = uWorldMatrix * vec4(position, 1.0);
	vec4 worldPos2 = uFurMatrix * vec4(position, 1.0);
	vec4 worldPos = mix(worldPos1, worldPos2, vExtraTextureCoordinate.y);
	vPosition = worldPos.xyz;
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
uniform   float uThickness;
uniform   float uDensity;

//uniform   float uFurOffset;

//uniform   float uShift;

varying   vec3 vNormal;
varying   vec3 vTangent;
varying   vec3 vPosition;
varying   vec4 vColor;
varying   vec2 vTextureCoordinate;
varying   vec2 vExtraTextureCoordinate;

//#include <printf_standalone>
//#include <printf_texture>

void main(void){
	float filterColor = texture2D(uExtraTexture, vec2(vExtraTextureCoordinate.x * uDensity, 1.0 - vExtraTextureCoordinate.y)).r;

	vec3  normal = normalize(vNormal);
	vec3  eyeVector = normalize(vPosition - uEyePosition);
	vec3  halfLE   = normalize(uParallelLightV + eyeVector);

	vec3 color = texture2D(uTexture, vTextureCoordinate).xyz * vColor.xyz;

	float specular = pow(clamp(dot(-normal, halfLE), 0.0, 1.0), 50.0);
	vec3 ambient = clamp(color * vec3(uAmbientLightC) * 2.0, 0.0, 1.1);
	vec3 diffuse = clamp(color * dot(normal, -uParallelLightV), 0.0, 1.0);

	if(uFlag == 1){
		filterColor *= 1.0 - (pow(dot(normal, eyeVector), 2.0) - 0.3) * 1.5;
	}

	specular = 0.0;
	gl_FragColor.xyz = clamp(ambient + diffuse + specular, 0.0, 1.0);
	gl_FragColor.w = clamp(filterColor * uThickness, 0.0, 1.0);
	//gl_FragColor.w = 1.0;
}
#end fragment_shader
