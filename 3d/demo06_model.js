
(function(){
	let Vector2 = LIB.Vector2;
	let Vector3 = LIB.Vector3;
	let Color = LIB.Color;
	
	let GL;
	function initialize(){
		Demo.initialize(draw);
		GL = Demo.GL;
		
		let shaders = ["gouraud", "phong", "phong_texture", "phong_texture_bump", "phong_vertex", "phong_extra", "gouraud_extra"];
		for(let i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}
		for(let k = 0; k < 2; k ++){
			const obj_globe = [];
			const obj_globe_flat = [];
			const obj_globe_wireframe = [];
			const obj_vertex = [];
			const obj_vertex_wireframe = [];
			
			for(let j = 0; j < 3; j ++){
				let model = Model.create_octahedron_model(new Color(0.5, 1.0, 1.0, 1.0));
				for(let i = 0; i < 2; i ++){
					model = model.fragment_object();
					model.fit_to_globe(1.0);
				}
				//MODEL_GLOBE = model;

				function randomize_normals(model){
					for(const v of model.v_list){
					}
				}

				function randomize_colors(model){
					for(const v of model.v_list){
						v.aColor = Demo.hsv2rgb(Math.random(), 1.0, 1.0);
					}
				}

				function set_rainbow_colors(model){
					let h = 0;
					for(const v of model.v_list){
						v.aColor = Demo.hsv2rgb(Math.atan2(v.aPosition.x, v.aPosition.z) / Math.PI / 2 + 0.5, 1.0, 1.0);
//						v.aColor = Demo.hsv2rgb((v.aPosition.y + 1.0) / 2.0, 1.0, 1.0);
//						v.aColor = Demo.hsv2rgb((Math.asin(v.aPosition.y) / Math.PI + 0.5), 1.0, 1.0);
					}
				}

				if(k == 1){
					randomize_normals(model);
				}
				if(j == 1){
					set_rainbow_colors(model);
				}else if(j == 2){
					randomize_colors(model);
				}
				const model_flat = model.make_flat_object();
				if(k == 0){
//					randomize_normals(model_flat);
				}
				obj_globe.push(model.create_gl_model(GL));

				obj_globe_flat.push(model_flat.create_gl_model(GL));

				const vertex = make_vertex_object(model);
				obj_vertex.push(vertex.create_gl_model(GL));
				vertex.set_vertex_color(new Color(0.0, 0.0, 0.0, 1.0));
				obj_vertex_wireframe.push(create_gl_wireframe_model_for_vertex_model(vertex));

				model.set_vertex_color(new Color(0.5, 0.5, 0.5, 1.0));
				obj_globe_wireframe.push(model.create_gl_wireframe_model(GL));
//				obj.set_vertex_color(new Color(0.5, 1.0, 1.0, 1.0));
			}
			OBJ_GLOBE.push(obj_globe);
			OBJ_GLOBE_FLAT.push(obj_globe_flat);
			OBJ_GLOBE_WIREFRAME.push(obj_globe_wireframe);
			OBJ_VERTEX.push(obj_vertex);
			OBJ_VERTEX_WIREFRAME.push(obj_vertex_wireframe);
		}
	}
//	let MODEL_GLOBE;
	const OBJ_GLOBE = [];
	const OBJ_GLOBE_FLAT = [];
	const OBJ_GLOBE_WIREFRAME = [];
	const OBJ_VERTEX = [];
	const OBJ_VERTEX_WIREFRAME = [];

	function draw(){
		let shift = document.getElementById("shift");
		if(shift){
			GL.uniform_parameters["uShift"] = parseFloat(shift.value);
		}
		
		GL.uniform_parameters["uSize"] = parseFloat(document.getElementById("scale").value) / 500.0;
		GL.uniform_parameters["uMixRatio"] = parseFloat(document.getElementById("normal_random").value) / 100.0;
		GL.set_ambient_light([0.1, 0.1, 0.1]);
		GL.set_parallel_light(Demo.light);
		
		GL.set_camera(30, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 7.0]), [0, 0, 0], [0, 1, 0]);
		
		GL.ms.push();
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());

		const n = 1;//document.getElementById("normal_normal").checked ? 0 : 1;
		const c = document.getElementById("color_single").checked ? 0 : (document.getElementById("color_rainbow").checked ? 1 : 2);

		if(document.getElementById("gouraud").checked){
			GL.set_program("gouraud_extra");
			GL.draw_model(OBJ_GLOBE[n][c]);
		}
		if(document.getElementById("phong").checked){
			GL.set_program("phong_extra");
			GL.draw_model(OBJ_GLOBE[n][c]);
		}

		if(document.getElementById("wireframe").checked){
			GL.set_program("gouraud");
			GL.draw_model(OBJ_GLOBE_WIREFRAME[n][c]);
		}
		if(document.getElementById("polygon").checked){
			GL.set_program("gouraud");
			GL.draw_model(OBJ_GLOBE_FLAT[n][c]);
		}
		const vertexframe = document.getElementById("vertexframe");
		if(document.getElementById("vertex").checked){
			GL.set_program("phong_vertex");
			GL.draw_model(OBJ_VERTEX[n][c]);
			vertexframe.disabled = false;
			if(vertexframe.checked){
				GL.draw_model(OBJ_VERTEX_WIREFRAME[n][c]);
			}
		}else{
			vertexframe.disabled = true;
		}
		GL.ms.pop();

	}

	const CIRCLE_POINTS = 30;
	function make_vertex_object(obj){
		obj.v_attr_list.set("aExtraNormal", Vector3);

		let new_obj = new Model([
			["aPosition", Vector3],
			["aColor", Color],
			["aNormal", Vector3],
			["aTangent", Vector3],
			["aExtraNormal", Vector3],
			["aExtraTangent", Vector3],
		]);
		const zero = new Vector3(0.0, 0.0, 0.0);
		for(const s of obj.v_list){
			const p = s.aPosition;
			const n = s.aNormal.n();
			const r = LIB.Matrix4.new_rotate(Math.PI * 30 * Math.random() / 180, new Vector3(Math.random(), Math.random(), Math.random()).n());
			const e = r.multiply_v(n);
			const c = new_obj.new_vertex({ aPosition: p, aColor: s.aColor, aNormal: n, aTangent: zero, aExtraNormal: e, aExtraTangent: zero });
			s.aExtraNormal = e;
			let x = n.x;
			let y = n.y;
			let z = n.z;
			let v;
			if(Math.abs(x) >= 0.0001 || Math.abs(y) >= 0.0001){
				v = new Vector3(-y, x, 0);
			}else{
				v = new Vector3(-z, 0, x);
			}
			v = v.n();
			let vertexes = [];

			for(let j = 0; j < CIRCLE_POINTS; j ++){
				const t = LIB.Matrix4.new_rotate(Math.PI * 2 * j / CIRCLE_POINTS, n).multiply_v(v);
				const m = new_obj.new_vertex({ aPosition : p, aColor: s.aColor, aNormal: n, aTangent: t, aExtraNormal: e, aExtraTangent: r.multiply_v(t) });
				vertexes.push(m);
			}
			for(let j = 0; j < CIRCLE_POINTS; j ++){
				new_obj.new_polygon(c, vertexes[j], vertexes[(j + 1) % CIRCLE_POINTS]);
			}
		}
		
		return new_obj;
	}

	function create_gl_wireframe_model_for_vertex_model(obj){
		const index_list = [];
		for(let i = 0; i < obj.p_list.length; i ++){
			const p = obj.p_list[i];
			index_list.push(p[1]);
			index_list.push(p[2]);
		}
		return GL.create_model(obj.create_vertex_data(), index_list, GL.gl.LINES);
	}


	LIB.execute_on_load(initialize);
	
})();


