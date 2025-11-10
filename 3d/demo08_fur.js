
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
	let GL;

	function initialize(){
		Demo.initialize(draw);

		GL = Demo.GL;
		
		let shaders = ["fur_shell", "fur_fin", "phong_texture"];
		for(let i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}

		const obj_globe = Model.create_fragmented_globe_model();
		Demo.load_textures(["fur_shell.png", "fur_fin.png", "texture_snow.png", "texture_tree.png", "texture_fur.png", "texture_cat.png", "texture_globe.png"], (textures)=>{
			const [fur_texture, fur_fin_texture, ...image_textures] = textures;
			for(const texture of image_textures){
				const cube = Model.create_fragmented_cube_model(texture, fur_texture);
				OBJ_CUBES.push(create_model_set(cube, fur_fin_texture));

				const globe = obj_globe.make_textured_object([["uTexture", texture], ["uExtraTexture", fur_texture]]);
				OBJ_GLOBES.push(create_model_set(globe, fur_fin_texture));
			}
		});

	}
	function create_model_set(obj, fur_fin_texture){
		const model = obj.create_gl_model(GL);
		const wireframe = obj.create_gl_wireframe_model(GL);
		const fin_objs = make_fin_fur_objects(GL, obj, 0.3, 3, fur_fin_texture);
		const fins = [];
		const wireframe_fins = [];
		for(const fin of fin_objs){
			fins.push(fin.create_gl_model(GL));
			wireframe_fins.push(fin.create_gl_wireframe_model(GL));
		}
		return { obj: obj, model: model, wireframe: wireframe, fin_objs: fin_objs, fins: fins, wireframe_fins: wireframe_fins };
	}

	let fur_d = new Vector3(0, 0, 0);
	let fur_v = new Vector3(0, 0, 1);
	let fur_q = null;
	const d_max = 1;
	
	function draw(){
		GL.gl.clear(GL.gl.COLOR_BUFFER_BIT | GL.gl.DEPTH_BUFFER_BIT);

		let shift = document.getElementById("shift");
		if(shift){
			GL.uniform_parameters["uShift"] = parseFloat(shift.value);
		}
		
		GL.set_ambient_light([0.1, 0.1, 0.1]);
		GL.set_parallel_light(new Vector3(-1, -1, -2).n().to_a());
		
		GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 10.0]), [0, 0, 0], [0, 1, 0]);
		
		fur_d = fur_d.add(fur_v.div(30));
		
		if(fur_d.len() > 1.0){
			let tmp_fur_v;
			do{
				tmp_fur_v = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).n();
			}while(fur_d.add(tmp_fur_v.div(30)).n() > 1.0);
			fur_v = tmp_fur_v;
		}
		
		
		if(fur_q == null){
			fur_q = Demo.rot_quartanion;
		}else{
			let sample_p1 = Demo.rot_quartanion.to_matrix().multiply_v(new Vector3(1, 1, 1));
			let sample_p2 = fur_q.to_matrix().multiply_v(new Vector3(1, 1, 1));
			let l = sample_p2.sub(sample_p1).len() / d_max;
			let ratio;
			if(l > 1.0){
				ratio = 0.01;
			}else{
				ratio = 1.0 - Math.pow(l, 3);
			}

			fur_q = Demo.rot_quartanion.leap_with(fur_q, ratio);
			if(isNaN(fur_q.w) || isNaN(fur_q.x) || isNaN(fur_q.y) || isNaN(fur_q.z)){
				fur_q = Demo.rot_quartanion;
			}
		}

		let NUM_LAYERS = parseInt(document.getElementById("layers").value);

		GL.ms.push();
		GL.ms.scale(Math.sqrt(2));

		GL.ms.push();

		let x = 0;
		if(document.getElementById("white").checked){
			x = 0;
		}else if(document.getElementById("green").checked){
			x = 1;
		}else if(document.getElementById("brown").checked){
			x = 2;
		}else if(document.getElementById("yellow").checked){
			x = 3;
		}else{
			x = 4;
		}
		const j = document.getElementById("show_globe").checked ? 0 : 1;
		let obj, obj_fin;
		if(j == 1){
			obj = OBJ_CUBES[x];
		}else if(j == 0){
			obj = OBJ_GLOBES[x];
		}

		{
			GL.ms.push();
			GL.ms.multiply(fur_q.to_matrix());
			let m = GL.ms.top();
			GL.ms.pop();

			GL.set_uniform_parameter("uFurMatrix", m);
		}

		GL.ms.push();
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());
		if(document.getElementById("show_model").checked){
			GL.set_program("phong_texture");
			GL.draw_model(obj.model);
			//GL.draw_model(obj.get_gl_wireframe_model(GL));
		}

		//GL.gl.disable(GL.gl.DEPTH_TEST);
		GL.gl.enable(GL.gl.BLEND);
		//GL.gl.blendFunc(GL.gl.SRC_ALPHA, GL.gl.DST_COLOR);
		GL.gl.blendFunc(GL.gl.SRC_ALPHA, GL.gl.ONE_MINUS_SRC_ALPHA);
		//GL.gl.blendFunc(GL.gl.ONE_MINUS_DST_ALPHA, GL.gl.DST_ALPHA);
		//GL.gl.blendFunc(GL.gl.SRC_COLOR, GL.gl.DST_COLOR);
		//GL.gl.blendFuncSeparate(GL.gl.SRC_ALPHA, GL.gl.ONE_MINUS_SRC_ALPHA, GL.gl.ONE, GL.gl.ONE);
		
		GL.gl.depthMask(false);	
		if(!document.getElementById("fin_hide").checked){
			GL.set_uniform_parameter("uFlag", document.getElementById("fin_show_all").checked ? 0 : 1);				
			GL.set_uniform_parameter("uFinLength", parseFloat(document.getElementById("fin_length").value) / 100.0);
			GL.set_uniform_parameter("uDensity", parseFloat(document.getElementById("fin_density").value) / 10.0);
			GL.set_uniform_parameter("uThickness", parseFloat(document.getElementById("fin_thickness").value) / 10.0);
			GL.set_program("fur_fin");

			{
				const objs = [];
				const e = new LIB.Vector3(...GL.uniform_parameters["uEyePosition"]);
				const m = GL.ms.top();
				for(let i = 0; i < obj.fins.length; i ++){
					const fin = obj.fins[i];
					const p = obj.fin_objs[i].v_list[0].aPosition;
					const z = e.sub(m.multiply_v(p)).len();
					objs.push([-z, fin]);
				}
				objs.sort((a, b) => a[0] - b[0]);
				let i = 0;
				for(const [z, obj] of objs){
					GL.draw_model(obj);
				}
			}
		}
		GL.ms.pop();
		if(!document.getElementById("shell_hide").checked){
			GL.set_uniform_parameter("uFlag", document.getElementById("shell_show_all").checked ? 0 : 1);				
			GL.set_uniform_parameter("uDensity", parseFloat(document.getElementById("shell_density").value) / 10.0);
			GL.set_uniform_parameter("uThickness", parseFloat(document.getElementById("shell_thickness").value) / 10.0);
			const length = parseFloat(document.getElementById("shell_length").value) / 100.0;
			for(let k = 0; k < NUM_LAYERS; k ++){
				const r = (k + 1) / NUM_LAYERS;
				GL.ms.push();
				GL.ms.multiply(Demo.rot_quartanion.leap_with(fur_q, Math.pow(r, 2)).to_matrix());
				GL.ms.scale(1.0 + length * r);
				GL.set_uniform_parameter("uFurOffset", Math.pow(k / NUM_LAYERS, 3.0));
				GL.set_program("fur_shell");
				GL.draw_model(obj.model);
				GL.ms.pop();
				
			}
		}
		GL.gl.depthMask(true);	
		GL.ms.pop();
		GL.gl.disable(GL.gl.BLEND);
//			GL.gl.enable(GL.gl.DEPTH_TEST);
		GL.ms.pop();

	
	}
	
	
	const OBJ_GLOBES = [];
	const OBJ_CUBES = [];
	
	function make_fin_fur_objects(GL, obj, height, layers, fur_fin){
		height = 1.0;
		let new_objs = [];

		const h = 0;height / layers;
		function new_fin(new_obj, s0, s1){
			let v0 = { aPosition: s0.aPosition, aNormal: s0.aNormal, aTangent: s0.aNormal, aColor: s0.aColor, aTextureCoordinate: s0.aTextureCoordinate, aExtraTextureCoordinate: new LIB.Vector2(0.0, 0.0)};
			let v1 = { aPosition: s1.aPosition, aNormal: s1.aNormal, aTangent: s0.aNormal, aColor: s1.aColor, aTextureCoordinate: s1.aTextureCoordinate, aExtraTextureCoordinate: new LIB.Vector2(1.0, 0.0)};
			let i0 = new_obj.new_vertex(v0);
			let i1 = new_obj.new_vertex(v1);
			for(let l = 0; l < layers; l ++){
				const p2 = v0.aPosition.add(v0.aNormal.mul(h));
				const p3 = v1.aPosition.add(v1.aNormal.mul(h));
				const v2 = { aPosition: p2, aNormal: v0.aNormal, aTangent: v0.aNormal, aColor: v0.aColor, aTextureCoordinate: v0.aTextureCoordinate, aExtraTextureCoordinate: new LIB.Vector2(0.0, (l + 1) / layers - 0.01) };
				const v3 = { aPosition: p3, aNormal: v1.aNormal, aTangent: v1.aNormal, aColor: v1.aColor, aTextureCoordinate: v1.aTextureCoordinate, aExtraTextureCoordinate: new LIB.Vector2(1.0, (l + 1) / layers - 0.01) }
				const i2 = new_obj.new_vertex(v2);
				const i3 = new_obj.new_vertex(v3);
				new_obj.new_polygon(i0, i2, i1);
				new_obj.new_polygon(i1, i2, i3);
				i0 = i2;
				i1 = i3;
				v0 = v2;
				v1 = v3;
			}
		}

		for(const p of obj.p_list){
			const new_obj = new Model(obj.v_attr_list);
			new_obj.v_attr_list.set("aExtraTextureCoordinate", Vector2);
			new_obj.textures = [...obj.textures];
			new_obj.textures.push(["uExtraTexture", fur_fin]);

			const v1 = obj.v_list[p[0]];
			const v2 = obj.v_list[p[1]];
			const v3 = obj.v_list[p[2]];
			new_fin(new_obj, v1, v2);
			new_fin(new_obj, v2, v3);
			new_fin(new_obj, v3, v1);
			new_objs.push(new_obj);
			//break;
		}


		return new_objs;
	}

	
	LIB.execute_on_load(initialize);
	
})();


