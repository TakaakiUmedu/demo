(function(){
	if(self.LIB == undefined){
		LIB = new Object();
	}

	LIB.GL = function(id){
		this.canvas = document.getElementById(id);
		this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
		
		this.gl.clearColor(0.0, 0.0, 0.0, 0.0);
		this.gl.clearDepth(10000.0);
		this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
		
		this.gl.enable(this.gl.CULL_FACE);
		this.gl.enable(this.gl.DEPTH_TEST);
		this.gl.depthFunc(this.gl.LEQUAL);
		this.ms = new LIB.MatrixStack();
		
		this.uniform_parameters = {};
		this.program_table = {};
		this.waitingForLoad = 0;

		this.cur_program = null;
	}
	
	let UniformTypes = {};
	
	(function(){
		let i = 0;
		UniformTypes["mat4"] = i ++;
		UniformTypes["vec3"] = i ++;
		UniformTypes["vec4"] = i ++;
		UniformTypes["float"] = i ++;
		UniformTypes["int"] = i ++;
		UniformTypes["bool"] = i ++;
		UniformTypes["sampler2D"] = i ++;
	})();

	let UniformType_mat4 = UniformTypes["mat4"];
	let UniformType_vec2 = UniformTypes["vec2"];
	let UniformType_vec3 = UniformTypes["vec3"];
	let UniformType_vec4 = UniformTypes["vec4"];
	let UniformType_float = UniformTypes["float"];
	let UniformType_int = UniformTypes["int"];
	let UniformType_sampler2D = UniformTypes["sampler2D"];
	
	LIB.GL.prototype = {
		create_shader: function(type, src){
			let shader = this.gl.createShader(type);
			
			this.gl.shaderSource(shader, src);
			
			this.gl.compileShader(shader);
			
			if(this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)){
				return shader;
			}else{
				LIB.debug_output(this.gl.getShaderInfoLog(shader));
			}
		},
		
		
		create_program: function(vs, fs, uniforms, attributes){
			let program = this.gl.createProgram();
			
			this.gl.attachShader(program, this.create_shader(this.gl.VERTEX_SHADER, vs));
			this.gl.attachShader(program, this.create_shader(this.gl.FRAGMENT_SHADER, fs));
			
			this.gl.linkProgram(program);
			
			if(this.gl.getProgramParameter(program, this.gl.LINK_STATUS)){
				
				for(let i = 0; i < uniforms.length; i ++){
					let uniform = uniforms[i];
					uniform.type = UniformTypes[uniform.type];
				}
				
				return {program: program, uniforms: uniforms, attributes: attributes};
			}else{
//				throw this.gl.getProgramInfoLog(program);
				LIB.debug_output(this.gl.getProgramInfoLog(program));
			}
		},
		
		set_program: function(program_name, parameters){
			let program = this.program_table[program_name];
			if(!program){
				return;
			}
			this.cur_program = program;
			this.gl.useProgram(program.program);

			this.set_unoform_parameters(this.uniform_parameters);
			
			this.program = program;
		},

		set_unoform_parameters(uniform_parameters){
			const program = this.cur_program;
			for(const uniform of program.uniforms){
				const param = uniform_parameters[uniform.name];
				let textured = false;
				if(param != undefined){
					if(uniform.type == UniformType_sampler2D){
						this.gl.activeTexture(this.gl.TEXTURE2);
						this.gl.bindTexture(this.gl.TEXTURE_2D, param);
						this.gl.uniform1i(this.gl.getUniformLocation(program.program, uniform.name), 2);
						textured = true;
					}else{
						let location = this.gl.getUniformLocation(program.program, uniform.name);
						switch(uniform.type){
						case UniformType_mat4:
							this.gl.uniformMatrix4fv(location, false, param.raw);
							break;
						case UniformType_vec2:
							this.gl.uniform2fv(location, param);
							break;
						case UniformType_vec3:
							this.gl.uniform3fv(location, param);
							break;
						case UniformType_vec4:
							this.gl.uniform4fv(location, param);
							break;
						case UniformType_float:
							this.gl.uniform1f(location, param);
							break;
						case UniformType_int:
							this.gl.uniform1i(location, param);
							break;
						default:
							throw "Unknown uniform type: " + uniform.type;
						}
					}
				}
				if(textured){
					this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);
				}
			}
		},
		
		create_vbo: function(data){
			return this.create_obj(this.gl.ARRAY_BUFFER, new Float32Array(data));
		},
		create_ibo: function(data){
			return this.create_obj(this.gl.ELEMENT_ARRAY_BUFFER, new Int16Array(data));
		},
		create_obj: function(type, data){
			let obj = this.gl.createBuffer();
			this.gl.bindBuffer(type, obj);
			this.gl.bufferData(type, data, this.gl.STATIC_DRAW);
			this.gl.bindBuffer(type, null);
			return obj;
		},
		create_model: function(model_data, index_list, type, textures){
			let vbo_list = [];
			for(let i = 0; i < model_data.length; i ++){
				let data = model_data[i];
				vbo_list.push({
					vbo:    this.create_vbo(data.data),
					name:   data.name,
					stride: data.stride,
				});
			}
			if(textures === null || textures === undefined){
				textures = {};
			}
			return {
				vbo_list: vbo_list,
				ibo:      this.create_ibo(index_list),
				length:   index_list.length,
				type:     type,
				textures:  textures,
				uniform_parameters: {},
			};
		},
		TEXTURES: ["TEXTURE0", "TEXTURE1", "TEXTURE2"],
		draw_model: function(model){
			if(model.textures.length > 0){
				let j = 0;
				for(let i = 0; i < model.textures.length; i ++){
					const [name, texture] = model.textures[i];
					if(texture.constructor !== WebGLTexture){
						throw "テクスチャのデータではありません。";
					}
					const location = this.gl.getUniformLocation(this.program.program, name);
					if(location !== null){
						this.gl.activeTexture(this.gl[this.TEXTURES[j]]);
						this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
						this.gl.uniform1i(location, j);
						j ++;
					}
				}
				if(j > 0){
					this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);
				}
			}

			this.set_unoform_parameters(model.uniform_parameters);

			this.gl.uniformMatrix4fv(this.gl.getUniformLocation(this.program.program, 'uWorldMatrix'), false, this.ms.top().raw);
			
			for(let i = 0; i < model.vbo_list.length; i ++){
				let data = model.vbo_list[i];
				let location = this.gl.getAttribLocation(this.program.program, data.name);
				if(location >= 0){
					this.gl.bindBuffer(this.gl.ARRAY_BUFFER, data.vbo);
					this.gl.enableVertexAttribArray(location);
					this.gl.vertexAttribPointer(location, data.stride, this.gl.FLOAT, false, 0, 0);
				}
			}
			
			this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, model.ibo);
			this.gl.drawElements(model.type, model.length, this.gl.UNSIGNED_SHORT, 0);
		},
		flush: function(){
//			this.gl.clear();
			this.gl.flush();
		},
		set_parallel_light: function(parallel_light_vector){
			this.uniform_parameters["uParallelLightV"] = new Float32Array(parallel_light_vector);
		},
		set_ambient_light: function(ambient_light_color){
			this.uniform_parameters["uAmbientLightC"] = new Float32Array(ambient_light_color);
		},
		set_camera: function(fovy, aspect, near, far, eye, center, up){
			let p = LIB.Matrix4.new_perspective(fovy, aspect, near, far);
			let v = LIB.Matrix4.new_view(eye, center, up);
//			let vp_matrix = 
//			vp_matrix.multiply(LIB.Matrix4.new_view(eye, center, up));
//			vp_matrix.multiply(
//			vp_matrix.multiply_by();

//vp_matrix = LIB.Matrix4.new_identity();
//v = LIB.Matrix4.new_identity();

			this.uniform_parameters["uEyePosition"] = eye;
			this.uniform_parameters["uViewMatrix"] = v;
			this.uniform_parameters["uViewMatrix"] = v.multiply(p);
		},
		set_uniform_parameter: function(name, value){
			this.uniform_parameters[name] = value;
		},
		prepare_shader: function(name, shader){
			let vs, fs;
			shader.replace(/\/\*[\s\S]+\*\//g, '');
			shader.replace(/\/\/.*/g, '');
			
			let match;
			if(match = shader.match(/^#start\s+vertex_shader\s([\s\S]*)^#end\s+vertex_shader\s/m)){
				vs = match[1];
			}
			if(match = shader.match(/^#start\s+fragment_shader\s([\s\S]*)^#end\s+fragment_shader\s/m)){
				fs = match[1];
			}
			
			let re = /\b(attribute|uniform)\s+([a-z0-9_]+)\s+([a-z0-9_]+);/ig;
			let attributes = [];
			let uniforms = [];
			while(match = re.exec(shader)){
				let item = {type: match[2], name: match[3]};
				if(match[1] == "attribute"){
					attributes.push(item);
				}else{
					uniforms.push(item);
				}
			}
			
			if(vs && fs){
				this.program_table[name] = this.create_program(vs, fs, uniforms, attributes);
				this.waitingForLoad --;
			}else{
				LIB.debug_output("Invalid shader file: " + shader.length + shader);
			}
		},
		load_shader: function(name){
			let gl = this;
			this.waitingForLoad ++;
			LIB.download(name + ".glsl", {
				onsuccess: function(shader){
					gl.prepare_shader(name, shader);
				},
				onerror: on_shader_load_error,
				include_filter: shader_incliude_filter
			});
		},
		prepare_texture: function(image){
			let texture = this.gl.createTexture();
			this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
			this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, image);
			this.gl.generateMipmap(this.gl.TEXTURE_2D);
			this.gl.bindTexture(this.gl.TEXTURE_2D, null);
			return texture;
		},
		load_texture: function(name, callback){
			let image = new Image();
			
			this.waitingForLoad ++;
			let gl = this;
			image.addEventListener("load", function(){
				callback(gl.prepare_texture(image));
				
				gl.waitingForLoad --;
			}, false);
			
			image.src = name;
		},
	
		is_ready: function(){
			return this.waitingForLoad == 0;
		},

		draw_to_texture: function(fbo, texture, depthTexture, width, height, draw){
			this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, fbo);
			this.gl.framebufferTexture2D(this.gl.FRAMEBUFFER, this.gl.COLOR_ATTACHMENT0, this.gl.TEXTURE_2D, texture, 0);

			this.gl.framebufferRenderbuffer(this.gl.FRAMEBUFFER, this.gl.DEPTH_ATTACHMENT, this.gl.RENDERBUFFER, depthTexture);

			this.gl.viewport(0, 0, width, height);
			this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

			draw();

			// RGBA 4バイト (UNSIGNED_BYTE) * 幅 * 高さ の配列を作成
			const pixels = new Float32Array(width * height * 4);

			this.gl.readPixels(
				0, 0,
				width,
				height,
				this.gl.RGBA,
				this.gl.FLOAT, //this.gl.UNSIGNED_BYTE, // 8ビット整数として読み出し（標準的な画像形式向け）
				pixels
			);

			// FBOのバインドを解除し、キャンバス描画に戻す
			this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);

			this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);

			// 一時的な2Dキャンバスを作成
			const tempCanvas = document.createElement('canvas');
			tempCanvas.width = width;
			tempCanvas.height = height;
			const ctx = tempCanvas.getContext('2d');

			// Uint8ArrayのピクセルデータをImageDataオブジェクトに変換
			const imageData = ctx.createImageData(width, height);

			for(let i = 0; i < pixels.length; i ++){
				imageData.data[i] = Math.max(0, Math.min(255, Math.round(5 * pixels[i])));
			}

			// ImageDataを2Dキャンバスに描画
			ctx.putImageData(imageData, 0, 0);

			// Data URLを取得
			const dataURL = tempCanvas.toDataURL('image/png'); // 'image/jpeg'なども可能

			// (imgElementをDOMに追加/置き換える)
			return dataURL;
		}

	}
	function on_shader_load_error(message){
		LIB.debug_output("Shader load error: " + message)
	}
	function shader_incliude_filter(text){
		let array = LIB.split3(text, /^#include\s+<([^>]+)>/gm);
		if(array){
			return array;
		}else{
			return null;
		}
	}
})();

