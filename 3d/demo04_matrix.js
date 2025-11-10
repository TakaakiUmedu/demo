
(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;
	
	let GL;
	
	const OBJ_CUBES = [];
	let table;
	function initialize(){
		Demo.initialize(draw);
		Demo.rot_quartanion = LIB.Quartanion.new_rotate(-Math.PI / 3, new LIB.Vector3(-0.1, 1, 0.2).n());
		
		GL = Demo.GL;
				
		let shaders = ["phong"];
		for(let i = 0; i < shaders.length; i ++){
			GL.load_shader(shaders[i]);
		}
		
		OBJ_CUBES.push(Model.create_cube_model(new Color(1.0, 1.0, 1.0, 1.0)).create_gl_model(GL));
		OBJ_CUBES.push(Model.create_cube_model(new Color(1.0, 0.0, 0.0, 1.0)).create_gl_model(GL));
		OBJ_CUBES.push(Model.create_cube_model(new Color(0.0, 1.0, 0.0, 1.0)).create_gl_model(GL));
		OBJ_CUBES.push(Model.create_cube_model(new Color(0.0, 0.0, 1.0, 1.0)).create_gl_model(GL));

		table = document.getElementById("matrix");
		const names = ["赤", "緑", "青"];
		for(let i = 0; i < 3; i ++){
			let tr = document.createElement("tr");
			let th = document.createElement("th");
			th.appendChild(document.createTextNode(names[i]));
			tr.appendChild(th);
			{
				let td = document.createElement("td");
				td.appendChild(document.createTextNode("[透視変換行列]"));
				td.className = "matrix_like";
				tr.appendChild(td);
			}
			tr.appendChild(make_add_button(i));
			tr.appendChild(make_new_matrix(i));
			tr.appendChild(make_add_button(i));
			{
				let td = document.createElement("td");
				td.appendChild(document.createTextNode("[オブジェクトの各頂点の座標]"));
				td.className = "matrix_like";
				tr.appendChild(td);
			}
			table.append(tr);
		}

	}

	const matrix_kinds = ["平行移動", "回転(X軸周り)", "回転(Y軸周り)", "回転(Z軸周り)", "拡大縮小", "上と同じ"];
	const matrix_value_available = [new Set([0, 1, 2]), new Set([3]), new Set([4]), new Set([5]), new Set([6, 7, 8]), new Set([])];
	const matrix_value_names = ["Tx", "Ty", "Tz", "α", "β", "γ", "Sx", "Sy", "Sz"];
	function make_new_matrix(col){
		const td = document.createElement("td");
		td.className = "matrix";
		const select = document.createElement("select");
		for(let i = 0; i < matrix_kinds.length; i ++){
			if(col == 0 && i == matrix_kinds.length - 1){
				continue;
			}
			let option = document.createElement("option");
			option.appendChild(document.createTextNode(matrix_kinds[i]));
			option.value = "" + i;
			if(i == 0){
				option.selected = true;
			}
			select.appendChild(option);
		}
		td.appendChild(select);
		td.appendChild(document.createTextNode("\u00a0\u00a0\u00a0\u00a0"));
		{
			const input = document.createElement("input");
			input.type = "button";
			input.value = "削除";

			input.addEventListener("click", ()=> {
				const parent = td.parentElement;
				for(let node = parent.firstChild; node !== null; node = node.nextSibling){
					if(node === td){
						parent.removeChild(node.nextSibling);
						parent.removeChild(node);
						break;
					}
				}
			});
			td.appendChild(input);
		}

		for(let j = 0; j < matrix_value_names.length; j ++){
			let span = document.createElement("span");
			span.appendChild(document.createElement("br"));
			span.appendChild(document.createTextNode(matrix_value_names[j] + " : "));
			let input = document.createElement("input");
			input.type = "text";
			if(j < 6){
				input.value = "0.0";
			}else{
				input.value = "1.0";
			}
			span.appendChild(input);
			td.appendChild(span);
		}
		td.addEventListener("change", ()=> {set_matrix_kind(td);});
		set_matrix_kind(td);
		return td;
	}
	function set_matrix_kind(td){
		let select = td.getElementsByTagName("select")[0];
		let spans =  td.getElementsByTagName("span");
		let i = parseInt(select.value);
		let values = matrix_value_available[i];
		for(let j = 0; j < matrix_value_names.length; j ++){
			let span = spans[j];
			if(values.has(j)){
				span.style.display = "";
			}else{
				span.style.display = "none";
			}
		}
	}
	function make_add_button(col){
		const td = document.createElement("td");
		const input = document.createElement("input");
		input.type = "button";
		input.value = "×";

		input.addEventListener("click", ()=> {
			const parent = td.parentElement;
			for(let node = parent.firstChild; node !== null; node = node.nextSibling){
				if(node === td){
					parent.insertBefore(make_add_button(col), node);
					parent.insertBefore(make_new_matrix(col), node);
					break;
				}
			}
		});

		td.appendChild(input);
		return td;
	}

	function getParameters(td){
		const inputs = td.getElementsByTagName("input");
		const results = [];
		for(const input of inputs){
			if(input.type === "button"){
				continue;
			}
			try{
				const value = parseFloat(input.value);
				if(isNaN(value)){
					throw "";
				}
				results.push(value);
			}catch{
				return "\"" + input.value + "\"は数値ではありません。";
			}
		}

		return results;
	}

	function draw(){
		GL.gl.clear(GL.gl.COLOR_BUFFER_BIT | GL.gl.DEPTH_BUFFER_BIT);
		GL.gl.enable(GL.gl.DEPTH_TEST);
		GL.uniform_parameters["uLightColor"] = [1.0, 1.0, 1.0, 1.0];

		
		GL.set_ambient_light([0.4, 0.4, 0.4]);
		GL.set_parallel_light(new Vector3(-10, -15, -5).n().to_a());
		
		GL.set_camera(30, canvas.width / canvas.height, 0.1, 50, new Float32Array([0.0, 0.0, 15.0]), [0, 1.5, 0], [0, 1, 0]);
		
		GL.ms.push();
		//GL.ms.translate(0, -1.0, 0);
		GL.ms.scale(1.5, 1.5, 1.5);
		GL.ms.multiply(Demo.rot_quartanion.to_matrix());

		//GL.set_uniform_parameter("uBumpMap", globe_bump);
		//GL.set_uniform_parameter("uTexture", globe_texture);
		GL.set_program("phong");

		GL.ms.push();
		GL.ms.scale_xyz(5.0, 0.1, 5.0);
		GL.ms.translate(0.0, -0.5, 0.0);
		GL.draw_model(OBJ_CUBES[0]);
		GL.ms.pop();
		
		let errors = [];
		const trs = table.getElementsByTagName("tr");
		const parameters = [[], [], []];
		for(let i = 0; i < 3; i ++){
			const tr = trs[i];
			GL.ms.push();
			const parameter = [];
			for(let node = tr.firstChild; node !== null; node = node.nextSibling){
				if(node.className !== "matrix"){
					continue;
				}
				const select = parseInt(node.getElementsByTagName("select")[0].value);
				const values = getParameters(node);
				if(typeof values === "string"){
					parameter.push({select: -1, values: []});
					errors.push(values);
				}else{
					parameter.push({select: select, values: values});
				}
			}
			parameters[i] = parameter;
		}
		function apply(col, row){
			const parameter = parameters[col][row];
			const select = parameter.select;
			const values = parameter.values;
			switch(select){
				case 0:
					GL.ms.translate(values[0], values[1], values[2]);
					break;
				case 1:
					GL.ms.rotate_x(Math.PI * values[3] / 180);
					break;
				case 2:
					GL.ms.rotate_y(Math.PI * values[4] / 180);
					break;
				case 3:
					GL.ms.rotate_z(Math.PI * values[5] / 180);
					break;
				case 4:
					GL.ms.scale_xyz(values[6], values[7], values[8]);
					break;
				case 5:
					if(col >= 1 && row < parameters[col - 1].length){
						apply(col - 1, row);
					}else{
						errors.push("“上と同じ”が選ばれていますが、上に有効な設定がありません。");
					}
			}
		}
		for(let i = 0; i < 3; i ++){
			for(let j = 0; j < parameters[i].length; j ++){
				apply(i, j);
			}
		
			GL.draw_model(OBJ_CUBES[i + 1]);
			GL.ms.pop();
		}
		
		const error_p = document.getElementById("errors");
		while(error_p.firstChild !== null){
			error_p.removeChild(error_p.firstChild);
		}
		for(let i = 0; i < errors.length; i ++){
			if(i > 0){
				error_p.appendChild(document.createElement("br"));
			}
			error_p.appendChild(document.createTextNode(errors[i]));
		}

		GL.ms.pop();
		
	}

	
	LIB.execute_on_load(initialize);
	
})();


