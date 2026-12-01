
(function(){
	let Vector2 = LIB.Vector2;
	let Vector3 = LIB.Vector3;
	let Color = LIB.Color;
	
	const MODELS = 7;
	let GL;
	const OBJ_BALL_LIST = [];

	function initialize(){
		Demo.initialize(draw);

		GL = Demo.GL;
			
		let shaders = ["gouraud", "phong", "phong_texture", "phong_texture_bump"];
		for(let i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}
		
		let obj = Model.create_octahedron_model(new Color(0.5, 1.0, 1.0, 1.0));
		for(let i = 0; i < MODELS; i ++){
			if(i > 0){
				obj = obj.fragment_object();
				obj.fit_to_globe(1.0);
			}
			const flat = obj.make_flat_object();
			OBJ_BALL_LIST.push([obj.create_gl_wireframe_model(GL), flat.create_gl_model(GL), obj.create_gl_model(GL)]);

		}
		
	}
	
	
	function draw(){
		let shift = document.getElementById("shift");
		if(shift){
			GL.uniform_parameters["uShift"] = parseFloat(shift.value);
		}
		GL.uniform_parameters["uFlagAmbient"] = document.getElementById("ambient").checked ? 0 : 1;
		GL.uniform_parameters["uFlagDiffuse"] = document.getElementById("diffuse").checked ? 0 : 1;
		GL.uniform_parameters["uFlagSpecular"] = document.getElementById("specular").checked ? 0 : 1;
		GL.uniform_parameters["uLightColor"] = [1.0, 1.0, 1.0, 1.0];
		
		
		GL.set_ambient_light([0.3, 0.3, 0.3]);
		GL.set_parallel_light(Demo.light);

		

		GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 13.0]), [0, 0, 0], [0, 1, 0]);
		
		rot_axis = new Vector3(1, 0, 0).n();
		
		for(let i = 0; i < 2; i ++){
			for(let j = 0; j < 3; j ++){
				if(i == 0){
					GL.set_program("phong");
				}else{
					GL.set_program("gouraud");
				}
				GL.ms.push();
				GL.ms.translate(j * 2 - 2, i * 2 - 2 + 1.0, 0);
				GL.ms.multiply(Demo.rot_quartanion.to_matrix());

				let c = 8;
				for(let k = 0; k < MODELS; k ++){
					if(document.getElementById(`count${c}`).checked){
						GL.draw_model(OBJ_BALL_LIST[k][j]);
						break;
					}
					c *= 4;
				}
				
				GL.ms.pop();
			}
			
		}
	}
	
	LIB.execute_on_load(initialize);
	
})();


