#start vertex_shader
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec4 aColor;
attribute vec2 aTextureCoordinate;
uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;
varying   vec4 vColor;
varying   vec3 vPosition;
varying   vec3 vNormal;
varying   vec2 vTextureCoordinate;

void main(void){
	vNormal = (uWorldMatrix * vec4(aNormal, 0.0)).xyz;
	vColor = aColor;
	vec4 pos = uWorldMatrix * vec4(aPosition, 1.0);
	vPosition = pos.xyz;
	vTextureCoordinate = aTextureCoordinate;
	gl_Position = uViewMatrix * pos;
}
#end vertex_shader
#start fragment_shader
precision mediump float;

uniform   vec3 uParallelLightV;
uniform   vec3 uAmbientLightC;
uniform   vec3 uEyePosition;
uniform   sampler2D uTexture;
uniform   sampler2D uExtraTexture;

uniform	  int uFlagAmbient;
uniform	  int uFlagDiffuse;
uniform	  int uFlagSpecular;

varying   vec3 vNormal;
varying   vec3 vPosition;
varying   vec4 vColor;
varying   vec2 vTextureCoordinate;

void main(void){
	vec3 normal = normalize(vNormal);
	vec3 eyeV = normalize(vPosition - uEyePosition);
	vec3 halfLE = normalize(uParallelLightV + eyeV);
	vec4 textureColor = texture2D(uTexture, vTextureCoordinate);
	vec4 color = textureColor * vColor;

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
