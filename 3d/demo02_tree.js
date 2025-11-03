
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
//	let canvas, context;
	
	let GL;
	

	function initialize(){
		Demo.initialize(draw);
		
		GL = Demo.GL;
		
		let shaders = ["phong"];
		for(let i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}
		
		const color = new Color(0.5, 1.0, 0.5, 1.0);
		let obj = Model.create_cube_model(color, []);
		OBJ_CUBE = obj.create_gl_model(GL);
		
	}

	let OBJ_CUBE;

	const tree_width = 0.05;
	const tree_length = 0.7;
	let x = 0;
	function drawTree(n){
		if(n <= 0){
			return;
		}

		const u = Math.sin(Math.PI * x / 50) * 0.01;
		const v = Math.sin(Math.PI * x / 60) * 0.05;

		GL.ms.push();
		GL.ms.push();
		GL.ms.translate(0, 0.5, 0);
		GL.ms.scale_xyz(tree_width, 1, tree_width);
		GL.draw_model(OBJ_CUBE);
		GL.ms.pop();

		GL.ms.translate(0, 1, 0);
		GL.ms.scale_xyz(tree_length, tree_length, tree_length);
		for(let i = 0; i < 5; i ++){
			GL.ms.rotate_y(Math.PI * 2 / 5 + u);
			GL.ms.push();
			GL.ms.rotate_x(Math.PI / 3 + v);
			drawTree(n - 1);
			GL.ms.pop();
		}
		GL.ms.pop();

	}

	function draw(){
		x ++;
		GL.gl.clear(GL.gl.COLOR_BUFFER_BIT | GL.gl.DEPTH_BUFFER_BIT);

		let shift = document.getElementById("shift");
		if(shift){
			GL.uniform_parameters["uShift"] = parseFloat(shift.value);
		}
		
		GL.set_ambient_light([0.3, 0.3, 0.3]);
		GL.set_parallel_light(new Vector3(-1, -5, -5).n().to_a());
		
		GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 7.0]), [0, 0, 0], [0, 1, 0]);

		GL.ms.push();
		GL.ms.translate(0, -1.0, 0);
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());
		GL.set_program("phong");
		drawTree(parseInt(document.getElementById("count").value));
		GL.ms.pop();
		
		return;
	
	}
	
	

	
	LIB.execute_on_load(initialize);
	
})();


