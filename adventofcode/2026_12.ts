/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.ajax.ts"/>
/// <reference path="../mylib/mylib.promise.ts"/>
/// <reference path="../mylib/mylib.linkedlist.ts"/>

namespace AdventOfCode{
	const Dom = Lib.Dom;
	
	type GridTable<T extends readonly unknown[]> = Map<string, [bigint, bigint, ...T]>;
	
	function get<T extends readonly unknown[]>(m: GridTable<T>, x: bigint, y: bigint){
		return m.get(`${x},${y}`);
	}
	
	function has<T>(m: Map<string, T> | Set<string>, x: bigint, y: bigint){
		return m.has(`${x},${y}`);
	}
	
	function set<T extends readonly unknown[]>(m: GridTable<T>, x: bigint, y: bigint, ...v: T){
		return m.set(`${x},${y}`, [x, y, ...v]);
	}
	
	function add(m: Set<string>, x: bigint, y: bigint){
		return m.add(`${x},${y}`);
	}
	
	
	// position -> reachable points + distance
	type DestinationArray = [bigint, bigint, bigint][];
	
	// position -> [previous position + distance][]
	type RouteTable = GridTable<[bigint, bigint, bigint]>;
	
	// edge point -> tables
	type EdgePointTable = GridTable<[DestinationArray, RouteTable]>;
	
	class InternalError extends Error{
		public constructor(public readonly message: string = ""){
			super(message);
			this.name = new.target.name;
			Object.setPrototypeOf(this, new.target.prototype);
		}
	}
	
	function assert(f: boolean, m = ""): asserts f{
		if(!f){
			Lib.debugOutput(m);
			throw new InternalError(m);
		}
	}
	
	type ViewPort = { l: bigint, r: bigint, t: bigint, b: bigint, n: bigint, d: bigint };
	
	class Table{
		private readonly table = new Map<string, EdgePointTable>();
		private readonly map = new Map<string, string[]>();
		public readonly w: bigint;
		public readonly h: bigint;
		private readonly W: number;
		private readonly H: number;
		private readonly childTable: Table | null;
		private constructor(private readonly cw: bigint, private readonly ch: bigint, data: [string, string[]][], childTable: Table | Map<string, EdgePointTable>){
			if(childTable instanceof Table){
				this.childTable = childTable;
				childTable = childTable.table;
			}else{
				this.childTable = null;
			}
			assert(data.length > 0 && data[0][1].length > 0);
			this.H = data[0][1].length;
			this.W = data[0][1][0].length;
			this.w = BigInt(this.W) * cw;
			this.h = BigInt(this.H) * ch;
			for(const [c, m] of data){
				assert(m.length == this.W);
				for(const y of Lib.range(this.H)){
					assert(m[y].length == this.W);
				}
				this.table.set(c, this.calcDistTable(m, childTable));
				this.map.set(c, m);
			}
		}
		public static construct(data: [string, string[]][], childTable: Map<string, EdgePointTable>): Table{
			return new Table(1n, 1n, data, childTable);
		}
		public makeParent(data: [string, string[]][]){
			return new Table(this.w, this.h, data, this);
		}
		
		private parsePos(x: bigint, y: bigint){
			return {
				gx: Number(x / this.cw),
				gy: Number(y / this.ch),
				rx: x % this.cw, 
				ry: y % this.ch,
			};
		};
		private calcDistTable(m: string[], childTable: Map<string, EdgePointTable>): EdgePointTable{
			let edge_nodes: [bigint, bigint][] = [];
			for(const gy of Lib.range(this.H)){
				for(const gx of Lib.range(this.W)){
					if(gx == 0 || gx == this.W - 1 || gy == 0 || gy == this.H - 1){
						const c = m[gy][gx];
						const l = childTable.get(c);
						assert(l !== undefined);
						for(const [k, [ex, ey, m]] of l){
							const nx: bigint = BigInt(gx) * this.cw + ex;
							const ny: bigint = BigInt(gy) * this.ch + ey;
							if(nx == 0n || nx == this.w - 1n || ny == 0n || ny == this.h - 1n){
								edge_nodes.push([nx, ny]);
							}
						}
					}
				}
			}
			
			const newTable: EdgePointTable = new Map();
			for(const [x, y] of edge_nodes){
				const dists = new Map<string, [bigint, bigint, [bigint, bigint, bigint]]>();
				const queue = new Lib.Deque<[bigint, bigint]>();
				set(dists, x, y, [0n, -1n, -1n]);
				queue.push([x, y]);
				const update = (x: bigint, y: bigint, d: bigint, px: bigint, py: bigint)=> {
					if(!has(dists, x, y)){
						set(dists, x, y, [d, px, py]);
						queue.push([x, y]);
					}
				};
				const checked_update = (x: bigint, y: bigint, d: bigint, px: bigint, py: bigint)=> {
					if(0n > x || 0n > y){
						return;
					}
					const z = this.parsePos(x, y);
					if(z.gx >= this.W || z.gy >= this.H){
						return;
					}
					const t = childTable.get(m[z.gy][z.gx]);
					if(t === undefined){
						return;
					}
					if(!has(t, z.rx, z.ry)){
						return;
					}
					
					update(x, y, d, px, py);
				};
				while(true){
					const item = queue.popFirst();
					if(item === undefined){
						break;
					}
					const [x, y] = item;
					const z = this.parsePos(x, y);
					const _d = get(dists, x, y);
					assert(_d !== undefined);
					const [_x, _y, [d, px, py]] = _d;
					const t = childTable.get(m[z.gy][z.gx]);
					assert(t !== undefined);
					const p = get(t, z.rx, z.ry);
					if(p !== undefined){
						const [_rx, _ry, l, _] = p;
						for(const [dx, dy, dd] of l){
							const nx = x + dx - z.rx;
							const ny = y + dy - z.ry;
							update(nx, ny, d + dd, x, y);
						}
					}
					if(z.rx == 0n){
						checked_update(x - 1n, y, d + 1n, x, y);
					}
					if(z.rx == this.cw - 1n){
						checked_update(x + 1n, y, d + 1n, x, y);
					}
					if(z.ry == 0n){
						checked_update(x, y - 1n, d + 1n, x, y);
					}
					if(z.ry == this.ch - 1n){
						checked_update(x, y + 1n, d + 1n, x, y);
					}
				}
				
				const routes: RouteTable = new Map();
				set(routes, x, y, -1n, -1n, 0n);
				const l: [bigint, bigint, bigint][] = [];
				for(const [k, [nx, ny, [d, px, py]]] of dists){
					if(x == nx && y == ny){
						continue;
					}
					if(nx == 0n || nx == this.w - 1n || ny == 0n || ny == this.h - 1n){
						l.push([nx, ny, d]);
						let cx = nx;
						let cy = ny;
						let cd = d;
						while(!has(routes, cx, cy)){
							const p = get(dists, cx ,cy);
							assert(p !== undefined);
							const [_cx, _cy, [pd, px, py]] = p;
							assert(px >= 0n && py >= 0n);
							set(routes, cx, cy, px, py, cd);
							cx = px;
							cy = py;
							cd = pd;
						}
					}
				}
				if(l.length > 0){
					set(newTable, x, y, l, routes);
				}
			}
			return newTable;
		}
		public calcResult(): [number, bigint, bigint, bigint, bigint, bigint]{
			let top_value = -1n;
			let total = 0;
			let sx = 0n;
			let sy = 0n;
			let gx = 0n;
			let gy = 0n;
			for(const [c, a] of this.table){
				for(const [f, [fx, fy, t]] of a){
					total += t.length;
					if(c == "T" && fx == 0n){
						for(const [tx, ty, td] of t){
							if(tx == this.w - 1n){
								if(top_value == -1n || top_value > td){
									top_value = td;
									sy = fx;
									sy = fy;
									gx = tx;
									gy = ty;
								}
							}
						}
					}
				}
			}
			return [total, top_value, sx, sy, gx, gy];
		}
		public draw(back: CanvasRenderingContext2D, front: CanvasRenderingContext2D, c: string, sx: bigint, sy: bigint, gx: bigint, gy: bigint, ox: bigint, oy: bigint, viewPort: ViewPort){
			const m = this.map.get(c);
			assert(m !== undefined);
			const calcX = (v: bigint)=> Number((v - viewPort.l) * viewPort.n * 10n / viewPort.d) / 10.0;
			const calcY = (v: bigint)=> Number((v - viewPort.t) * viewPort.n * 10n / viewPort.d) / 10.0;
			const calcNum = (v: bigint)=> Number(v * viewPort.n * 10n / viewPort.d) / 10.0;
			const size = {
				w: calcNum(this.cw),
				h: calcNum(this.ch),
			};
			if(size.w < 1.0){
				size.w = 1.0;
			}
			if(size.h < 1.0){
				size.h = 1.0;
			}
			const recurse = !(this.childTable === null || (this.cw < this.ch ? this.cw : this.ch) * viewPort.n <= viewPort.d);
			
			{
				const ratioX = back.canvas.width / this.W / size.w;
				const ratioY = back.canvas.height / this.W / size.h;
				const ratio = Math.log(Math.min(ratioX, ratioY));
				if(0.1 < ratio && ratio < 2.1){
					const t = 1.0 - Math.abs(ratio - 0.1 - 1.0);
					const s = t > 1.0 ? 1.0 : t;
					const p = s * s * (3.0 - 2.0 * s);
					const r = Math.min(size.w, size.h) / 50.0;
					back.fillStyle = `rgba(0, 255, 255, ${p})`;
					for(const y of Lib.range(this.H)){
						for(const x of Lib.range(this.W)){
							const cx = this.cw * BigInt(x) + this.cw / 2n + ox;
							const cy = this.ch * BigInt(y) + this.ch / 2n + oy;
							back.save();
							back.translate(calcX(cx), calcY(cy));
							back.scale(r, r);
							back.fillText(m[y][x], 0, 0);
							back.restore();
	//						back.strokeRect(calcX(this.cw * BigInt(x)), calcY(this.ch * BigInt(y)), calcNum(this.cw), calcNum(this.ch));
						}
					}
				}
			}
			
			const edgeTable = this.table.get(c);
			assert(edgeTable !== undefined);
			const p = get(edgeTable, sx, sy);
			assert(p !== undefined);
			const [_sx, _sy, destinations, routes] = p;
			let cx = gx;
			let cy = gy;
			let cz = this.parsePos(cx, cy);
			while(cx >= 0n && cy >= 0n){
				const p = get(routes, cx, cy);
				assert(p !== undefined);
				const [_x, _y, px, py, d] = p;
				const pz = this.parsePos(px, py);
				
				const tx = BigInt(cz.gx) * this.cw + ox;
				const ty = BigInt(cz.gy) * this.ch + oy;
				
				if(viewPort.l <= tx + this.cw && tx <= viewPort.r && viewPort.t <= ty + this.ch && ty <= viewPort.b){
					if(!recurse){
						front.fillRect(calcX(tx), calcY(ty), size.w, size.h);
					}else if(this.childTable !== null){
						if(cz.gx == pz.gx && cz.gy == pz.gy){
							this.childTable.draw(back, front, m[cz.gy][cz.gx], pz.rx, pz.ry, cz.rx, cz.ry, ox + BigInt(cz.gx) * this.cw, oy + BigInt(cz.gy) * this.cw, viewPort);
						}
					}
				}
				cx = px;
				cy = py;
				cz = pz;
			}
		}
	}

	const INTERVAL = 33;
	const SPEED = INTERVAL / 250.0;

	class Main{
		private readonly elems = Dom.collect(HTMLTextAreaElement, "textarea").collect(HTMLInputElement, "read", "zoomout", "zoomin").collect(HTMLElement, "result").table;
		public static initialize(){
			new Main();
		}
		private readonly back = Dom.getCanvas("back");
		private readonly front = Dom.getCanvas("front");
		private readonly cover = Dom.getCanvas("cover");
		private tables: Table[] | undefined = undefined;
		private dragging: {vcx: bigint, vcy: bigint, cx: number, cy: number} | null = null;
		private mw: bigint = 1n;
		private mh: bigint = 1n;
		private vw: bigint = 1n;
		private vcx: bigint = 1n;
		private vcy: bigint = 1n;
		private caclMousePos(x: number, y: number){
			const w = BigInt(this.cover.canvas.width);
			const h = BigInt(this.cover.canvas.height);
			const vh = this.vw * h / w;
			return {
				x: this.vcx - this.vw / 2n + BigInt(x) * this.vw / w,
				y: this.vcy - vh / 2n + BigInt(y) * vh / h,
			};
		}
		private animation: {
			t: number,
			vcx_s: bigint,
			vcy_s: bigint,
			vcx_t: bigint,
			vcy_t: bigint,
			vw_s: bigint,
			vw_t: bigint,
		} | null = null;
		private constructor(){
			this.back.context.textAlign = "center";
			this.back.context.textBaseline = "middle";
			this.back.context.font = "bold 50px gothic";
			this.back.context.fillStyle = "cyan";
			Dom.addEventListener(this.elems.read, "click", this.loadData);
			Dom.addEventListener(this.cover.canvas, "mousedown", (event)=>{
				this.dragging = { vcx: this.vcx, vcy: this.vcy, cx: event.clientX, cy: event.clientY };
			});
			Dom.addEventListener(this.cover.canvas, "mousemove", (event)=>{
				if(this.dragging){
					const w = BigInt(this.cover.canvas.width);
					const vx = BigInt(event.clientX - this.dragging.cx) * this.vw / w;
					const vy = BigInt(event.clientY - this.dragging.cy) * this.vw / w;
					this.vcx = this.dragging.vcx - vx;
					this.vcy = this.dragging.vcy - vy;
					this.draw();
				}
			});
			Dom.addEventListener(this.cover.canvas, "mouseup", (event)=>{
				if(this.dragging){
					this.dragging = null;
				}
			});
			Dom.addEventListener(this.cover.canvas, "mouseover", (event)=>{
				if(this.dragging){
					this.dragging = null;
				}
			});
			
			const zoom = (cx: number, cy: number, flag: boolean)=> {
				if(this.animation === null){
					const p = this.caclMousePos(cx, cy);
					const vw_t = flag ? this.vw / 2n : this.vw * 2n;
					this.animation = {
						t: 0.0,
						vcx_s: this.vcx,
						vcy_s: this.vcy,
						vcx_t: p.x,
						vcy_t: p.y,
						vw_s: this.vw,
						vw_t: vw_t,
					}
					const animate = ()=>{
						if(this.animation !== null){
							this.animation.t += SPEED;
							if(this.animation.t >= 1.0){
								this.vw = this.animation.vw_t;
								this.vcx = this.animation.vcx_t;
								this.vcy = this.animation.vcy_t;
								this.animation = null;
							}else{
								const x = this.animation.t * this.animation.t * (3.0 - 2.0 * this.animation.t);
								const y = Math.pow(2.0, x);
								
								const x1000 = BigInt(Math.round(x * 1000.0));
								const y1000 = BigInt(Math.round(y * 1000.0));
								
								this.vcx = this.animation.vcx_s + (this.animation.vcx_t - this.animation.vcx_s) * x1000 / 1000n;
								this.vcy = this.animation.vcy_s + (this.animation.vcy_t - this.animation.vcy_s) * x1000 / 1000n;
								if(this.animation.vw_s < this.animation.vw_t){
									this.vw = this.animation.vw_s * y1000 / 1000n;
								}else{
									this.vw = this.animation.vw_s * 1000n / y1000;
								}
								setTimeout(animate, INTERVAL);
							}
						}
						this.draw();
					};
					animate();
				}
			}
			Dom.addEventListener(this.elems.zoomin, "click", (event)=>{
				zoom(Math.round(this.cover.canvas.width / 2), Math.round(this.cover.canvas.height / 2), true);
			});
			Dom.addEventListener(this.elems.zoomout, "click", (event)=>{
				zoom(Math.round(this.cover.canvas.width / 2), Math.round(this.cover.canvas.height / 2), false);
			});
			
			this.cover.canvas.addEventListener("wheel", (event: WheelEvent)=>{
				event.preventDefault();
				zoom(event.clientX, event.clientY, event.deltaY < 0);
			}, { passive: false });
			
			this.loadData();
		}
		private readonly loadData = ()=> {
			const [gData, mData] = this.read();
			
			this.tables = [];
			{
				let table = new Map<string, EdgePointTable>();;
				table.set("#", new Map());
				const m: EdgePointTable = new Map();;
				set(m, 0n, 0n, [[0n, 0n, 0n]], new Map());
				table.set(".", m);
				
				this.tables.push(Table.construct(gData, table));
			}
			let lastTable = this.tables[0];
			for(const i of Lib.range(9)){
				lastTable = lastTable.makeParent(mData);
				this.tables.push(lastTable);
				
				const [total, top_value] = lastTable.calcResult();
//				Dom.append(this.elems.result, Dom.elem("p", `${i}> [${total}]: ${top_value}`));
			}
			
			
			const [total, top_value, sx, sy, gx, gy] = lastTable.calcResult();
			
			this.mw = lastTable.w;
			this.mh = lastTable.h;
			const tmpVw = this.mh * BigInt(this.front.canvas.width) / BigInt(this.front.canvas.height);
			if(this.mw >= tmpVw){
				this.vw = this.mw;
			}else{
				this.vw = tmpVw;
			}
			this.vcx = this.mw / 2n;
			this.vcy = this.mh / 2n;
			
			this.draw();
		};
		private clickTimer: number | undefined = undefined;
		private readonly resizeCanvas = ()=>{
			const dpr = window.devicePixelRatio || 1;
			const width = Math.round(window.innerWidth * dpr);
			const height = Math.round(window.innerHeight * dpr);
			this.back.canvas.width = width;
			this.back.canvas.height = height;
			this.front.canvas.width = width;
			this.front.canvas.height = height;
			this.cover.canvas.width = width;
			this.cover.canvas.height = height;
			this.back.context.setTransform(dpr, 0, 0, dpr, 0, 0);
			this.front.context.setTransform(dpr, 0, 0, dpr, 0, 0);
			this.cover.context.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		
		private clearCanvas(target: CanvasRenderingContext2D){
			target.save();
			target.resetTransform();
			target.clearRect(0, 0, target.canvas.width, target.canvas.height);
			target.restore();
		}
		
		private draw(){
			if(this.tables === undefined){
				return;
			}
			this.resizeCanvas();
			this.clearCanvas(this.back.context);
			this.clearCanvas(this.front.context);
			if(this.tables.length > 0){
				const lastTable = this.tables[this.tables.length - 1];
				const [total, top_value, sx, sy, gx, gy] = lastTable.calcResult();
				
				const w = BigInt(this.front.canvas.width);
				const h = BigInt(this.front.canvas.height);
				
				const hw = this.vw / 2n;
				const hh = this.vw * h / (w * 2n);
				
				const viewPort = {
					l: this.vcx - hw,
					r: this.vcx + hw,
					t: this.vcy - hh,
					b: this.vcy + hh,
					n: w,
					d: this.vw,
				};
				
				this.back.context.textAlign = "center";
				this.back.context.textBaseline = "middle";
				this.back.context.font = "bold 50px gothic";
				this.back.context.fillStyle = "cyan";

				lastTable.draw(this.back.context, this.front.context, "T", sx, sy, gx, gy, 0n, 0n, viewPort);
			}
		}
		
		private readonly read = ()=>{
			const gData: [string, string[]][] = [];
			const mData: [string, string[]][] = [];
			const lines = this.elems.textarea.value.split("\n");
			
			let i = 0;
			function read_line(){
				if(i < lines.length){
					const l = lines[i];
					i ++;
					return l;
				}else{
					return "";
				}
			}
			
			while(true){
				const l = read_line();
				if(l.length == 0){
					break;
				}
				assert(l.length == 9);
				assert(l.startsWith("Room \""));
				assert(l[7] == "\"");
				assert(l[8] == ":");
				const c = l[6];
				const m: string[] = [];
				const g: string[] = [];
				assert(read_line().length == 0);
				while(true){
					const l = read_line();
					if(l.length == 0){
						break;
					}
					m.push(l);
				}
				while(true){
					const l = read_line();
					if(l.length == 0){
						break;
					}
					g.push(l);
				}
				gData.push([c, g]);
				mData.push([c, m]);
				assert(read_line().length == 0);
			}
			assert(gData.length > 0);
			
			const H = gData[0][1].length;
			const W = gData[0][1][0].length;
			for(const [c, g] of gData){
				assert(g.length == H);
				for(const y of Lib.range(H)){
					assert(g[y].length == W);
				}
			}
			for(const [c, m] of mData){
				assert(m.length == H);
				for(const y of Lib.range(H)){
					assert(m[y].length == W);
				}
			}
			
//			Dom.append(this.elems.result, Dom.elem("p", `read: ${H} x ${W}`));
			return [gData, mData];
		};
		
		
	};
	
	
	Lib.executeOnDomLoad(Main.initialize);
};

