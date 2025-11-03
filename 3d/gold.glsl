#start vertex_shader
attribute vec3 aPosition;
attribute vec3 aNormal;
varying vec4 tako_pos;
varying vec3 tako_nor;
varying vec4 transfd_pos;
varying mat4 wmat;
uniform mat4 uWorldMatrix;
uniform mat4 uViewMatrix;
attribute vec3 aTangent;
varying   vec3 vTangent;


void main()
{
    transfd_pos = uViewMatrix * uWorldMatrix * vec4(aPosition, 1.0);
    tako_pos = vec4(aPosition, 1.0);
	vTangent = (uWorldMatrix * vec4(aTangent, 0.0)).xyz;
    tako_nor = aNormal;
    wmat = uWorldMatrix;
    gl_Position = transfd_pos;
//    gl_Position = vec4(transfd_pos.x, transfd_pos.y, -8.0, transfd_pos.w);
}
#end vertex_shader
#start fragment_shader
precision mediump float;

varying vec4 tako_pos;
varying vec3 tako_nor;
varying vec4 transfd_pos;
varying mat4 wmat;
uniform   vec3 uParallelLightV;
varying   vec3 vTangent;

void main()
{
    float x = tako_pos.x;
    float y = tako_pos.y;
    float z = tako_pos.z;
    // 光源方向の計算
    gl_FragColor = vec4(0, 0, 0, 10);
//    return;
    vec3 light_dir;
    {
      light_dir = normalize(uParallelLightV);
    }
 // 異方性反射もどきの計算
    gl_FragColor.rgb = vec3( .5, .4, .0 );
 // yz面の場合
    if( tako_nor.x != 0.0 )
    {
        lowp vec3 tangent = normalize( (wmat * vec4( .0, y, z, 0.0)).xyz );
        lowp float nDotVP = abs( dot( tangent, light_dir ) );
        nDotVP = nDotVP * nDotVP * nDotVP;
        gl_FragColor.rg += vec2( nDotVP, nDotVP );
    }
 // xz面の場合
    else if( tako_nor.y != 0.0 )
    {
        lowp vec3 tangent = normalize( (wmat * vec4( x, .0, z, 0.0)).xyz );
        lowp float nDotVP = abs( dot( tangent, light_dir ) );
        nDotVP = nDotVP * nDotVP * nDotVP;
        gl_FragColor.rg += vec2( nDotVP, nDotVP );
    }
 // xy面の場合
    else if( tako_nor.z != 0.0 )
    {
        lowp vec3 tangent = normalize( (wmat * vec4( x, y, .0 , 0.0)).xyz );
        lowp float nDotVP = abs( dot( tangent, light_dir ) );
        nDotVP = nDotVP * nDotVP * nDotVP;
        gl_FragColor.rg += vec2( nDotVP, nDotVP );
    }
//    gl_FragColor.rgb += vec3(0, 0, 10);
    return;
}
#end fragment_shader
