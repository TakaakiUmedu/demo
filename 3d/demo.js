(function(){
    const Demo = {};
    self.Demo = Demo;
    Demo.rot_quartanion = LIB.Quartanion.new_identity();

	let Dragging = false;
	function mouse_move(event){
		if(Dragging){
			let vx = Dragging.x - event.clientX;
			let vy = Dragging.y - event.clientY;
			if(vx || vy){
				let v = new LIB.Vector3(vx, -vy, 0);
				let axis = v.rot_z(90).n();
				Demo.rot_quartanion = LIB.Quartanion.new_rotate(Math.PI * v.len() / 300, axis).multiply(Demo.rot_quartanion).normalize();
			}
			Dragging.x = event.clientX;
			Dragging.y = event.clientY;
		}
		event.preventDefault();
	}
	function mouse_out(event){
		mouse_up(event);
		event.preventDefault();
	}
	function mouse_up(event){
		Dragging = null;
		event.preventDefault();
	}
	function mouse_down(event){
		Dragging = {x: event.clientX, y: event.clientY};
		event.preventDefault();
	}

   	function add_slider_values(){
		const inputs = document.getElementsByTagName("input");
		for(const input of inputs){
			if(input.type === "range"){
				const span = document.createElement("span");
				const text = document.createTextNode(input.value);
				span.appendChild(text);
				span.style.display = "inline-block";
				span.style.textAlign = "right";
				span.style.width = "" + (Math.max(input.min.length, input.max.length) * 0.7) + "rem";
				input.parentElement.insertBefore(span, input);
				input.addEventListener("input", ()=>{
					text.nodeValue = input.value;
				});
			}
		}
	}
    Demo.load_textures = function(filenames, callback){
        const textures = [];
        function load(){
            if(textures.length < filenames.length){
                GL.load_texture(filenames[textures.length], function(texture){
                    textures.push(texture);
                    load();
                });
            }else{
                callback(textures);
            }
        }
        load();
    };

	function make_random_rotation(){
		rot_axis = new LIB.Vector3(Math.random(), Math.random(), Math.random()).n();
		rot_speed = Math.PI / 3000 * (1.0 + (Math.random() - 0.5));
	}

	let rot_axis;
	let rot_speed;
	let rot_quartanion_randam = make_random_rotation();
	let count = 0;
	let light_count = 1000;

	Demo.prev_time = new Date();
	Demo.count = 0;
	Demo.lapse = 0;
	Demo.light = new LIB.Vector3(1.0, 0.0, 0.0);
	
	function update(){
		let time = new Date();
		Demo.lapse = time - Demo.prev_time
		Demo.count += Demo.lapse;
		count += Demo.lapse;
		Demo.prev_time = time;
		const r = 10;
		const t = Math.PI * 2 * (light_count / 5000);
		Demo.light = new LIB.Vector3(Math.sin(t) * r, -20, -r + Math.cos(t) * r).n().to_a();

		if(checkboxMoving.checked){
			Demo.rot_quartanion = Demo.rot_quartanion.multiply(LIB.Quartanion.new_rotate(rot_speed * Demo.lapse, rot_axis));
		}

		if(checkboxLightMoving.checked){
			light_count += Demo.lapse;
		}

		if(count > 2000){
			rot_quartanion_randam = make_random_rotation();
			count -= 2000;
		}
		if(GL.is_ready()){
			GL.gl.clear(GL.gl.COLOR_BUFFER_BIT | GL.gl.DEPTH_BUFFER_BIT);

			const stackCount = GL.ms.top_index;
			draw();
			if(GL.ms.top_index != stackCount){
				throw "matrixスタックが異常です";
			}
			
			GL.flush();
		}
		setTimeout(update, 33);
	}
	let GL;
	let draw;
	let checkboxMoving;
	let checkboxLightMoving;
    Demo.initialize = function(_draw){
		draw = _draw;
		add_slider_values();

		checkboxMoving = document.getElementById("moving");
		if(checkboxMoving === null){
			checkboxMoving = {checking: false};
		}
		checkboxLightMoving = document.getElementById("light_moving");
		if(checkboxLightMoving === null){
			checkboxLightMoving = {checking: false};
		}

		
		document.getElementById("canvas").addEventListener("mousedown", mouse_down);
		document.getElementById("canvas").addEventListener("mouseup", mouse_up);
		document.getElementById("canvas").addEventListener("mousemove", mouse_move);
		document.getElementById("canvas").addEventListener("mouseout", mouse_out);

		document.getElementById("canvas").addEventListener("touchstart", mouse_down);
		document.getElementById("canvas").addEventListener("touchend", mouse_up);
		document.getElementById("canvas").addEventListener("touchmove", mouse_move);
		document.getElementById("canvas").addEventListener("touchend", mouse_out);

		Demo.GL = GL = new LIB.GL("canvas");

		const div = document.createElement("div");
		div.innerHTML = "<p>画像中を左クリックしてドラッグで回転。</p><p><a href='menu.html'>メニューに戻る</a></p>"
		document.getElementById("main").firstElementChild.appendChild(div);
		setTimeout(update, 33);
    };

	Demo.hsv2rgb = function(h, s, v){
		h *= 255;
		s *= 255;
		v *= 255;
		let r, g, b;
		r = g = b = v;
		if (s > 0) {
			h = h * 6 / 256;
			let i = Math.floor(h);
			let f = h - i;
			switch (i) {
				default:
				case 0:
					g *= (1 - s * (1 - f) / 255);
					b *= (1 - s / 255);
					break;
				case 1:
					r *= (1 - s * f / 255);
					b *= (1 - s / 255);
					break;
				case 2:
					r *= (1 - s / 255);
					b *= (1 - s * (1 - f) / 255);
					break;
				case 3:
					r *= (1 - s / 255);
					g *= (1 - s * f / 255);
					break;
				case 4:
					r *= (1 - s * (1 - f) / 255);
					g *= (1 - s / 255);
					break;
				case 5:
					g *= (1 - s / 255);
					b *= (1 - s * f / 255);
					break;
			}
		}
		r /= 255;
		g /= 255;
		b /= 255;
		r = Math.max(0.0, Math.min(1.0, r));
		g = Math.max(0.0, Math.min(1.0, g));
		b = Math.max(0.0, Math.min(1.0, b));
		return new LIB.Color(r, g, b, 1.0);
	};



})();