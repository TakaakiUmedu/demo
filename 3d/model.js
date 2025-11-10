(function(){
	const Vector2 = LIB.Vector2;
	const Vector3 = LIB.Vector3;
	const Color = LIB.Color;


    function Model(v_attr_list){
        if(v_attr_list === undefined){
            throw "アトリビュート情報がありません";
        }
        this.v_attr_list = new Map(v_attr_list);
		this.v_list = [];
		this.p_list = [];
	}
    Model.entries = function(type){
        switch(type){
            case Vector2: return ["x", "y"];
            case Vector3: return ["x", "y", "z"];
            case Color: return ["r", "g", "b", "a"];
        }
        throw `“${type}”は頂点データとして未対応の型です`;
    };
	
    const DEBUG = true;

	Model.prototype = {
		new_vertex: function(v){
            if(DEBUG){
                if(v === undefined){
                    throw "error";
                }
            }
            const new_v = {};
            for(const name in v){
                new_v[name] = v[name];
            }
			const index = this.v_list.length;
			this.v_list.push(new_v);
			return index;
		},
		new_polygon: function(v1, v2, v3){
			this.p_list.push([v1, v2, v3]);
		},	

        convert_data_to_array: function(entry){
            const [name, type] = entry;
            const data = [];
            const entries = Model.entries(type);
            for(const v of this.v_list){
                const t = v[name];
                for(const entry of entries){
                    const x = t !== undefined ? t[entry] : undefined;
                    if(isNaN(x) || typeof(x) !== "number"){
                        throw `“${x}”は数値ではありません`;
                    }
                    data.push(x);
                }
            }
            return{
                name: name,
                stride: entries.length,
                data: data,
            };
        },
		convert_to_index_array: function(){
            let index_list = [];
            for(const p of this.p_list){
                for(let i = 0; i < 3; i ++){
                    const x = p[i];
                    if(isNaN(x) || typeof(x) !== "number"){
                        throw `“${x}”は数値ではありません`;
                    }
                    index_list.push(x);
                }
            }
            return index_list;
	    },
        create_vertex_data: function(){
            const vertex_data = [];
            for(const entry of this.v_attr_list){
                vertex_data.push(this.convert_data_to_array(entry));
            }
            return vertex_data;
        },
        create_gl_model: function(GL){
            return GL.create_model(this.create_vertex_data(), this.convert_to_index_array(), GL.gl.TRIANGLES, this.textures);
		},
		
		create_gl_wireframe_model: function(GL){
            const vertex_data = [];
            for(const entry of [["aPosition", Vector3], ["aNormal", Vector3], ["aColor", Color]]){
                vertex_data.push(this.convert_data_to_array(entry));
            }
	
			let index_list = [];
			for(let i = 0; i < this.p_list.length; i ++){
				index_list.push(this.p_list[i][0]);
				index_list.push(this.p_list[i][1]);
				index_list.push(this.p_list[i][1]);
				index_list.push(this.p_list[i][2]);
				index_list.push(this.p_list[i][2]);
				index_list.push(this.p_list[i][0]);
			}
			return GL.create_model(vertex_data, index_list, GL.gl.LINES);
		},

        calculate_normals: function(){
            for(const v of this.v_list){
                v.aNormal = new Vector3(0.0, 0.0, 0.0);
            }
            for(const [i1, i2, i3] of this.p_list){
                const p1 = this.v_list[i1].aPosition;
                const p2 = this.v_list[i2].aPosition;
                const p3 = this.v_list[i3].aPosition;
                const n = p2.sub(p1).cp(p3.sub(p1)).n();
                const v1 = this.v_list[i1];
                const v2 = this.v_list[i2];
                const v3 = this.v_list[i3];
                v1.aNormal = v1.aNormal.add(n);
                v2.aNormal = v2.aNormal.add(n);
                v3.aNormal = v3.aNormal.add(n);
            }
            for(const v of this.v_list){
                v.aNormal = v.aNormal.n();
            }

        },

        fit_to_globe: function(r){
            for(const v of this.v_list){
                const p = v.aPosition;
                const l = p.len();
                if(Math.abs(l) > 0.0001){
                    const ratio = r / l;
                    p.x *= ratio;
                    p.y *= ratio;
                    p.z *= ratio;
                }else{
                    throw "原点に頂点があります";
                }
                v.aNormal = p.n();
            }
            //this.calculate_normals();
        },
	
        make_flat_object: function(){
            let new_obj = new Model(this.v_attr_list);
            new_obj.textures = this.textures;
            
            for(const [i1, i2, i3] of this.p_list){
                const v1 = this.v_list[i1];
                const v2 = this.v_list[i2];
                const v3 = this.v_list[i3];
                const nv1 = new_obj.new_vertex(v1);
                const nv2 = new_obj.new_vertex(v2);
                const nv3 = new_obj.new_vertex(v3);

                if(v1.aTangent !== undefined && v1.aTangent !== undefined && v1.aTangent !== undefined){
                    const t = v1.aTangent.add(v2.aTangent).add(v3.aTangent).n();
                    new_obj.v_list[nv1].aTangent = t;
                    new_obj.v_list[nv2].aTangent = t;
                    new_obj.v_list[nv3].aTangent = t;
                }
                
                new_obj.new_polygon(nv1, nv2, nv3);
            }
            
            new_obj.calculate_normals();
            return new_obj;
        },
        make_textured_object: function(textures){
            if(textures === undefined){
                textures = [];
            }
            const new_obj = new Model(this.v_attr_list);
            new_obj.textures = textures;
            new_obj.v_attr_list.set("aTextureCoordinate", Vector2);
            new_obj.v_attr_list.set("aTangent", Vector3);

            const table = new Map();		
            for(const v of this.v_list){
                const p = v.aPosition.n();
                let x = (-Math.atan2(p.x, p.z) + Math.PI) / (Math.PI * 2.0);
                let y = (p.y + 1.0) / 2.0;
                if(x < 0.01){
                    x = 0;
                }else if(x > 0.99){
                    x = 0;
                }
                let t = new LIB.Vector3(p.x, 0, -p.z).n();

                const new_v = {aPosition: p, aTextureCoordinate : new Vector2(x, y), aTangent: t, aNormal: v.aNormal, aColor: v.aColor};
                const i = new_obj.new_vertex(new_v);
                if(x < 0.02){
                    table.set(i, {v: new_v});
                }
            }
            for(const [i, p] of table){
               p.i = new_obj.new_vertex({ aPosition : p.v.aPosition, aTextureCoordinate: new Vector2(1.0, p.v.aTextureCoordinate.y), aTangent: p.v.aTangent, aNormal: p.v.aNormal, aColor: p.v.aColor});
            }
            
            for(const face of this.p_list){
                let [i1, i2, i3] = face;
                const p1 = table.get(i1);
                const p2 = table.get(i2);
                const p3 = table.get(i3);
                if(p1 !== undefined || p2 !== undefined || p3 !== undefined){
                    if(new_obj.v_list[i1].aTextureCoordinate.x > 0.5 || new_obj.v_list[i2].aTextureCoordinate.x > 0.5 || new_obj.v_list[i3].aTextureCoordinate.x > 0.5){
                        if(p1 !== undefined){
                            i1 = p1.i;
                        }
                        if(p2 !== undefined){
                            i2 = p2.i;
                        }
                        if(p3 !== undefined){
                            i3 = p3.i;
                        }
                    }
                }
                new_obj.new_polygon(i1, i2, i3);
            }

            //new_obj.calculate_normals();

            return new_obj;
        },
        fragment_object: function(){
            let new_obj = new Model(this.v_attr_list);
            new_obj.textures = this.textures;
            
            for(const v of this.v_list){
                new_obj.new_vertex(v);
            }
            
            let table = new Map();
            for(let i = 0; i < this.p_list.length; i ++){
                let face = this.p_list[i];
                let v1 = face[0];
                let v2 = face[1];
                let v3 = face[2];
                let c12 = calc_center_pos(new_obj, table, v1, v2);
                let c23 = calc_center_pos(new_obj, table, v2, v3);
                let c31 = calc_center_pos(new_obj, table, v3, v1);
                new_obj.new_polygon(v1, c12, c31);
                new_obj.new_polygon(v2, c23, c12);
                new_obj.new_polygon(v3, c31, c23);
                new_obj.new_polygon(c12, c23, c31);
            }
            return new_obj;
        },
        set_vertex_color: function(color){
            for(const v of this.v_list){
                v.aColor = color;
            }

        },
    };

    Model.create_octahedron_model = function(color){
		const obj = new Model([
            ["aPosition", Vector3],
            ["aNormal", Vector3],
            ["aColor", Color],
        ]);

		obj.new_vertex({aPosition: new Vector3( 0,  1,  0), aColor: color});
		obj.new_vertex({aPosition: new Vector3( 1,  0,  0), aColor: color});
		obj.new_vertex({aPosition: new Vector3( 0, -1,  0), aColor: color});
		obj.new_vertex({aPosition: new Vector3(-1,  0,  0), aColor: color});
		obj.new_vertex({aPosition: new Vector3( 0,  0, -1), aColor: color});
		obj.new_vertex({aPosition: new Vector3( 0,  0,  1), aColor: color});


		obj.new_polygon(0, 1, 4);
		obj.new_polygon(0, 4, 3);
		obj.new_polygon(0, 3, 5);
		obj.new_polygon(0, 5, 1);
		obj.new_polygon(2, 4, 1);
		obj.new_polygon(2, 3, 4);
		obj.new_polygon(2, 5, 3);
		obj.new_polygon(2, 1, 5);
		
		obj.fit_to_globe(1.0);
        return obj;
	}

    Model.create_cube_model = function(color, textures, dimensions){
        if(textures === undefined){
            textures = [];
        }
        if(dimensions === undefined){
            dimensions = [1, 1, 1];
        }
        const [dx, dy, dz] = dimensions;
		const obj = new Model([
            ["aPosition", Vector3],
            ["aNormal", Vector3],
            ["aColor", Color],
            ["aTangent", Vector3],
            ["aTextureCoordinate", Vector2],
        ]);
		obj.textures = textures;
		const points = [
			new Vector3( 0.5,  0.5,  0.5),
			new Vector3(-0.5,  0.5,  0.5),
			new Vector3(-0.5, -0.5,  0.5),
			new Vector3( 0.5, -0.5,  0.5),
			new Vector3( 0.5,  0.5, -0.5),
			new Vector3( 0.5, -0.5, -0.5),
			new Vector3(-0.5, -0.5, -0.5),
			new Vector3(-0.5,  0.5, -0.5),
		];
		const tex_coordinates = [
			new Vector2(1, 0),
			new Vector2(0, 0),
			new Vector2(0, 1),
			new Vector2(1, 1),
		];

        function add(indexes, d1, d2){
            let p = points[indexes[0]];
            let tc = tex_coordinates[0];
            const t = p.sub(points[indexes[1]]).n();
            const v1 = points[indexes[1]].sub(p).div(d1);
            const v2 = points[indexes[3]].sub(p).div(d2);
            const vtc1 = tex_coordinates[1].sub(tc).div(d1);
            const vtc2 = tex_coordinates[3].sub(tc).div(d2);
            const vs = [];
            for(let i = 0; i <= d1; i ++){
                const l = [];
                let p2 = p;
                let tc2 = tc;
                for(let j = 0; j <= d2; j ++){
                    l.push(obj.new_vertex({ aPosition: p2, aTextureCoordinate: tc2, aTangent: t, aColor: color}));
                    p2 = p2.add(v2);
                    tc2 = tc2.add(vtc2);
                }
                p = p.add(v1);
                tc = tc.add(vtc1);
                vs.push(l);
            }

            for(let i = 0; i < d1; i ++){
                for(let j = 0; j < d2; j ++){
                    obj.new_polygon(vs[i][j], vs[i + 1][j], vs[i + 1][j + 1]);
                    obj.new_polygon(vs[i][j], vs[i + 1][j + 1], vs[i][j + 1]);
                }
            }
        }
        add([0, 1, 2, 3], dx, dy);
        add([4, 0, 3, 5], dz, dy);
        add([7, 4, 5, 6], dx, dy);
        add([1, 7, 6, 2], dz, dy);
        add([0, 4, 7, 1], dz, dx);
        add([3, 2, 6, 5], dx, dz);
 
		obj.calculate_normals();
		
		
		return obj;
	};
    Model.create_pillar_model = function(color, textures, circle_count){
		const obj = new Model([
            ["aPosition", Vector3],
            ["aNormal", Vector3],
            ["aColor", Color],
            ["aTangent", Vector3],
            ["aTextureCoordinate", Vector2],
        ]);
		obj.textures = textures;

        const CIRCLE_COUNT = circle_count !== undefined ? circle_count : 30;
        const points = [];
        for(let j = 0; j < 2; j ++){
            const p = new Vector3(0.0, 0.0, j * 2.0 - 1.0);
            const n = new Vector3(0.0, 0.0, j * 2.0 - 1.0);
            const t = new Vector3(1.0, 0.0, 0.0);
            const tc = new Vector2(0.5, 0.5);
            const center = obj.new_vertex({
                aPosition: p,
                aColor: color, 
                aNormal: n,
                aTangent: t,
                aTextureCoordinate: tc,
            });
            const l1 = [];
            const l2 = [];
            for(let i = 0; i < CIRCLE_COUNT; i ++){
                const r = Math.PI * 2 * i / CIRCLE_COUNT;
                const s = Math.sin(r);
                const c = Math.cos(r);
                const p1 = p.add(new Vector3(c, s, 0.0));
                const tc1 = tc.add(new Vector3(c, s, 0.0));
                const n2 = new Vector3(p1.x, p1.y, 0.0).n();
                const tc2 = new Vector3(i / CIRCLE_COUNT, p.z / 2.0 + 0.5);
                l1.push(obj.new_vertex({
                    aPosition: p1,
                    aColor: color, 
                    aNormal: n,
                    aTangent: t,
                    aTextureCoordinate: tc1,
                }));
                l2.push(obj.new_vertex({
                    aPosition: p1,
                    aColor: color, 
                    aNormal: n2,
                    aTangent: t,
                    aTextureCoordinate: tc2,
                }));
            }
            for(let i = 0; i < CIRCLE_COUNT; i ++){
                obj.new_polygon(center, l1[i], l1[(CIRCLE_COUNT + i + j * 2 - 1) % CIRCLE_COUNT]);
            }
            points.push(l2);
        }
        for(let i = 0; i < CIRCLE_COUNT; i ++){
            const p1 = points[0][i];
            const p2 = points[0][(i + 1) % CIRCLE_COUNT];
            const p3 = points[1][i];
            const p4 = points[1][(i + 1) % CIRCLE_COUNT];
            obj.new_polygon(p1, p2, p4);
            obj.new_polygon(p1, p4, p3);
        }

        return obj;
    };
	function calc_center_pos(obj, table, i1, i2, globe){
		let t1 = table.get(i1);
		if(t1 !== undefined){
			const i3 = t1.get(i2);
			if(i3 !== undefined){
				return i3;
			}
		}

		const t2 = table.get(i2);
		if(t2 !== undefined){
			const i3 = t2.get(i1);
			if(i3 !== undefined){
				return i3;
			}
		}
		
		const v1 = obj.v_list[i1];
		const v2 = obj.v_list[i2];
        const new_v = {};
        for(const [entry, normalize] of [["aPosition", false], ["aNormal", true], ["aTextureCoordinate", false], ["aTangent", true], ["aColor", false]]){
            const x1 = v1[entry];
            const x2 = v2[entry];
            if(x1 !== undefined && x2 !== undefined){
                let x3 = x1.add(x2).div(2.0);
                if(normalize){
                    x3 = x3.n();
                }
                new_v[entry] = x3;
            }
        }
		const new_i = obj.new_vertex(new_v);
		if(t1 === undefined){
			t1 = new Map();
			table.set(i1, t1);
		}
		t1.set(i2, new_i);
		return new_i;
	};
	
	Model.create_fragmented_cube_model = function(texture, filter){
		let obj = Model.create_cube_model(new Color(1.0, 1.0, 1.0, 1.0), [["uTexture", texture], ["uExtraTexture", filter]]);
		obj = obj.fragment_object();
		//obj = obj.fragment_object();
		return obj;
	};

	Model.create_fragmented_globe_model = function(){
		let obj = Model.create_octahedron_model(new Color(1.0, 1.0, 1.0, 1.0));
		obj = obj.fragment_object();
		obj = obj.fragment_object();
		obj = obj.fragment_object();
//		obj = obj.fragment_object();
//		obj = obj.fragment_object();
		return obj;
	};

    self.Model = Model;
})();