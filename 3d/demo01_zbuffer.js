
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
	let GL;
	

	function initialize(){
		Demo.initialize(draw);
		
		GL = Demo.GL;

		const shaders = ["z", "phong"];
		for(var i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}

		const colors = [
			new Color(1.0, 0.0, 0.0, 0.0),
			new Color(0.0, 1.0, 0.0, 0.0),
			new Color(0.0, 0.0, 1.0, 0.0),
			new Color(0.33, 0.33, 0.33, 0.0),
			new Color(0.7, 0.7, 0.0, 0.0),
			new Color(0.0, 0.7, 0.7, 0.0),
			new Color(0.7, 0.7, 0.0, 0.0),
			new Color(0.66, 0.66, 0.66, 0.0),
			new Color(0.8, 0.8, 0.2, 0.0),
			new Color(0.2, 0.8, 0.8, 0.0),
			new Color(0.4, 0.8, 0.8, 0.0),
			new Color(1.0, 1.0, 1.0, 0.0),
		];

		for(let i = 0; i < 12; i ++){
			OBJ_CUBES.push(Model.create_cube_model(colors[i]).create_gl_model(GL));
		}
	}
	const OBJ_CUBES = [];

	function draw(){
		let shift = document.getElementById("shift");
		if(shift){
			GL.uniform_parameters["uShift"] = parseFloat(shift.value);
		}
		GL.uniform_parameters["uLightColor"] = [1.0, 1.0, 1.0, 1.0];
		
		GL.set_ambient_light([0.3, 0.3, 0.3]);
		GL.set_parallel_light(Demo.light);
		
		GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 13.0]), [0, 0, 0], [0, 1, 0]);
		
		if(document.getElementById("z").checked){
			GL.set_program("z");
		}else{
			GL.set_program("phong");
		}
		for(let i = 0; i < 3; i ++){
			for(let j = 0; j < 2; j ++){
				GL.ms.push();
				GL.ms.translate(i * 2 - 2, j * 2 - 2 + 1, 0);
				GL.ms.scale(Math.sqrt(2));
				GL.ms.multiply(Demo.rot_quartanion.to_matrix());
				
				GL.draw_model(OBJ_CUBES[i * 2 + j]);
				
				GL.ms.pop();
			}
			
		}
		GL.ms.push();
		GL.ms.translate(0, 0, 0.5);
		GL.ms.scale(0.8);
		for(let i = 0; i < 3; i ++){
			for(let j = 0; j < 2; j ++){
				GL.ms.push();
				GL.ms.translate(i * 2 - 2, j * 2 - 2 + 1, 0);
				GL.ms.scale(Math.sqrt(2));
				GL.ms.multiply(Demo.rot_quartanion.to_matrix());
				
				GL.draw_model(OBJ_CUBES[6 + i * 2 + j]);
				
				GL.ms.pop();
			}
			
		}
		GL.ms.pop();
	
	}
	
	
	
	LIB.execute_on_load(initialize);
	
})();


