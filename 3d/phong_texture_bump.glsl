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

uniform	  int uFlagAmbient;
uniform	  int uFlagDiffuse;
uniform	  int uFlagSpecular;

uniform   float uShift;
uniform   vec2 uBumpRatio;

varying   vec3 vNormal;
varying   vec3 vTangent;
varying   vec3 vPosition;
varying   vec4 vColor;
varying   vec2 vTextureCoordinate;

//#include <printf_standalone>
//#include <printf_texture>

void main(void){
	vec3 t = normalize(vTangent);
	vec3 n = normalize(vNormal);
	vec3 b = normalize(cross(n, t));
	mat3 tex_mat = mat3(t, b, n);
	mat3 tex_mat_r = mat3(
		t.x, b.x, n.x,
		t.y, b.y, n.y,
		t.z, b.z, n.z
	);

	vec3  eyeVector = normalize(vPosition - uEyePosition);
	vec3  halfLE   = normalize(uParallelLightV + eyeVector);
	
	vec2 textureCoordinate = vTextureCoordinate * uBumpRatio;
	float height = texture2D(uExtraTexture, textureCoordinate).a;

	vec3 eyeDiff = normalize(tex_mat_r * eyeVector);
	
	vec2 shift = eyeDiff.xy * (height * uShift / 50.0);
	shift.y = -shift.y;

	textureCoordinate -= shift;
	//textureCoordinate = clamp(textureCoordinate - shift, 0.0, 1.0);
	vec4 bumpData = texture2D(uExtraTexture, textureCoordinate);
	bumpData -= 0.5;

	vec3 texNormal;
	if(uShift == 0.0){
		texNormal = vec3(0.0, 0.0, 1.0);
	}else{
		texNormal = normalize(vec3(bumpData.x * uShift, -bumpData.y * uShift, bumpData.z));
	}
	
	vec3  normal = normalize(tex_mat * texNormal);
	
	vec4 textureColor = texture2D(uTexture, textureCoordinate);
	vec4 color = textureColor * vColor;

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
