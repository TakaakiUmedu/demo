
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
//	let canvas, context;
	
	let GL;
	
	let shadowTexture;
	let shadowDepthTexture;
	let shadowFBO;
	const shadowWidth = 1024;
	const shadowHeight = 1024;

	function initialize(){
		Demo.initialize(draw);
		
		GL = Demo.GL;
		
		let shaders = ["phong", "shadow_z", "shadow_phong"];
		for(let i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}
		
		const color = new Color(1.0, 1.0, 1.0, 1.0);
		for(let i = 3; i <= 10; i ++){
			let obj = Model.create_pillar_model(color, [], i);
			OBJ_PILLARS[i] = obj.create_gl_model(GL);
		}
		{
			let obj = Model.create_cube_model(new Color(1.0, 1.0, 1.0, 1.0), []);
			OBJ_CUBE = obj.create_gl_model(GL);
		}

		const ext1 = GL.gl.getExtension('OES_texture_float');
		const ext2 = GL.gl.getExtension('WEBGL_color_buffer_float');
//		const ext3 = GL.gl.getExtension("EXT_color_buffer_float");

		if (!ext1 || !ext2) {
			console.error('浮動小数点テクスチャへの描画に必要な拡張機能が利用できません。');
		}

		shadowTexture = GL.gl.createTexture();
		GL.gl.bindTexture(GL.gl.TEXTURE_2D, shadowTexture);
		GL.gl.texImage2D(GL.gl.TEXTURE_2D, 0, GL.gl.RGBA, shadowWidth, shadowHeight, 0, GL.gl.RGBA, GL.gl.FLOAT, null);

		shadowDepthTexture = GL.gl.createRenderbuffer();
		GL.gl.bindRenderbuffer(GL.gl.RENDERBUFFER, shadowDepthTexture);
		GL.gl.renderbufferStorage(GL.gl.RENDERBUFFER, GL.gl.DEPTH_COMPONENT16, shadowWidth, shadowHeight);

		// テクスチャパラメータの設定（描画ターゲットとして使用する場合は、通常はミップマップは不要）
		GL.gl.texParameteri(GL.gl.TEXTURE_2D, GL.gl.TEXTURE_MAG_FILTER, GL.gl.NEAREST);
		GL.gl.texParameteri(GL.gl.TEXTURE_2D, GL.gl.TEXTURE_MIN_FILTER, GL.gl.NEAREST);
		GL.gl.texParameteri(GL.gl.TEXTURE_2D, GL.gl.TEXTURE_WRAP_S, GL.gl.CLAMP_TO_EDGE);
		GL.gl.texParameteri(GL.gl.TEXTURE_2D, GL.gl.TEXTURE_WRAP_T, GL.gl.CLAMP_TO_EDGE);

		GL.gl.bindTexture(GL.gl.TEXTURE_2D, null);
		GL.gl.bindRenderbuffer(GL.gl.RENDERBUFFER, null);
		shadowFBO = GL.gl.createFramebuffer();
	}

	let OBJ_PILLARS = new Map();
	let OBJ_CUBE;

	const tree_width = 0.05;
	const tree_length = 0.7;
	let x = 0;
	function drawTree(n, obj){
		if(n <= 0){
			return;
		}

		const u = Math.sin(Math.PI * x / 50) * 0.01;
		const v = Math.sin(Math.PI * x / 60) * 0.05;
		if(n == 1){
			GL.uniform_parameters["uLightColor"] = [0.5, 1.0, 0.5, 1.0];
		}else{
			GL.uniform_parameters["uLightColor"] = [0.4, 0.3, 0.2, 1.0];
		}
		GL.set_program("phong");

		GL.ms.push();
		GL.ms.push();
		GL.ms.translate(0, 0.5, 0);
		GL.ms.scale_xyz(tree_width, 0.5, tree_width);
		GL.ms.rotate_x(Math.PI / 2.0);
		GL.draw_model(obj);
		GL.ms.pop();

		GL.ms.translate(0, 1, 0);
		GL.ms.scale_xyz(tree_length, tree_length, tree_length);
		for(let i = 0; i < 5; i ++){
			GL.ms.rotate_y(Math.PI * 2 / 5 + u);
			GL.ms.push();
			GL.ms.rotate_x(Math.PI / 3 + v);
			drawTree(n - 1, obj);
			GL.ms.pop();
		}
		GL.ms.pop();

	}

	function drawAll(){
		GL.ms.push();
		GL.ms.translate(0, -1.0, 0);
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());

		const obj = OBJ_PILLARS[parseInt(document.getElementById("shape").value)];
		drawTree(parseInt(document.getElementById("count").value), obj);

		GL.ms.translate(0, -0.05, 0);
		GL.ms.scale_xyz(3, 0.1, 3);
		GL.uniform_parameters["uLightColor"] = [1.0, 1.0, 1.0, 1.0];
		GL.set_program("phong");
		GL.draw_model(OBJ_CUBE);

		GL.ms.pop();
	}

	let lightPosition = new Vector3(0.0, 30.0, 0.0);

	function draw(){
		x ++;
		{
			const t = Math.PI * x / 33;
			//lightPosition = new Vector3(20.0 * Math.sin(t), 30.0, 20.0 * Math.cos(t));
		}
		let lightViewMatrix;
		const lightPos = new Float32Array([lightPosition.x, lightPosition.y, lightPosition.z]);
		if(false){
			const image = GL.draw_to_texture(shadowFBO, shadowTexture, shadowDepthTexture, shadowWidth, shadowHeight, ()=>{
				GL.ms.push();

				GL.set_ambient_light([0.3, 0.3, 0.3]);
				GL.set_parallel_light(new Vector3(-1, -5, -5).n().to_a());
				const cameraV = new Vector3(-lightPosition.z, 0, lightPosition.x).n()
				//const cameraV = new Vector3(Math.random(), Math.random(), Math.random()).n()
				GL.set_camera(30, 1.0, 1, 100, lightPos, [0, -1, 0], [cameraV.x, cameraV.y, cameraV.z]);

				lightViewMatrix = GL.uniform_parameters["uViewMatrix"];

				const v0 = LIB.RawMatrix4.multiply_v4(lightViewMatrix.raw, new Vector3(-1.0, 0.0, -1.0));
				const v1 = LIB.RawMatrix4.multiply_v4(lightViewMatrix.raw, new Vector3(0.0, 0.0, 0.0));
				const v2 = LIB.RawMatrix4.multiply_v4(lightViewMatrix.raw, new Vector3(1.0, 0.0, 1.0));


				GL.set_program("shadow_z");
				drawAll();
				GL.ms.pop();
			});
			document.getElementById("result").src = image;
		}

		{
			GL.gl.clear(GL.gl.COLOR_BUFFER_BIT | GL.gl.DEPTH_BUFFER_BIT);

			GL.uniform_parameters["uExtraTexture"] = shadowTexture;
			GL.uniform_parameters["uLightViewMatrix"] = lightViewMatrix;
			GL.uniform_parameters["uLightPosition"] = lightPos;

			GL.set_ambient_light([0.3, 0.3, 0.3]);
			GL.set_parallel_light(new Vector3(-1, -5, -5).n().to_a());
			
			GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 10.0]), [0, 0, 0], [0, 1, 0]);

			GL.set_program("phong");

			drawAll();

			
		GL.ms.push();
		GL.ms.translate(0, -1.0, 0);
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());

		GL.ms.translate(lightPosition.x / 10, 0.0, lightPosition.z / 10);
		GL.ms.scale_xyz(0.1, 10, 0.1);
		//GL.draw_model(OBJ_CUBE);

		GL.ms.pop();




		GL.ms.push();
		GL.ms.translate(0, -1.0, 0);
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());

		GL.ms.translate(0, -0.05, 0);
		GL.ms.scale_xyz(3, 0.1, 3);
		GL.draw_model(OBJ_CUBE);

		GL.ms.pop();


		}

		return;
	
	}
	
	

	
	LIB.execute_on_load(initialize);
	
})();


