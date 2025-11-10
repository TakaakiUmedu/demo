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

uniform	  int uFlagAmbient;
uniform	  int uFlagDiffuse;
uniform	  int uFlagSpecular;

uniform   sampler2D uExtraTexture;
uniform   mat4 uLightViewMatrix;
uniform   vec3 uLightPosition;

varying   vec3 vNormal;
varying   vec3 vPosition;
varying   vec4 vColor;

void main(void){
	vec3 lightV = normalize(vPosition - uLightPosition);
	vec3 eyeV = normalize(vPosition - uEyePosition);
	vec3 halfLE = normalize(lightV + eyeV);
	vec3 normal = normalize(vNormal);
	vec4 color = vColor;

	vec4 posInLightView = uLightViewMatrix * vec4(vPosition, 1.0);
	//posInLightView.xyz /= posInLightView.w;
	posInLightView.x = posInLightView.x / posInLightView.w + 0.5;
	posInLightView.y = posInLightView.y / posInLightView.w + 0.5;

	float specular = pow(clamp(dot(-normal, halfLE), 0.0, 1.0), 50.0);
	vec3 ambient = clamp(color.xyz * vec3(uAmbientLightC), 0.0, 1.1);
	vec3 diffuse = clamp(color.xyz * dot(normal, -lightV), 0.0, 1.0);

	if(posInLightView.x >= 0.0 && posInLightView.x <= 1.0 && posInLightView.y >= 0.0 && posInLightView.y <= 1.0){
		vec4 data = texture2D(uExtraTexture, vec2(posInLightView.x, posInLightView.y));
		if(data.a != 0.0){
			float limit = data.r;
			float distance = length(uLightPosition - vPosition);
			if(distance >= limit + 0.5){
				diffuse /= 2.0;
				specular = 0.0;
			}
			//gl_FragColor.x = clamp(distance / limit, 0.0, 1.0);
			//gl_FragColor.y = clamp(limit / distance, 0.0, 1.0);
			
			/*if(abs(distance - limit) > 1.5){
				gl_FragColor.x = 1.0;	
			}else{
				gl_FragColor.y = 1.0;	
			}
			gl_FragColor.w = 1.0;*/
		}else{
//			gl_FragColor.w = 0.0;
		}
	}else{
//		gl_FragColor.w = 0.0;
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
	gl_FragColor.w = color.w;
}
#end fragment_shader
