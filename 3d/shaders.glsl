#start vertex_shader

attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aTangent;
attribute vec2 aTextureCoordinate;

uniform   mat4 uWorldMatrix;
uniform   mat4 uViewMatrix;

varying   float vScale;
varying   vec3 vPosition;
varying   vec3 vNormal;
varying   vec2 vTextureCoordinate;
varying   vec3 vTangent;

void main(void){
	vNormal = (uWorldMatrix * vec4(aNormal, 0.0)).xyz;
	vTangent = (uWorldMatrix * vec4(aTangent, 0.0)).xyz;
	vec4 worldPos = uWorldMatrix * vec4(aPosition, 1.0);
	vPosition = worldPos.xyz;
	vTextureCoordinate = aTextureCoordinate;
	vScale = length(vNormal);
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

uniform   int uShader;
uniform   int uUseTexture;
uniform	  int uFlagAmbient;
uniform	  int uFlagDiffuse;
uniform	  int uFlagSpecular;

uniform   float uRoughness;
uniform   float uRho;

uniform   vec4 uColor;

uniform   float uShiftBump;
uniform   float uShiftParallax;
uniform   vec2 uBumpRatio;

varying   float vScale;
varying   vec3 vNormal;
varying   vec3 vTangent;
varying   vec3 vPosition;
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
	
	vec2 textureCoordinate = vTextureCoordinate;
	float height = texture2D(uExtraTexture, textureCoordinate * uBumpRatio).a;

	vec3 texNormal;
	if(uShiftBump == 0.0 && uShiftParallax == 0.0){
		texNormal = vec3(0.0, 0.0, 1.0);
	}else{
		vec3 eyeDiff = normalize(tex_mat_r * eyeVector);
		float shiftParallax = uShiftParallax * vScale / 100.0;
		float shiftBump = uShiftBump * vScale / 100.0;
		vec2 textureShift = eyeDiff.xy * (height * shiftParallax / 50.0);
		textureShift.y = -textureShift.y;
		textureCoordinate -= textureShift;
		vec4 bumpData = texture2D(uExtraTexture, textureCoordinate * uBumpRatio);
		bumpData -= 0.5;
		if(shiftBump == 0.0){
			texNormal = vec3(0.0, 0.0, 1.0);
		}else{
			texNormal = normalize(vec3(bumpData.x * shiftBump, -bumpData.y * shiftBump, bumpData.z));
		}
	}

	vec3 normal = normalize(tex_mat * texNormal);

	vec4 color = uColor;
	
	if(uUseTexture == 1){
		vec4 textureColor = texture2D(uTexture, textureCoordinate);
		color *= textureColor;
	}else if(uUseTexture == 2){
		vec3 reflection = normalize(normal + eyeVector - normal * dot(eyeVector, normal));
		float x = reflection.z == 0.0 ? 0.0 : (atan(reflection.x, reflection.z) / 3.14159265359 + 0.5 + (reflection.z < 0.0 ? 1.0 : 0.0)) / 2.0;
		float y = (1.0 - reflection.y) / 2.0;
		vec4 textureColor = texture2D(uTexture, vec2(x, y));
		color *= textureColor;
	}
	float specular;
	vec3 ambient;
	vec3 diffuse;

	diffuse = clamp(color.xyz * dot(normal, -uParallelLightV), 0.0, 1.0);
	specular = pow(clamp(dot(-normal, halfLE), 0.0, 1.0), 50.0);
	ambient = clamp(color.xyz * vec3(uAmbientLightC), 0.0, 1.1);

	if(uShader == 1){
		float t1 = acos(dot(normal, -uParallelLightV));
		float t2 = acos(dot(normal, -eyeVector));
		float A = 1.0 - 0.5 * uRoughness / (uRoughness + 0.33);
		float B = 0.45 * uRoughness / (uRoughness + 0.09);
		float alpha = max(t1, t2);
		float beta = min(t1, t2);

		vec3 v1 = normalize(uParallelLightV - normal * dot(uParallelLightV, normal));
		vec3 v2 = normalize(eyeVector - normal * dot(eyeVector, normal));

		float Lr = uRho * cos(t1) * (A + (B * max(0.0, dot(v1, v2)) * sin(alpha) * tan(beta)));

		diffuse = clamp(color.xyz * Lr, 0.0, 1.0);
	}else if(uShader == 3){
		if(dot(diffuse, vec3(1.0)) < dot(uColor.xyz, vec3(1.0)) * 0.2){
			diffuse.xyz = vec3(0.0);
		}else{
			diffuse.xyz = uColor.xyz;
		}
	}else if(uShader == 2){
		float n = abs(dot(normalize(tex_mat * vec3(textureCoordinate - 0.5, 0.0)), uParallelLightV));
		specular += pow(n, 3.0);
	}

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

	if(uShader == 4){
		vec3 tmpColor = color.xyz;
		float mr = clamp(dot(tmpColor - gl_FragColor.xyz, vec3(0.3333, 0.3333, 0.3333)), 0.0, 1.0);
		vec2 tc = (gl_FragCoord.xy - floor(gl_FragCoord.xy / 5.0) * 5.0) / 2.5 - 1.0;
		float r = sqrt(tc.x * tc.x + tc.y * tc.y);
		if(r < mr){
			tmpColor = clamp(tmpColor - vec3(1.0 - r), 0.0, 1.0);
		}
		gl_FragColor.xyz = tmpColor;
	}

	//gl_FragColor.xy = textureCoordinate;
	gl_FragColor.w = color.w;
}
#end fragment_shader
