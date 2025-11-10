
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
	let GL;
	
	let OBJ_CUBE, OBJ_CUBE_WIREFRAME, OBJ_CUBE_SUB, OBJ_CUBE_WIREFRAME_SUB;
	function initialize(){
		Demo.initialize(draw);
		GL = Demo.GL;
		
		const shaders = ["phong", "phong_band"];
		for(const shader of shaders){
			GL.load_shader(shader);
		}
		
		const obj = Model.create_cube_model(new Color(0.0, 1.0, 1.0, 1.0), [], [24, 3, 3]);
		const obj_sub = Model.create_cube_model(new Color(1.0, 1.0, 0.0, 1.0), [], [24, 3, 3]);
		OBJ_CUBE = obj.create_gl_model(GL);
		OBJ_CUBE_WIREFRAME = obj.create_gl_wireframe_model(GL);
		OBJ_CUBE_SUB = obj_sub.create_gl_model(GL);
		OBJ_CUBE_WIREFRAME_SUB = obj_sub.create_gl_wireframe_model(GL);
	}

	function draw(){
		let shift = document.getElementById("shift");
		if(shift){
			GL.uniform_parameters["uShift"] = parseFloat(shift.value) / 100;
		}
		GL.uniform_parameters["uBumpRatio"] = [1.0, 1.0];
		GL.uniform_parameters["uFlagAmbient"] = 0;
		GL.uniform_parameters["uFlagDiffuse"] = 0;
		GL.uniform_parameters["uFlagSpecular"] = 0;
		GL.uniform_parameters["uWorldMatrixSub"] = GL.ms.top();
		GL.uniform_parameters["uWidth"] = parseFloat(document.getElementById("width").value) / 100.0;
		GL.uniform_parameters["uPower"] = parseFloat(document.getElementById("power").value);
		GL.uniform_parameters["uExtraColor"] = [1.0, 1.0, 0.0, 1.0];
		GL.uniform_parameters["uLightColor"] = [1.0, 1.0, 1.0, 1.0];
		
		GL.set_ambient_light([0.3, 0.3, 0.3]);
		GL.set_parallel_light(new Vector3(-1, -1, -2).n().to_a());
		
		GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 20.0]), [0, 0, 0], [0, 1, 0]);
		
		const x = LIB.Matrix4.new_rotate_x(Math.PI * parseFloat(document.getElementById("x").value) / 180);
		const y = LIB.Matrix4.new_rotate_y(Math.PI * parseFloat(document.getElementById("y").value) / 180);
		const z = LIB.Matrix4.new_rotate_z(Math.PI * parseFloat(document.getElementById("z").value) / 180);
		const r = x.multiply(y).multiply(z);
		
		for(let i = 0; i < 3; i ++){
			GL.ms.push();
			GL.ms.multiply(Demo.rot_quartanion.to_matrix());
			GL.ms.translate(0, 0, i * 3.0 - 3.0);

			switch(i){
				case 2:
					GL.ms.multiply(r);
					break;
				case 1:
					GL.ms.push();
					GL.ms.multiply(r);
					GL.ms.scale(Math.sqrt(2));
					GL.ms.scale_xyz(4.0, 0.5, 0.5);
					GL.uniform_parameters["uWorldMatrixSub"] = GL.ms.top();
					GL.ms.pop();
					break;
			}

			GL.ms.scale(Math.sqrt(2));
			GL.ms.scale_xyz(4.0, 0.5, 0.5);

			if(i == 1){
				GL.set_program("phong_band");
			}else{
				GL.set_program("phong");
			}
			if(document.getElementById("cube").checked){
				if(i < 2){
					GL.draw_model(OBJ_CUBE);
				}else{
					GL.draw_model(OBJ_CUBE_SUB);
				}
			}else{
				if(i < 2){
					GL.draw_model(OBJ_CUBE_WIREFRAME);
				}else{
					GL.draw_model(OBJ_CUBE_WIREFRAME_SUB);
				}
			}

			GL.ms.pop();
			
		}
	
	}
	
	
	LIB.execute_on_load(initialize);
	
})();


