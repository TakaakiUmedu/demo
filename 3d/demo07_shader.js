
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
	let GL;
	
	const textures = [];
	const bump_textures = [];

	
	const radios = [];
	let radios_both_separate;

	function initialize(){
		Demo.initialize(draw);
		
		GL = Demo.GL;

		const shaders = ["shaders"];
		for(var i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}

		
		const options = ["white", "globe", "soccor", "stone", "star"];
		const texture_names = [];
		for(const option of options){
			texture_names.push(`texture_${option}.png`);
			texture_names.push(`bump_${option}.png`);
		}
		texture_names.push("texture_landscape.png");
		texture_names.push("bump_stripe.png");

		Demo.load_textures(texture_names, (_textures) => {
			for(let i = 0; i < options.length + 1; i ++){
				textures.push(_textures[i * 2]);
				bump_textures.push(_textures[i * 2 + 1]);
			}

			const cube = Model.create_fragmented_cube_model(textures[0], bump_textures[0])
			OBJ_CUBE = cube.create_gl_model(GL);
			const globe = Model.create_fragmented_globe_model().make_textured_object([["uTexture", textures[0]], ["uExtraTexture", bump_textures[0]]]);
			OBJ_GLOBE = globe.create_gl_model(GL);
			OBJ_GLOBE_FLAT = globe.make_flat_object().create_gl_model(GL);
			const pillar = Model.create_pillar_model(new Color(1.0, 1.0, 1.0, 1.0), [["uTexture", textures[0]], ["uExtraTexture", bump_textures[0]]]);
			OBJ_PILLAR = pillar.create_gl_model(GL);
			OBJ_PILLAR_FLAT = pillar.make_flat_object().create_gl_model(GL);
		});

		document.getElementById("canvas").addEventListener("dblclick", (event)=>{
			if(zoom){
				zoom.d = true;
			}else{
				let x = Math.floor(5 * event.clientX / canvas.width);
				let y = Math.floor((event.clientY - 320) / 128 + 0.5);
				if(x >= 0 && x < 5 && y >= 0 && y < 3){
					zoom = {
						x: x, y: y, t: 0, d: false,
					};
				}
			}
		});

		function change_selection_both(){
			for(let i = 0; i < options.length; i ++){
				if(radios[0][i].checked){
					radios[1][i].checked = true;
					radios[2][i].checked = true;
					break;
				}
			}
		}
		function change_selection(){
			let v = -1;
			let selected = [-1, -1];
			for(let j = 1; j < 3; j ++){
				const l = radios[j];
				for(let i = 0; i < l.length - 1; i ++){
					if(l[i].checked){
						selected[j - 1] = i;
						break;
					}
				}
			}
			if(selected[0] == selected[1] && selected[0] != -1){
				radios[0][selected[0]].checked = true;
			}else{
				radios_both_separate.checked = true;
			}
		}

		for(const name of ["both", "texture", "bump"]){
			const l = [];
			for(const option of options){
				const radio = document.getElementById(`${name}_${option}`);
				l.push(radio);
				if(name === "both"){
					radio.addEventListener("change", change_selection_both);
				}else{
					radio.addEventListener("change", change_selection);
				}
			}
			radios.push(l);
		}
		{
			let radio;
			radio = document.getElementById("texture_landscape");
			radios[1].push(radio);
			radio.addEventListener("change", change_selection);
			radio = document.getElementById("bump_stripe");
			radios[2].push(radio);
			radio.addEventListener("change", change_selection);
		}
		radios_both_separate = document.getElementById("both_separate");

	}
	let zoom = null;
	let OBJ_CUBE;
	let OBJ_GLOBE;
	let OBJ_PILLAR;
	let OBJ_GLOBE_FLAT;
	let OBJ_PILLAR_FLAT;

	const ZOOM_COUNT = 500;
	const ZOOM_R = 8;
	function draw(){
		GL.uniform_parameters["uBumpRatio"] = [1.0, 1.0];
		GL.uniform_parameters["uRho"] = 1.0;
		GL.uniform_parameters["uRoughness"] = 10.0;
		GL.uniform_parameters["uUseTexture"] = document.getElementById("ambient_mapping").checked ? 2 : 1;
		GL.uniform_parameters["uRoughness"] = parseFloat(document.getElementById("roughness").value) / 100.0;

		GL.uniform_parameters["uFlagAmbient"] = document.getElementById("ambient").checked ? 0 : 1;
		GL.uniform_parameters["uFlagDiffuse"] = document.getElementById("diffuse").checked ? 0 : 1;
		GL.uniform_parameters["uFlagSpecular"] = document.getElementById("specular").checked ? 0 : 1;

		GL.uniform_parameters["uShiftBump"] = parseFloat(document.getElementById("shift_bump").value);
		GL.uniform_parameters["uShiftParallax"] = parseFloat(document.getElementById("shift_parallax").value);

		const shaders = [0, 1, 2, 3, 4];
		GL.set_ambient_light([0.4, 0.4, 0.4]);
		GL.set_parallel_light(Demo.light);
		{	
			let p = new Vector3(0.0, 0.0, 0.0);
			let w = 30;
			if(zoom){
				let p2 = new Vector3((zoom.x - shaders.length / 2.0 + 0.5) / shaders.length * 8.5, -zoom.y * 2 + 2, 0.0);
				let t;
				if(zoom.d){
					zoom.t -= Demo.lapse;
					if(zoom.t <= 0){
						zoom = null;
						t = 0.0;
					}else{
						t = zoom.t;
					}
				}else{
					zoom.t += Demo.lapse;
					if(zoom.t >= ZOOM_COUNT){
						zoom.t = ZOOM_COUNT;
					}
					t = zoom.t;
				}
				let r = t / ZOOM_COUNT;
				r = Math.pow(r, 2) * (1.0 - Math.pow(1.0 - r, 2));
				p = p.add(p2.sub(p).mul(r));
				w = 30 + (ZOOM_R - 30) * r;
			}
			GL.set_camera(w, canvas.width / canvas.height, 0.1, 100, new Float32Array([0.0, 0.0, 16.0]), [p.x, p.y, p.z], [0, 1, 0]);
		}
		
		{
			const r = parseFloat(document.getElementById("color_r").value) / 255;
			const g = parseFloat(document.getElementById("color_g").value) / 255;
			const b = parseFloat(document.getElementById("color_b").value) / 255;
			GL.uniform_parameters["uColor"] = [r, g, b, 1.0];
		}

		const flat = document.getElementById("shape_flat").checked;
		const obj_globe = flat ? OBJ_GLOBE_FLAT : OBJ_GLOBE;
		const obj_pillar = flat ? OBJ_PILLAR_FLAT : OBJ_PILLAR;

		const objects = [OBJ_CUBE, obj_globe, obj_pillar];
		for(let k = 0; k < objects.length; k ++){
			const obj = objects[k];
			for(let i = 0; i < 2; i ++){
				const l = radios[i + 1];
				for(let j = 0; j < l.length; j ++){
					if(l[j].checked){
						if(i == 0){
							obj.textures[i][1] = textures[j];
						}else{
							obj.textures[i][1] = bump_textures[j];
							if(k >= 1 && j > 3){
								obj.uniform_parameters["uBumpRatio"] = [9.0, 3.0];
							}else{
								obj.uniform_parameters["uBumpRatio"] = [1.0, 1.0];
							}
						}
					}
				}
			}
		}
		for(let i = 0; i < shaders.length; i ++){
			for(let j = 0; j < 3; j ++){
				GL.uniform_parameters["uShader"] = shaders[i];

				GL.set_program("shaders");
				GL.ms.push();
				GL.ms.translate((i - shaders.length / 2.0 + 0.5) / shaders.length * 8.5, j * 2 - 2, 0);
				GL.ms.multiply(Demo.rot_quartanion.to_matrix());
				
				GL.ms.scale(0.8);
				if(j == 0){
					GL.ms.scale(Math.sqrt(2));
					GL.draw_model(OBJ_CUBE);
				}else if(j == 1){
					GL.draw_model(obj_globe);
				}else{
					GL.ms.scale(0.8);
					GL.draw_model(obj_pillar);
				}
				
				GL.ms.pop();
			}
			
		}

	
	}
	
	
	
	LIB.execute_on_load(initialize);
	
})();


