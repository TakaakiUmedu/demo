(function(){
	if(self.LIB == undefined){
		LIB = new Object;
	}

	function Vector2(x, y){
		this.x = x;
		this.y = y;
	};
	
	Vector2.prototype = {
		add : function(v){
			return new Vector2(this.x + v.x, this.y + v.y);
		},
		
		sub: function(v){
			return new Vector2(this.x - v.x, this.y - v.y);
		},
		
		div: function(val){
			return new Vector2(this.x / val, this.y / val);
		},
		
		mul: function(val){
			return new Vector2(this.x * val, this.y * val);
		},
		
		cp: function(v){
			return this.x * v.y - v.x * this.y;
		},
		
		dp: function(v){
			return this.x * v.x + this.y * v.y;
		},
		
		len2: function(){
			return this.x * this.x + this.y * this.y;
		},
		
		len: function(v){
			return Math.sqrt(this.len2());
		},
		
		rot90: function(){
			return new Vector2(this.y, -this.x);
		},
	};
	
	function Vector3(x, y, z){
		this.x = x;
		this.y = y;
		this.z = z;
	};
	
	Vector3.prototype = {
		add : function(v){
			return new Vector3(this.x + v.x, this.y + v.y, this.z + v.z);
		},
		
		sub: function(v){
			return new Vector3(this.x - v.x, this.y - v.y, this.z - v.z);
		},
		minus: function(){
			return new Vector3(-this.x, -this.y, -this.z);
		},
		
		div: function(val){
			return new Vector3(this.x / val, this.y / val, this.z / val);
		},
		
		mul: function(val){
			return new Vector3(this.x * val, this.y * val, this.z * val);
		},
		
		cp: function(v){
			return new Vector3(this.y * v.z - this.z * v.y, this.z * v.x - this.x * v.z, this.x * v.y - this.y * v.x);
		},
		
		dp: function(v){
			return this.x * v.x + this.y * v.y + this.z * v.z;
		},
		
		len2: function(){
			return this.dp(this);
		},
		
		len: function(){
			return Math.sqrt(this.len2());
		},
		
		n: function(){
			var l2 = this.len2();
			if(l2 > 0){
				var l = Math.sqrt(l2);
				return new Vector3(this.x / l, this.y / l, this.z / l);
			}else{
				return new Vector3(1, 0, 0);
			}
		},
		
		rot_x: function(r){
			return new Vector3(this.x, this.y * Math.cos(r) + this.z * Math.sin(r), -this.y * Math.sin(r) + this.z * Math.cos(r));
		},

		rot_y: function(r){
			return new Vector3(this.x * Math.cos(r) + this.z * Math.sin(r), this.y, -this.x * Math.sin(r) + this.z * Math.cos(r));
		},

		rot_z: function(r){
			return new Vector3(this.x * Math.cos(r) + this.y * Math.sin(r), -this.x * Math.sin(r) + this.y * Math.cos(r), this.z);
		},
		
		vec2: function(){
			return new Vector2(this.x, this.y);
		},
		to_a: function(){
			return [this.x, this.y ,this.z];
		}
	};

	function Color(r, g, b, a){
		this.r = r;
		this.g = g;
		this.b = b;
		this.a = a;
	}
	Color.prototype = {
		add: function(c){
			return new Color(this.r + c.r, this.g + c.g, this.b + c.b, this.a + c.a);
		},
		div: function(v){
			return new Color(this.r / v, this.g / v, this.b / v, this.a / v);
		}
	}
	
	function MatrixStack(){
		this.clear();
	}
	
	function Quartanion(w, x, y, z){
		this.w = w;
		this.x = x;
		this.y = y;
		this.z = z;
	}
	
	Quartanion.prototype = {
		to_matrix: function(){
			var m = Matrix4.new_identity();
			var qw = this.w, qx = this.x, qy = this.y, qz = this.z;
			var x2 = 2.0 * qx * qx, y2 = 2.0 * qy * qy, z2 = 2.0 * qz * qz;
			var xy = 2.0 * qx * qy, yz = 2.0 * qy * qz, zx = 2.0 * qz * qx;
			var wx = 2.0 * qw * qx, wy = 2.0 * qw * qy, wz = 2.0 * qw * qz;
			
			m.raw[ 0] = 1.0 - y2 - z2;
			m.raw[ 4] = xy - wz;
			m.raw[ 8] = zx + wy;
			m.raw[12] = 0.0;
		
			m.raw[ 1] = xy + wz;
			m.raw[ 5] = 1.0 - z2 - x2;
			m.raw[ 9] = yz - wx;
			m.raw[13] = 0.0;
		
			m.raw[ 2] = zx - wy;
			m.raw[ 6] = yz + wx;
			m.raw[10] = 1.0 - x2 - y2;
			m.raw[14] = 0.0;
		
			m.raw[ 3] = 0.0;
			m.raw[ 7] = 0.0;
			m.raw[11] = 0.0;
			m.raw[15] = 1.0;
			return m;
		},
		leap_with: function(q, t){
			var len1 = Math.sqrt( this.w * this.w + this.x * this.x + this.y * this.y + this.z * this.z );
			var len2 = Math.sqrt( q.w * q.w + q.x * q.x + q.y * q.y + q.z * q.z );
			if ( len1 == 0.0 || len2 == 0.0 ){
				return this;
			}
			var cos_val = (this.w * q.w + this.x * q.x + this.y * q.y + this.z * q.z) / (len1 * len2);
			if(cos_val < -1.0){
				cos_val = -1.0;
			}else if(cos_val > 1.0){
				cos_val = 1.0;
			}
			var w = Math.acos( cos_val );

			var sin_w = Math.sin( w );
			var sin_t_w = Math.sin( t * w );
			var sin_inv_t_w = Math.sin( (1.0 - t) * w );
			if(sin_w == 0.0){
				return new Quartanion(1, 0, 0, 0);
			}
			var mult_q1 = sin_inv_t_w / sin_w;
			var mult_q2 = sin_t_w / sin_w;
			
			return new Quartanion(
				mult_q1 * this.w + mult_q2 * q.w,
				mult_q1 * this.x + mult_q2 * q.x,
				mult_q1 * this.y + mult_q2 * q.y,
				mult_q1 * this.z + mult_q2 * q.z
			);
		},
		normalize : function(){
			var len = Math.sqrt(this.w * this.w + this.x * this.x + this.y * this.y + this.z * this.z);
			if(len > 0.0){
				return new Quartanion(this.w / len, this.x / len, this.y / len, this.z / len);
			}else{
				return this;
			}
		},
		inv: function(){
			return new Quartanion(this.w, -this.x, -this.y, -this.z);
		},
		multiply: function(q){
			return new Quartanion(
				this.w * q.w - this.x * q.x - this.y * q.y - this.z * q.z,
				this.w * q.x + this.x * q.w + this.y * q.z - this.z * q.y,
				this.w * q.y - this.x * q.z + this.y * q.w + this.z * q.x,
				this.w * q.z + this.x * q.y - this.y * q.x + this.z * q.w
			);
		},
		scale: function(r){
			const l = Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
			if(Math.abs(l) < 0.001){
				return this;
			}
			const t = Math.atan2(l, this.w) * r;
			const s = Math.sin(t / 2);
			const c = Math.sin(t / 2);
			return new Quartanion(c, this.x / l * s, this.y / l * s, this.z / l * s);
		}
	}
	Quartanion.new_identity = function(){
		return new Quartanion(1.0, 0.0, 0.0, 0.0);
	};
	Quartanion.new_rotate = function(t, v){
		var hrad = 0.5 * t;
		var s = Math.sin(hrad);
		return new Quartanion(Math.cos(hrad), s * v.x, s * v.y, s * v.z);
	};
	
	var RawMatrix4 = {
		new: function(){
			return new Float32Array(16);
		},
		multiply: function(dst, m1, m2){
			var m1_00 = m1[ 0], m1_01 = m1[ 1], m1_02 = m1[ 2], m1_03 = m1[ 3], m1_04 = m1[ 4], m1_05 = m1[ 5], m1_06 = m1[ 6], m1_07 = m1[ 7], m1_08 = m1[ 8], m1_09 = m1[ 9], m1_10 = m1[10], m1_11 = m1[11], m1_12 = m1[12], m1_13 = m1[13], m1_14 = m1[14], m1_15 = m1[15];
			var m2_00 = m2[ 0], m2_01 = m2[ 1], m2_02 = m2[ 2], m2_03 = m2[ 3], m2_04 = m2[ 4], m2_05 = m2[ 5], m2_06 = m2[ 6], m2_07 = m2[ 7], m2_08 = m2[ 8], m2_09 = m2[ 9], m2_10 = m2[10], m2_11 = m2[11], m2_12 = m2[12], m2_13 = m2[13], m2_14 = m2[14], m2_15 = m2[15];
			dst[ 0] = m1_00 * m2_00 + m1_01 * m2_04 + m1_02 * m2_08 + m1_03 * m2_12;
			dst[ 1] = m1_00 * m2_01 + m1_01 * m2_05 + m1_02 * m2_09 + m1_03 * m2_13;
			dst[ 2] = m1_00 * m2_02 + m1_01 * m2_06 + m1_02 * m2_10 + m1_03 * m2_14;
			dst[ 3] = m1_00 * m2_03 + m1_01 * m2_07 + m1_02 * m2_11 + m1_03 * m2_15;
			dst[ 4] = m1_04 * m2_00 + m1_05 * m2_04 + m1_06 * m2_08 + m1_07 * m2_12;
			dst[ 5] = m1_04 * m2_01 + m1_05 * m2_05 + m1_06 * m2_09 + m1_07 * m2_13;
			dst[ 6] = m1_04 * m2_02 + m1_05 * m2_06 + m1_06 * m2_10 + m1_07 * m2_14;
			dst[ 7] = m1_04 * m2_03 + m1_05 * m2_07 + m1_06 * m2_11 + m1_07 * m2_15;
			dst[ 8] = m1_08 * m2_00 + m1_09 * m2_04 + m1_10 * m2_08 + m1_11 * m2_12;
			dst[ 9] = m1_08 * m2_01 + m1_09 * m2_05 + m1_10 * m2_09 + m1_11 * m2_13;
			dst[10] = m1_08 * m2_02 + m1_09 * m2_06 + m1_10 * m2_10 + m1_11 * m2_14;
			dst[11] = m1_08 * m2_03 + m1_09 * m2_07 + m1_10 * m2_11 + m1_11 * m2_15;
			dst[12] = m1_12 * m2_00 + m1_13 * m2_04 + m1_14 * m2_08 + m1_15 * m2_12;
			dst[13] = m1_12 * m2_01 + m1_13 * m2_05 + m1_14 * m2_09 + m1_15 * m2_13;
			dst[14] = m1_12 * m2_02 + m1_13 * m2_06 + m1_14 * m2_10 + m1_15 * m2_14;
			dst[15] = m1_12 * m2_03 + m1_13 * m2_07 + m1_14 * m2_11 + m1_15 * m2_15;
			return dst;
		},
		multiply_v: function(m, v){
			return new Vector3(
				m[ 0] * v.x + m[ 4] * v.y + m[ 8] * v.z + m[12],
				m[ 1] * v.x + m[ 5] * v.y + m[ 9] * v.z + m[13],
				m[ 2] * v.x + m[ 6] * v.y + m[10] * v.z + m[14]
			);
		},
		multiply_v4: function(m, v){
			const w = m[ 3] * v.x + m[ 7] * v.y + m[11] * v.z + m[15];
			return new Vector3(
				(m[ 0] * v.x + m[ 4] * v.y + m[ 8] * v.z + m[12]) / w,
				(m[ 1] * v.x + m[ 5] * v.y + m[ 9] * v.z + m[13]) / w,
				(m[ 2] * v.x + m[ 6] * v.y + m[10] * v.z + m[14]) / w
			);
		},
		add: function(dst, m1, m2){
			for(var i = 0; i < 16; i ++){
				dst[i] = m1[i] + m2[i];
			}
			return dst;
		},
		sub: function(dst, m1, m2){
			for(var i = 0; i < 16; i ++){
				dst[i] = m1[i] - m2[i];
			}
			return dst;
		},
		new_identity: function(){
			var m =  RawMatrix4.new();
			m[0] = 1.0;
			m[5] = 1.0;
			m[10] = 1.0;
			m[15] = 1.0;
			return m;
		},
		identity: function(m){
			m[ 0] = 1.0;
			m[ 1] = 0.0;
			m[ 2] = 0.0;
			m[ 3] = 0.0;
			m[ 4] = 0.0;
			m[ 5] = 1.0;
			m[ 6] = 0.0;
			m[ 7] = 0.0;
			m[ 8] = 0.0;
			m[ 9] = 0.0;
			m[10] = 1.0;
			m[11] = 0.0;
			m[12] = 0.0;
			m[13] = 0.0;
			m[14] = 0.0;
			m[15] = 1.0;
			return m;
		},
		new_rotate_x: function(t){
			var m =  RawMatrix4.new();
			var s = Math.sin(t), c = Math.cos(t);
			m[0] = 1;
			m[5] = c;
			m[9] = -s;
			m[6] = s;
			m[10] = c;
			m[15] = 1;
			return m;
		},
		new_rotate_y: function(t){
			var m =  RawMatrix4.new();
			var s = Math.sin(t), c = Math.cos(t);
			m[0] = c;
			m[8] = s;
			m[5] = 1;
			m[2] = -s;
			m[10] = c;
			m[15] = 1;
			return m;
		},
		new_rotate_z: function(t){
			var m =  RawMatrix4.new();
			var s = Math.sin(t), c = Math.cos(t);
			m[0] = c;
			m[4] = -s;
			m[1] = s;
			m[5] = c;
			m[10] = 1;
			m[15] = 1;
			return m;
		},
		new_scale: function(sx, sy, sz){
			var m =  RawMatrix4.new();
			m[0] = sx;
			m[5] = sy;
			m[10] = sz;
			m[15] = 1;
			return m;
		},
		copy: function(dst, src){
			for(var i = 0; i < 16; i ++){
				dst[i] = src[i];
			}
			return dst;
		},
		new_translate: function(mx, my, mz){
			var m =  RawMatrix4.new_identity();
			m[12] = mx;
			m[13] = my;
			m[14] = mz;
			return m;
		},
		new_perspective: function(fovy, aspect, near, far){
			var m = RawMatrix4.new();
			var t = near * Math.tan(fovy * Math.PI / 360);
			var r = t * aspect;
			var a = r * 2, b = t * 2, c = far - near;
			m[0] = near * 2 / a;
			m[5] = near * 2 / b;
			m[10] = -(far + near) / c;
			m[11] = -1;
			m[14] = -(far * near * 2) / c;
			return m;
		},
		new_view: function(eye, center, up){
			var eyeX    = eye[0],    eyeY    = eye[1],    eyeZ    = eye[2],
				upX     = up[0],     upY     = up[1],     upZ     = up[2],
				centerX = center[0], centerY = center[1], centerZ = center[2];
			if(eyeX == centerX && eyeY == centerY && eyeZ == centerZ){return RawMatrix4.new_identity();}
			var m = RawMatrix4.new();
			var x0, x1, x2, y0, y1, y2, z0, z1, z2, l;
			z0 = eyeX - center[0]; z1 = eyeY - center[1]; z2 = eyeZ - center[2];
			l = 1 / Math.sqrt(z0 * z0 + z1 * z1 + z2 * z2);
			z0 *= l; z1 *= l; z2 *= l;
			x0 = upY * z2 - upZ * z1;
			x1 = upZ * z0 - upX * z2;
			x2 = upX * z1 - upY * z0;
			l = Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2);
			if(!l){
				x0 = 0; x1 = 0; x2 = 0;
			} else {
				l = 1 / l;
				x0 *= l; x1 *= l; x2 *= l;
			}
			y0 = z1 * x2 - z2 * x1; y1 = z2 * x0 - z0 * x2; y2 = z0 * x1 - z1 * x0;
			l = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2);
			if(!l){
				y0 = 0; y1 = 0; y2 = 0;
			} else {
				l = 1 / l;
				y0 *= l; y1 *= l; y2 *= l;
			}
			m[0] = x0; m[1] = y0; m[2]  = z0; m[3]  = 0;
			m[4] = x1; m[5] = y1; m[6]  = z1; m[7]  = 0;
			m[8] = x2; m[9] = y2; m[10] = z2; m[11] = 0;
			m[12] = -(x0 * eyeX + x1 * eyeY + x2 * eyeZ);
			m[13] = -(y0 * eyeX + y1 * eyeY + y2 * eyeZ);
			m[14] = -(z0 * eyeX + z1 * eyeY + z2 * eyeZ);
			m[15] = 1;
			return m;
		},
		to_quartanion: function(m){
			function SIGN(x) {
				return (x >= 0.0) ? +1.0 : -1.0;
			}
			var A = 1;
			var B = 4;
			
			var w = ( m[0 * A + 0 * B] + m[1 * A + 1 * B] + m[2 * A + 2 * B] + 1.0) / 4.0;
			var x = ( m[0 * A + 0 * B] - m[1 * A + 1 * B] - m[2 * A + 2 * B] + 1.0) / 4.0;
			var y = (-m[0 * A + 0 * B] + m[1 * A + 1 * B] - m[2 * A + 2 * B] + 1.0) / 4.0;
			var z = (-m[0 * A + 0 * B] - m[1 * A + 1 * B] + m[2 * A + 2 * B] + 1.0) / 4.0;
			if(w < 0.0) w = 0.0;
			if(x < 0.0) x = 0.0;
			if(y < 0.0) y = 0.0;
			if(z < 0.0) z = 0.0;
			w = Math.sqrt(w);
			x = Math.sqrt(x);
			y = Math.sqrt(y);
			z = Math.sqrt(z);
			if(w >= x && w >= y && w >= z) {
				w *= +1.0;
				x *= SIGN(m[2 * A + 1 * B] - m[1 * A + 2 * B]);
				y *= SIGN(m[0 * A + 2 * B] - m[2 * A + 0 * B]);
				z *= SIGN(m[1 * A + 0 * B] - m[0 * A + 1 * B]);
			} else if(x >= w && x >= y && x >= z) {
				w *= SIGN(m[2 * A + 1 * B] - m[1 * A + 2 * B]);
				x *= +1.0;
				y *= SIGN(m[1 * A + 0 * B] + m[0 * A + 1 * B]);
				z *= SIGN(m[0 * A + 2 * B] + m[2 * A + 0 * B]);
			} else if(y >= w && y >= x && y >= z) {
				w *= SIGN(m[0 * A + 2 * B] - m[2 * A + 0 * B]);
				x *= SIGN(m[1 * A + 0 * B] + m[0 * A + 1 * B]);
				y *= +1.0;
				z *= SIGN(m[2 * A + 1 * B] + m[1 * A + 2 * B]);
			} else if(z >= w && z >= x && z >= y) {
				w *= SIGN(m[1 * A + 0 * B] - m[0 * A + 1 * B]);
				x *= SIGN(m[2 * A + 0 * B] + m[0 * A + 2 * B]);
				y *= SIGN(m[2 * A + 1 * B] + m[1 * A + 2 * B]);
				z *= +1.0;
			} else {
				LIB.debug_output("coding error\n");
			}
			return new Quartanion(w, x, y, z).normalize();
		},
		
	};
	
	function Matrix4(m){
		if(m == undefined){
			this.raw = RawMatrix4.new();
		}else{
			if(m.length == undefined){
				hoge = true;
			}
			this.raw = m;
		}
	}
	
	Matrix4.prototype = {
		clone: function(dst){
			var dst = new Matrix4();
			RawMatrix4.copy(dst.raw, this.raw);
			return dst;
		},
		multiply_v: function(v){
			return RawMatrix4.multiply_v(this.raw, v);
		},
		multiply_to : function(dst){
			RawMatrix4.multiply(dst.raw, dst.raw, this.raw)
			return dst;
		},
		multiply_by : function(m){
			RawMatrix4.multiply(this.raw, this.raw, m.raw)
			return this;
		},
		multiply: function(m){
			var dst = new Matrix4();
			RawMatrix4.multiply(dst.raw, this.raw, m.raw)
			return dst;
		},
		add: function(m){
			var dst = new Matrix4new();
			return RawMatrix4.add(dst.raw, this.raw, m.raw);
		},
		sub: function(m){
			var dst = new Matrix4();
			return RawMatrix4.sub(dst.raw, this.raw, m.raw);
		},
		to_quartanion: function(){
			return RawMatrix4.to_quartanion(this.raw);
		},
	};
	
	Matrix4.new_identity = function(){
		return new Matrix4(RawMatrix4.new_identity());
	}
	Matrix4.new_rotate = function(t, v){
		return Quartanion.new_rotate(t, v).to_matrix();
	}
	Matrix4.new_rotate_x = function(t){
		return new Matrix4(RawMatrix4.new_rotate_x(t));
	}
	Matrix4.new_rotate_y = function(t, v){
		return new Matrix4(RawMatrix4.new_rotate_y(t));
	}
	Matrix4.new_rotate_z = function(t, v){
		return new Matrix4(RawMatrix4.new_rotate_z(t));
	}
	Matrix4.new_view = function(eye, center, up){
		return new Matrix4(RawMatrix4.new_view(eye, center, up));
	}
	Matrix4.new_perspective = function(fovy, aspect, near, far){
		return new Matrix4(RawMatrix4.new_perspective(fovy, aspect, near, far));
	}
	Matrix4.new_translate = function(x, y, z){
		return new Matrix4(RawMatrix4.new_translate(x, y, z));
	}
	Matrix4.new_scale = function(sx, sy, sz){
		return new Matrix4(RawMatrix4.new_scale(sx, sy, sz));
	}
	Matrix4.multiply = function(dst, m1, m2){
		RawMatrix4.multiply(dst.raw, m1.raw, m2.raw);
		return dst;
	}

	MatrixStack.prototype = {
		clear: function(){
			this.matrix = [];
			this.top_index = 0;
			this.identity();
		},
		identity: function(){
			if(this.top_index < this.matrix.length){
				RawMatrix4.identity(this.matrix[this.top_index].raw);
			}else{
				this.matrix[this.top_index] = Matrix4.new_identity();
			}
		},
		top: function(){
			return this.matrix[this.top_index];
		},
		push: function(){
			var t = this.top();
			return m = this.matrix[++ this.top_index] = t.clone();
		},
		pop: function(){
			if(this.top_index <= 0){
				LIB.debug_outpu("Error: popping empty matrix stack");
				return;
			}
			this.top_index --;
		},
		push_and_mul: function(m){
			var t = this.top();
			return this.matrix[++ this.top_index] = m.multiply(t);
		},
		multiply: function(m){
			var t = this.top();
			RawMatrix4.multiply(t.raw, m.raw, t.raw);
		},
		rotate: function(t, v){
			this.multiply(Matrix4.new_rotation(t, v));
		},
		rotate_xyz: function(tx, ty, tz){
			this.rotate_x(tx);
			this.rotate_y(ty);
			this.rotate_z(tz);
		},
		rotate_x: function(t){
			this.multiply(Matrix4.new_rotate_x(t));
		},
		rotate_y: function(t){
			this.multiply(Matrix4.new_rotate_y(t));
		},
		rotate_z: function(t){
			this.multiply(Matrix4.new_rotate_z(t));
		},
		scale_xyz: function(sx, sy, sz){
			this.multiply(Matrix4.new_scale(sx, sy, sz));
		},
		scale: function(s){
			this.scale_xyz(s, s, s);
		},
		translate: function(mx, my, mz){
			this.multiply(Matrix4.new_translate(mx, my, mz));
		},
	};
	
	LIB.Vector2 = Vector2;
	LIB.Vector3 = Vector3;
	LIB.Color = Color;
	LIB.MatrixStack = MatrixStack;
	LIB.Matrix4 = Matrix4;
	LIB.Quartanion = Quartanion;
	LIB.RawMatrix4 = RawMatrix4;
	
})();
