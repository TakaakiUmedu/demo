/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.ajax.ts"/>


namespace UltimateSlide{
	export const Dom = Lib.Dom;
	export const SVG = Lib.SVG;
	
//	const margin = 6;
	const SCALE_FRAME = 1;
	const SCALE_TILE = 0.9;
	
	export const SHRINK_WIDTH = 2;
	
	const SPEED = (1 / 30) / 0.3 / 33;
	
	
	export type State = {
		flip: boolean;	
		rotate: number;
	};
	
	type SwapMode = "swap" | "slide" | "rotate_l" | "rotate_r" | "flip";
	
	export type Tile = {
		n: number;
		s: string;
		state: State;
		index: number;
		prev: { state: State, square: Square, mode: SwapMode } | undefined;
	};
	export type Square = {
		readonly square: boolean;
		readonly index: number;
		readonly ix: number;
		readonly iy: number;
		n: number;
		color: number;
		
		readonly position: Readonly<Vector>;
		
		text: string;
		readonly textOffset: Readonly<Vector>;
		
		t: Tile;
	};

	export function getStyleTable<IDs extends string>(...colors: IDs[]): Lib.ItemTable<string, IDs>{
		const root = window.getComputedStyle(document.documentElement);
		return Lib.constructTable(colors, (name: IDs)=>{
			return root.getPropertyValue("--" + name);
		});
	}
	
	type SwapData = {
		i: number;
		j: number;
		mode: SwapMode;
	};
	type ReplaySwapData = SwapData & {
		torus?: { i: number, j: number } | undefined;
	};

	export abstract class Game{
		public readonly allSquares: Square[] = [];
		public readonly fieldSquares: Square[] = [];
		public readonly lines: number[][] = [];
		public readonly table: HTMLTableCellElement[][] = [];
		public readonly tableHeadsV: HTMLTableCellElement[] = [];
		public readonly tableHeadsH: HTMLTableCellElement[] = [];

		abstract readonly rotationsValid: number[] | undefined;
		abstract readonly rotationsAll: number[] | undefined;
		abstract readonly shape: string;

		public moving(){
			return this.t !== 0;
		};
		
		protected cursor: number | null = null;
	
		protected radius: number;

		private clip = new Path2D();
		
		
		public constructor(protected readonly main: Main, protected readonly double: boolean, public readonly hash: string){
			Dom.clear(main.elems.table);
			window.addEventListener("resize", this.setCanvasSize);
		}
		private readonly setCanvasSize = ()=> {
			this.draw();
		};
		
		protected vacantTileNumber: number = 0;
		public vacantTileText: string = "";
		protected initialize(){
			{
				const trHead = Dom.elem("tr", Dom.elem("td"));
				Dom.append(this.main.elems.table, trHead);
				const spaces: boolean[] = new Array(this.fieldSquares.length).fill(false);
				{
					let prevY: number | undefined = undefined;
					for(let i = 0; i < this.fieldSquares.length; i ++){
						const s = this.fieldSquares[i];
						if(prevY !== s.iy){
							if(prevY !== undefined){
								spaces[i] = true;
							}
							prevY = s.iy;
						}
					}
				}
				for(let i = 0; i < this.fieldSquares.length; i ++){
					const thV = Dom.elem("th");
					const thH = Dom.elem("th");
					const l: HTMLTableCellElement[] = [];
					const tr = Dom.elem("tr");
					if(spaces[i]){
						Dom.append(trHead, Dom.elem("td", { className: "space"}));
						Dom.append(this.main.elems.table, Dom.elem("tr", { className: "space" }));
					}
					Dom.append(trHead, thV);
					Dom.append(tr, thH);
					this.tableHeadsV.push(thV);
					this.tableHeadsH.push(thH);
					for(let j = 0; j < this.fieldSquares.length; j ++){
						if(spaces[j]){
							Dom.append(tr, Dom.elem("td", { className: "space"}));
						}
						const td = Dom.elem("td");
						if(i >= j){
							td.className = "unused";
						}
						Dom.append(tr, td);
						l.push(td);
					}
					this.table.push(l);
					Dom.append(this.main.elems.table, tr);
				}	
			}
			for(const s of this.fieldSquares){
				const polygon = this.makePolygon(s, 0, false);
				this.clip.moveTo(polygon[0].x + s.position.x, polygon[0].y + s.position.y);
				for(let i = 1; i < polygon.length; i ++){
					this.clip.lineTo(polygon[i].x + s.position.x, polygon[i].y + s.position.y);
				}
			}
			this.clip.closePath();
		}
		
		public shuffle(shuffle: boolean){
			if(this.fieldSquares.length > 1){
				this.vacantTileNumber = this.fieldSquares.length;
				this.vacantTileText = this.vacantTileNumber.toString();
			}else{
				this.vacantTileNumber = 0;
			}
			
			if(shuffle){
				for(let i = this.fieldSquares.length - 2; i >= 0; i --){
					const j = Math.floor(Math.random() * (i + 1));
					if(i != j){
						this.simpleSwapIndex(this.fieldSquares[i].index, this.fieldSquares[j].index);
					}
				}

				if(this.fieldSquares.length > 2 && (this.main.elems.solvable.checked || this.main.elems.unsolvable.checked)){
					const tts = this.calcTTS();
					const solvable = tts % 2 === 0;
					if(this.main.elems.solvable.checked && !solvable || this.main.elems.unsolvable.checked && solvable || (this.main.elems.random.checked || this.main.elems.anarchy.checked) && (Math.random() < 0.5) === solvable){
						this.simpleSwapIndex(this.fieldSquares[0].index, this.fieldSquares[1].index);
					}
				}
				if(this.main.elems.flip.checked || this.main.elems.rotate.checked){
					if(this.main.elems.random.checked || this.main.elems.anarchy.checked){
						const rotations = (this.main.elems.random.checked && this.main.elems.flip.checked) ? this.rotationsValid : this.rotationsAll;
						if(rotations !== undefined){
							for(const d of this.fieldSquares){
								if(this.main.elems.flip.checked){
									d.t.state.flip = Math.random() < 0.5;
								}
								d.t.state.rotate = rotations[Math.floor(Math.random() * rotations.length)];
							}
						}
					}else{
						const table = new Map<number, [number, number]>();
						for(const d of this.fieldSquares){
							table.set(d.n, [d.ix, d.iy]);
						}
						
						let n = 2;

						for(const d of this.fieldSquares){
							const v = table.get(d.t.n);
							if(v !== undefined){
								const [x, y] = v;
								this.fixFlipRotate(d, x, y);
							}
						}
					}
				}
			}
			if(this.spec.menu_double_tiles && this.double && this.fieldSquares.length >= 3){
				const s1 = this.fieldSquares[this.fieldSquares.length - 3];
				const s2 = this.fieldSquares[this.fieldSquares.length - 2];
				s2.n = s1.n;
				s2.text = `${s1.n}'`;
				for(const s3 of this.fieldSquares){
					if(s3.t.n === this.fieldSquares.length - 1){
						s3.t.n = s1.n;
						s3.t.s = `${s1.text}'`;
						break;
					}
				}
			}
		}
		protected calcTTS(){
			let tts = 0;
			for(let i = 0; i < this.fieldSquares.length; i ++){
				const d0 = this.fieldSquares[i];
				for(let j = i + 1; j < this.fieldSquares.length; j ++){
					const d1 = this.fieldSquares[j];
					if(d0.t.n > d1.t.n){
						tts += 1;
					}
				}
			}
			return tts;
		}
		
		protected readonly fontStyle: string = "bold 10pt sans-serif";
		abstract fixFlipRotate(d: Square, dx: number, dy: number): void;
		protected t: number = 0.0;
		private torusMoving = false;
		private prevTime = performance.now();
		private drawScale: number = 1.0;
		private drawMin: Vector = Vector.construct(0, 0);
		protected lineWidth: number = 1.0;
		public draw(){
			const w = this.main.canvas.canvas.offsetWidth;
			const h = this.main.canvas.canvas.offsetHeight;
			this.main.canvas.canvas.width = w;
			this.main.canvas.canvas.height = h;
			this.main.context.lineWidth = this.lineWidth;
			this.main.context.textAlign = "center";
			this.main.context.textBaseline = "middle";
			this.main.context.font = this.fontStyle;
			this.main.context.clearRect(0, 0, w, h);
			
			this.main.context.save();
			const size = Vector.sub(this.max, this.min);
			this.drawScale = Math.min(w / size.x, h / size.y);
			this.drawMin.x = (w - size.x * this.drawScale) / 2;
			this.drawMin.y = (h - size.y * this.drawScale) / 2;
			this.main.context.translate(this.drawMin.x, this.drawMin.y);
			this.main.context.scale(this.drawScale, this.drawScale);
			this.main.context.translate(-this.min.x, -this.min.y);
			
//			this.main.context.strokeRect(this.min.x, this.min.y, this.max.x - this.min.x, this.max.y - this.min.y);
			
			const time = performance.now();
			const t = time - this.prevTime;
			let moveDone = false;
			this.prevTime = time;
			let v = 0;
			if(this.moving()){
				this.t -= SPEED * parseFloat(this.main.elems.speed.value) * t;
				if(this.t <= 0){
					this.t = 0;
					for(const s of this.allSquares){
						s.t.prev = undefined;
					}
					this.updateTable();
					this.selectedForSwap = null;
					this.swapping = null;
					moveDone = true;
				}
				v = calcPos(this.t);
			}
			this.main.context.save();
			
			if(this.torusMoving){
				this.main.context.clip(this.clip);
			}
			
			const drawFrameTextFunctions: (()=> void)[] = [];
			for(const s of this.fieldSquares){
				let f;
				f = this.drawFrame(s);
				if(f !== undefined){
					drawFrameTextFunctions.push(f);
				}
			}
			
			if(this.main.elems.show_connections.checked){
				for(const [i1, s] of this.neighborTable){
					for(const i2 of s){
						if(i1 < i2){
							const s1 = this.allSquares[i1];
							const s2 = this.allSquares[i2];
							const p1 = Vector.add(s1.position, s1.textOffset);
							const p2 = Vector.add(s2.position, s2.textOffset);
							this.main.context.beginPath();
							this.main.context.moveTo(p1.x, p1.y);
							this.main.context.lineTo(p2.x, p2.y);
							this.main.context.closePath();
							this.main.context.stroke();
						}
					}
				}
			}
			
			for(const f of drawFrameTextFunctions){
				f();
			}
			const layers: (()=> void)[][] = [];
			for(let i = 0; i < 6; i ++){
				layers.push([]);
			}
			for(const s of this.allSquares){
				this.drawTile(s, v, layers);
			}
			for(const l of layers){
				for(const f of l){
					f();
				}
			}
			this.main.context.restore();
			this.main.context.restore();
			
			if(moveDone){
				if(this.swapQueue.length > 0){
					const swapData = this.swapQueue[0];
					this.swapQueue.shift();
					this.startSwap(swapData, false);
				}else if(this.replayPlaying === "play"){
					if(!this.replayNext()){
						this.replayStop();
					}
				}else if(this.replayPlaying === "playback"){
					if(!this.replayPrev()){
						this.replayStop();
					}
				}
			}
		}
		abstract makePolygon(d: Square, v: number, shrink: boolean): Vector[];
		
		private drawRoundedFrame(s: string | null){
			const m = this.main.context.measureText(s ?? "0");
			const r = m.fontBoundingBoxDescent / 2 + 2;
			const w = s !== null ? Math.max(0, m.width / 2 - r) + 2 : 0;
			
			this.main.context.beginPath();
			this.main.context.moveTo(-w, -r);
			this.main.context.lineTo(w, -r);
			this.main.context.arc(w, 0, r, -Math.PI / 2, Math.PI / 2, false);
			this.main.context.lineTo(-w, r);
			this.main.context.arc(-w, 0, r, Math.PI / 2, -Math.PI / 2, false);
			this.main.context.closePath();
			this.main.context.fillStyle = this.main.styles.color_back5;
			this.main.context.fill();
		}
		public drawFrame(d: Square): (()=> void) | undefined{
			this.main.context.save();

			this.main.context.translate(d.position.x, d.position.y);
			
			const polygon = this.makePolygon(d, 0, false);

			this.main.context.beginPath();
			this.main.context.moveTo(polygon[0].x, polygon[0].y);
			for(let i = 1; i < polygon.length; i ++){
				this.main.context.lineTo(polygon[i].x, polygon[i].y);
			}
			this.main.context.closePath();
			if(this.main.elems.only16.checked || this.main.elems.noshow.checked){
				this.main.context.fillStyle = this.main.backColors[d.color];
			}else{
				this.main.context.fillStyle = this.main.backColors[0];
			}
			this.main.context.fill();
			
			let result;
			result = this.drawLater(()=> {
				this.main.context.translate(d.textOffset.x, d.textOffset.y);
				if(this.main.elems.show_connections.checked){
					this.drawRoundedFrame(d.text);
				}
				
				this.main.context.fillStyle = this.main.styles.color_text;
				this.main.context.fillText(d.text, 0, 0);
			});
			this.main.context.restore();
			return result;
		}
		
		public drawTile(s: Square, v: number, layers: (()=> void)[][]): void{
			if(!s.square && s.t.prev === undefined){
				return;
			}
			if(this.main.elems.noshow.checked){
				return;
			}
			
			// layers
			// 0: 仮想空きタイル、仮想空きタイルの文字
			// 1: 動いていないタイル
			// 2: 動かしているタイル
			// 3: 動いていないタイルの文字、動かしているタイルの文字
			// 4: 入れ替え中のタイル1、入れ替え中のタイル1の文字
			// 5: 入れ替え中のタイル2、入れ替え中のタイル2の文字
			let tileLayer;
			let textLayer;
			if(s.t.n === this.vacantTileNumber){
				if(!this.main.elems.show16.checked && !this.main.elems.only16.checked){
					return;
				}
				tileLayer = 0;
				textLayer = 0;
			}else{
				if(this.main.elems.only16.checked){
					return;
				}
				if(s.index === this.selectedForSwap){
					tileLayer = 4;
					textLayer = 4;
				}else if(s.index === this.swapping){
					tileLayer = 5;
					textLayer = 5;
				}else if(s.t.prev === undefined){
					tileLayer = 1;
					textLayer = 3;
				}else{
					tileLayer = 2;
					textLayer = 3;
				}
			}

			this.main.context.save();
			let flip = s.t.state.flip;
			let rotate = s.t.state.rotate;
			let polygon: Vector[];
			let n: number = s.n;

			const p = s.t.prev;
			if(p !== undefined){
				if(v >= 0.5){
					n = p.square.n;
				}
				let ox = p.square.position.x - s.position.x;
				let oy = p.square.position.y - s.position.y;
				if(p.mode === "flip"){
					if(v >= 0.5){
						flip = p.state.flip;
						rotate = p.state.rotate;
						v = 1.0 - v;
						ox = -ox;
						oy = -oy;
						this.main.context.translate(p.square.position.x, p.square.position.y);
						polygon = this.makePolygon(p.square, 0, true);
					}else{
						this.main.context.translate(s.position.x, s.position.y);
						polygon = this.makePolygon(s, 0, true);
					}
					const r = Math.atan2(oy, ox);
					const c = -Math.cos(Math.PI * v);

					this.main.context.translate(ox / 2, oy / 2);
					this.main.context.rotate(r);
					this.main.context.scale(-c, 1.0);
					this.main.context.rotate(-r);
					this.main.context.translate(-ox / 2, -oy / 2);
				}else if((p.mode === "rotate_l" || p.mode === "rotate_r") && this.rotationsAll !== undefined){
					const a1 = (this.rotationsAll.length + s.t.state.rotate - p.state.rotate) % this.rotationsAll.length;
					const a2 = (this.rotationsAll.length + p.state.rotate - s.t.state.rotate) % this.rotationsAll.length;
					if(a1 === 0){
						this.main.context.translate(s.position.x + ox * v, s.position.y + oy * v);
					}else{
						const clockwise =  a1 <= a2;
						let a = Math.PI * 2 * (clockwise ? a1 : a2) / this.rotationsAll.length;
						const d = Math.sqrt(ox * ox + oy * oy);
						const w = d / 2 / Math.tan(a / 2);
						const r = d / 2 / Math.sin(a / 2);
						let cx = s.position.x + ox / 2;
						let cy = s.position.y + oy / 2;
						if(clockwise){
							cx += oy * w / d;
							cy += -ox * w / d;
						}else{
							cx += -oy * w / d;
							cy += ox * w / d;
						}
						let a0 = Math.atan2(s.position.y - cy, s.position.x - cx);
						if(!clockwise){
							a = -a;
						}

						cx += r * Math.cos(a0 - a * v);
						cy += r * Math.sin(a0 - a * v);

						this.main.context.translate(cx, cy);
						this.main.context.rotate(-a * v);
					}
					polygon = this.makePolygon(s, 0, true);
				}else{
					this.main.context.translate(s.position.x + ox * v, s.position.y + oy * v);
					polygon = this.makePolygon(s, v, true);
				}
			}else{
				flip = s.t.state.flip;
				rotate = s.t.state.rotate;
				this.main.context.translate(s.position.x, s.position.y);
				polygon = this.makePolygon(s, 0, true);
			}

			let color1: string;
			let color2: string;
			if(s.t.n !== this.vacantTileNumber || this.main.elems.only16.checked){
				if(this.cursor === s.index && !this.moving() || this.selectedForSwap === s.index){
					color1 = this.main.styles.color_cursor_front;
					color2 = this.main.styles.color_cursor_back;
				}else if(s.t.n === n){
					color1 = this.main.styles.color_correct_front
					color2 = this.main.styles.color_correct_back;
				}else{
					color1 = this.main.styles.color_tile_front;
					color2 = this.main.styles.color_tile_back;
				}
			}else{
				if(flip){
					color1 = this.main.styles.color_vacant_back;
					color2 = this.main.styles.color_vacant_front;
				}else{
					color1 = this.main.styles.color_vacant_back;
					color2 = this.main.styles.color_vacant_front;
				}
			}

			layers[tileLayer].push(this.drawLater(()=> {
				this.main.context.beginPath();
				this.main.context.moveTo(polygon[0].x, polygon[0].y);
				for(let i = 1; i < polygon.length; i ++){
					this.main.context.lineTo(polygon[i].x, polygon[i].y);
				}
				this.main.context.closePath();
	
				if(flip){
					this.main.context.fillStyle = color2;
					this.main.context.strokeStyle = color1;
				}else{
					this.main.context.fillStyle = color1;
					this.main.context.strokeStyle = color2;
				}
				this.main.context.fill();
				this.main.context.stroke();
			}));
			
			layers[textLayer].push(this.drawLater(()=> {
				if(this.spec.use_special_move_mode){
					if(rotate !== 0 && this.rotationsAll !== undefined){
						this.main.context.rotate(Math.PI * 2 * rotate / this.rotationsAll.length);
					}
					if(flip){
						this.main.context.scale(-1.0, 1.0);
					}
				}
				let offset: Vector;
				if(s.t.prev !== undefined){
					offset = Vector.add(Vector.mul(s.textOffset, 1 - v), Vector.mul(s.t.prev.square.textOffset, v));
				}else{
					offset = s.textOffset;
				}
				this.main.context.fillStyle = "#000000";
				this.main.context.translate(offset.x, offset.y);
				this.main.context.fillText(s.t.s, 0, 0);
				
				if(this.spec.use_special_move_mode && (rotate !== 0 || (s.t.prev !== undefined && (s.t.prev.mode === "rotate_l" || s.t.prev.mode === "rotate_r") && s.t.prev.state.rotate !== 0))){
					if(s.t.prev !== undefined && (s.t.prev.mode === "rotate_l" || s.t.prev.mode === "rotate_r")){
						if(rotate !== 0 && s.t.prev.state.rotate === 0){
							this.main.context.globalAlpha = 1 - v;
						}else if(rotate === 0 && s.t.prev.state.rotate !== 0){
							this.main.context.globalAlpha = v;
						}
					}
					const m = this.main.context.measureText(s.t.s);
					const w = m.width / 2;
					const h = m.fontBoundingBoxDescent;
					this.main.context.beginPath();
					this.main.context.moveTo(-w, h);
					this.main.context.lineTo(w, h);
					this.main.context.closePath();
					this.main.context.strokeStyle = "#a0a0a0";
					this.main.context.stroke();
				}
			}));
			this.main.context.restore();
		}
		
		private drawLater(func: ()=> void): ()=> void{
			const transform = this.main.context.getTransform();
			return ()=> {
				this.main.context.save();
				this.main.context.setTransform(transform.a, transform.b, transform.c, transform.d, transform.e, transform.f);
				func();
				this.main.context.restore();
			};
		}
		
		private readonly swapQueue: SwapData[] = [];
		
		private resetOffset(d: Square, s: SwapData){
			if(d.t.prev === undefined){
				d.t.prev = { square: d, state: { flip : d.t.state.flip, rotate: d.t.state.rotate }, mode: s.mode };
			}
		}
		abstract applyFlipRotate(d0: Square, d1: { ix: number, iy: number }): void;

		public simpleSwapIndex(i: number, j: number){
			this.simpleSwap(this.allSquares[i], this.allSquares[j]);
		}
		public simpleSwap(s0: Square, s1: Square){
			const v = s0.t;
			s0.t = s1.t;
			s1.t = v;
		}
		
		private startSwap(swapData: SwapData, instant: boolean){
			const s0 = this.allSquares[swapData.i];
			const s1 = this.allSquares[swapData.j];

			if(!instant){
				this.resetOffset(s0, swapData);
				this.resetOffset(s1, swapData);
			}
			this.simpleSwap(s0, s1);

			if(swapData.mode === "flip"){
				this.applyFlipRotate(s0, s1);
				this.applyFlipRotate(s1, s0);
			}
			if(this.rotationsAll !== undefined){
				// ポリモーフィズム(笑)
				const d = this instanceof GameHexagon ? 2 : 1;
				if(swapData.mode === "rotate_r"){
					s0.t.state.rotate = (s0.t.state.rotate + d) % this.rotationsAll.length;
					s1.t.state.rotate = (s1.t.state.rotate + this.rotationsAll.length - d) % this.rotationsAll.length;
				}else if(swapData.mode === "rotate_l"){
					s0.t.state.rotate = (s0.t.state.rotate + this.rotationsAll.length - d) % this.rotationsAll.length;
					s1.t.state.rotate = (s1.t.state.rotate + d) % this.rotationsAll.length;
				}
			}
			if(!instant){
				this.t = 1.0;
			}
		}
		
		private swapSingle(swapData: SwapData){
			if(!this.moving() || this.main.elems.group.checked){
				this.startSwap(swapData, false);
			}else{
				this.swapQueue.push(swapData);
			}
			this.addReplayData(swapData);
		}
		
		private makeSwapMode(nextRotation: boolean): SwapMode{
			return this.main.elems.flip.checked ? "flip" : (this.main.elems.rotate.checked ? (nextRotation ? "rotate_r" : "rotate_l") : "slide")
		}
		
		private startSwapTorus(i: number, j: number, i1: number, j1: number, mode: SwapMode){
			const d0 = this.allSquares[i];
			const d1 = this.allSquares[j];
			
			const t0 = this.allSquares[i1];
			const t1 = this.allSquares[j1];

			t0.t = { n: d1.t.n, s: d1.t.s, state: { flip: d1.t.state.flip, rotate: d1.t.state.rotate }, index: d1.t.index, prev: undefined };
			t1.t = { n: d0.t.n, s: d0.t.s, state: { flip: d0.t.state.flip, rotate: d0.t.state.rotate }, index: d0.t.index, prev: undefined };
			
			// ポリモーフィズム(笑)
			if(this instanceof GameTriangle){
				if(this.main.elems.rotate.checked || this.main.elems.flip.checked){
					const r0 = this.calcRelativeDirection(d0, t0);
					const r1 = this.calcRelativeDirection(t1, d1);
					const r = -r1 + r0;
					t0.t.state.rotate = (t0.t.state.rotate + r + this.rotationsAll.length) % this.rotationsAll.length;
					t1.t.state.rotate = (t1.t.state.rotate - r + this.rotationsAll.length) % this.rotationsAll.length;
				}
			}
			
			this.startSwap({ i: i, j: i1, mode: mode }, false);
			this.startSwap({ i: j, j: j1, mode: mode === "rotate_l" ? "rotate_r" : (mode === "rotate_r" ? "rotate_l" : mode) }, false);
			this.torusMoving = true;
		}

		private simpleApplyReplay(instant: boolean, backward: boolean = false){
			const data = this.replayList[this.replayIndex];
			if(data.torus !== undefined){
				this.startSwapTorus(data.i, data.j, data.torus.i, data.torus.j, data.mode);
			}else{
				this.torusMoving = false;
				this.startSwap(data, instant);
			}
		}

		private calcRotations(line: number[], indexC: number, indexV: number){
			const p1 = this.allSquares[line[indexC]].position;
			const p2 = this.allSquares[line[indexV]].position;
			const v1 = Vector.sub(p2, p1);
			const v0 = Vector.sub(this.mousePos, p1);
			let nextRotation =  Vector.cross(v1, v0) > 0;
			if(Math.abs(indexC - indexV) % 2 === 1){
				nextRotation = !nextRotation;
			}
			return nextRotation
		}
		public move(line: number[], indexC: number, indexV: number, torus: boolean): boolean {
			if(Math.abs(indexV - indexC) === 1 || !torus){
				let nextRotation = this.calcRotations(line, indexC, indexV);
				if(indexV > indexC){
					for(let i = indexV; i > indexC; i --){
						this.swapSingle({ i: line[i], j: line[i - 1], mode: this.makeSwapMode(nextRotation) });
						nextRotation = !nextRotation;
					}
				}else{
					for(let i = indexV; i < indexC; i ++){
						this.swapSingle({ i: line[i], j: line[i + 1], mode: this.makeSwapMode(nextRotation) });
						nextRotation = !nextRotation;
					}
				}
				this.torusMoving = false;
				return true;
			}else if(torus){
				if(indexV == 1 && indexC == line.length - 2 || indexV == line.length - 2 && indexC == 1){
					let nextRotation = this.calcRotations(line, indexC, indexC === 1 ? 0 : indexC + 1);
					const i = line[indexV];
					const j = line[indexC];

					const i1 = line[indexV == 1 ? 0 : line.length - 1];
					const j1 = line[indexC == 1 ? 0 : line.length - 1];
					
					const mode = this.makeSwapMode(nextRotation);
					this.startSwapTorus(i, j, i1, j1, mode);
					this.addReplayData({ i: i, j: j, mode, torus: { i: i1, j: j1 } });

					return true;
				}
			}
			return false;
		}

		public selectedForSwap: number | null = null;
		public swapping: number | null = null;
		
		private getVacantIndex(){
			for(const square of this.fieldSquares){
				if(square.t.n === this.vacantTileNumber){
					return square.index;
				}
			}
			return -1;
		}
		
		public readonly click = ()=> {
			if(this.cursor === null || this.moving()){
				return;
			}
			let swapData: SwapData | null = null;
			if(this.main.elems.swap.checked){
				if(this.selectedForSwap === null){
					this.selectedForSwap = this.cursor;
				}else{
					if(this.selectedForSwap !== this.cursor){
						this.swapSingle({ i: this.selectedForSwap, j: this.cursor, mode: "swap" });
						this.swapping = this.selectedForSwap;
						this.selectedForSwap = this.cursor;
					}else{
						this.selectedForSwap = null;
					}
				}
			}else{
				const vacant = this.getVacantIndex();
				if(vacant >= 0){
					for(const line of this.lines){
						const indexV = line.indexOf(vacant);
						const indexC = line.indexOf(this.cursor);
						if(indexV === -1 || indexC === -1 || indexC == indexV){
							continue;
						}
						if(this.move(line, indexC, indexV, this.main.elems.torus.checked)){
							this.updateTable();
							break;
						}
					}
				}
			}
		};

		public updateTable(){
			let tts = 0;
			for(let i = 0; i < this.fieldSquares.length; i ++){
				const d0 = this.fieldSquares[i];
				for(const th of [this.tableHeadsH[i], this.tableHeadsV[i]]){
					Dom.setText(th, d0.t.n);
					if(d0.t.prev !== undefined){
						th.className = "moving";
					}else if(d0.t.n == d0.n){
						th.className = "correct";
					}else if(d0.t.n == this.vacantTileNumber){
						th.className = "blank";
					}else{
						th.className = "";
					}
					if(d0.t.n == this.vacantTileNumber){
						Dom.setText(this.main.elems.x, d0.ix);
						Dom.setText(this.main.elems.y, d0.iy);
						Dom.setText(this.main.elems.xy, d0.ix + d0.iy);
					}
				}
				const l = this.table[i];
				for(let j = 0; j < this.fieldSquares.length; j ++){
					const td = l[j];
					const d1 = this.fieldSquares[j];

					if(i != j){
						if((d0.t.n < d1.t.n) == (i < j)){
							Dom.setText(td, "");
						}else{
							Dom.setText(td, "×");
							if(i < j){
								tts ++;
							}
						}
					}
					if(d0.t.prev !== undefined || d1.t.prev !== undefined){
						Dom.appendClass(td, "moving");
					}else{
						Dom.removeClass(td, "moving");
					}
				}
			}
			if(this.moving()){
				Dom.setText(this.main.elems.tts, "算出中");
			}else{
				Dom.setText(this.main.elems.tts, tts.toString());
			}
		}

		public readonly pointerout = ()=>{
			this.cursor = null;
		};
		protected mousePos = Vector.construct(0, 0);
		public readonly pointermove = (event: PointerEvent)=> {
			this.mousePos = Vector.add(Vector.div(Vector.sub(Vector.fromEvent(event), this.drawMin), this.drawScale), this.min);
			let m : number | null = null;
			this.cursor = null;
			for(let i = 0; i < this.fieldSquares.length; i ++){
				const d = this.fieldSquares[i];
				const p = Vector.sub(d.position, this.mousePos);
				const v = Vector.length(p);
				if(this.isIn(d, this.mousePos) && (m === null || m > v)){
					m = v;
					this.cursor = d.index;
				}
			}
		};

		protected isIn(s: Square, p: Vector): boolean{
			return Vector.distance(s.position, p) < this.radius * 1.5;
		}

		protected makeSquare(square: boolean, ix: number, iy: number, px: number, py: number, color: number, textData: TileTextData | null = null){
			const index = this.allSquares.length;
			const n = square ? this.fieldSquares.length + 1 : -1;
			const text = textData !== null ? textData.value : (square ? n.toString() : "");
			const position = Vector.construct(px, py);
			const textOffset = textData !== null ? Vector.sub(textData.center, position) : Vector.construct(0, 0);
			const d = {
				square,
				index,
				position,
				n,
				ix,
				iy,
				color,
				text,
				textOffset,
				t: {n: n, s: text, state: {flip: false, rotate: 0}, index: this.fieldSquares.length, prev: undefined}, 
			};
			if(square){
				this.fieldSquares.push(d);
			}
			this.allSquares.push(d);
		}
		protected neighborTable = new Map<number, Set<number>>();
		protected addLine(line: number[]){
			while(line.length >= 2 && !this.allSquares[line[1]].square){
				line.shift();
			}
			while(line.length >= 2 && !this.allSquares[line[line.length - 2]].square){
				line.pop();
			}
			if(line.length > 1){
				for(let i = 0; i < line.length - 1; i ++){
					const i1 = line[i];
					const i2 = line[i + 1];
					if(this.allSquares[i1].square && this.allSquares[i2].square){
						const s1 = this.neighborTable.get(i1);
						const s2 = this.neighborTable.get(i2);
						if(s1 !== undefined){
							s1.add(i2);
						}else{
							this.neighborTable.set(i1, new Set([i2]));
						}
						if(s2 !== undefined){
							s2.add(i1);
						}else{
							this.neighborTable.set(i2, new Set([i1]));
						}
					}
				}
				for(const i of line){
					if(this.allSquares[i].square){
						this.lines.push(line);
						return;
					}
				}
			}
		}
		
		private replayStart: { n: number, rotate: number, flip: boolean }[];
		public readonly replayList: ReplaySwapData[] = [];
		private replayIndex: number = 0;
		
		public replayReset(){
			this.replayStart = this.fieldSquares.map((s)=> { return { n: s.t.index + 1, rotate: s.t.state.rotate, flip: s.t.state.flip }; });
			this.replayList.length = 0;
			this.replayIndex = 0;
			this.updateReplayButtons();
		}
		
		private addReplayData(data: ReplaySwapData){
			this.replayList[this.replayIndex] = data;
			this.replayIndex ++;
			this.replayList.length = this.replayIndex;
			this.updateReplayButtons();
		}
		
		public updateReplayButtons(){
			if(this.replayIndex > 0){
				this.main.elems.replay_first.disabled = false;
				this.main.elems.replay_prev.disabled = false;
				this.main.elems.replay_playback.disabled = false;
			}else{
				this.main.elems.replay_first.disabled = true;
				this.main.elems.replay_prev.disabled = true;
				this.main.elems.replay_playback.disabled = true;
			}
			if(this.replayIndex < this.replayList.length){
				this.main.elems.replay_next.disabled = false;
				this.main.elems.replay_last.disabled = false;
				this.main.elems.replay_play.disabled = false;
			}else{
				this.main.elems.replay_next.disabled = true;
				this.main.elems.replay_last.disabled = true;
				this.main.elems.replay_play.disabled = true;
			}
			
			if(this.replayPlaying === "stop"){
				this.main.elems.replay_stop.disabled = true;
			}else if(this.replayPlaying === "play"){
				this.main.elems.replay_stop.disabled = false;
				this.main.elems.replay_play.disabled = true;
			}else{
				this.main.elems.replay_stop.disabled = false;
				this.main.elems.replay_playback.disabled = true;
			}
			
			Dom.setText(this.main.elems.replay_index, this.replayIndex.toString());
			Dom.setText(this.main.elems.replay_length1, this.replayList.length.toString());
			Dom.setText(this.main.elems.replay_length2, this.replayIndex.toString());
		}
		
		public replayFirst(){
			if(!this.moving()){
				while(this.replayIndex > 0){
					this.replayIndex --;
					this.simpleApplyReplay(true, false);
				}
				this.updateReplayButtons();
			}
		}
		
		public replayPrev(){
			if(!this.moving() && this.replayIndex > 0){
				this.replayIndex --;
				this.simpleApplyReplay(false, false);
				this.updateReplayButtons();
				return true;
			}else{
				return false;
			}
		}
		
		public replayNext(){
			if(!this.moving() && this.replayIndex < this.replayList.length){
				this.simpleApplyReplay(false);
				this.replayIndex ++;
				this.updateReplayButtons();
				return true;
			}else{
				return false;
			}
		}
		
		public replayLast(){
			if(!this.moving()){
				while(this.replayIndex < this.replayList.length){
					this.simpleApplyReplay(true);
					this.replayIndex ++;
				}
				this.updateReplayButtons();
			}
		}
		
		private replayPlaying: "stop" | "play" | "playback" = "stop";
		
		public replayStop(){
			if(this.replayPlaying !== "stop"){
				this.replayPlaying = "stop";
				this.updateReplayButtons();
			}
		}
		public replayPlayback(){
			if(this.replayPlaying !== "playback"){
				if(this.moving()){
					this.replayPlaying = "playback";
				}else if(this.replayPrev()){
					this.replayPlaying = "playback";
					this.updateReplayButtons();
				}
			}
		}
		public replayPlay(){
			if(this.replayPlaying !== "play"){
				if(this.moving()){
					this.replayPlaying = "play";
				}else if(this.replayNext()){
					this.replayPlaying = "play";
					this.updateReplayButtons();
				}
			}
		}
		public replayToJSON(){
			const tiles: number[] = [];
			const rotations: number[] = [];
			const flips: boolean[] = [];
			let flipRotate = false;
			for(const entry of this.replayStart){
				tiles.push(entry.n);
				rotations.push(entry.rotate);
				flips.push(entry.flip);
				if(entry.rotate !== 0 || entry.flip){
					flipRotate = true;
				}
			}
			
			const log: ReplayLogEntry[] = [];
			for(const entry of this.replayList){
				if(entry.mode !== "slide"){
					log.push([this.allSquares[entry.i].n, this.allSquares[entry.j].n, entry.mode]);
				}else{
					log.push([this.allSquares[entry.i].n, this.allSquares[entry.j].n]);
				}
			}
			let result: { game: object; tiles: number[]; log: ReplayLogEntry[]; rotations?: undefined | number[]; flips?: undefined | boolean[], double?: true | undefined };
			if(flipRotate){
				result = { game: this.getShapeAndSize(), tiles, rotations, flips, log };
			}else{
				result = { game: this.getShapeAndSize(), tiles, log };
			}
			if(this.double){
				result.double = true;
			}
			return result;
		}
		
		protected abstract getShapeAndSize(): object;
		
		protected abstract readonly min: Readonly<Vector>;
		protected abstract readonly max: Readonly<Vector>;
		
		public readonly spec = {
			menu_size: true,
			menu_width_height: true,
			menu_japan_area: false,
			menu_load_another: false,
			menu_double_tiles: true,
			menu_random_extra: true,
			use_special_move_mode: true,
			use_tts_table: true,
		};
	}
	type ReplayLogEntry = [number, number, ("swap" | "rotate_l" | "rotate_r" | "flip")?];
	
	export class Main{
		public readonly canvas = Dom.getCanvas("canvas");
		public readonly elems = Dom.
			collect(HTMLInputElement, "reset", "show16", "only16", "noshow", "shuffle", "solvable", "unsolvable", "random", "anarchy", "torus", "double", "slide", "rotate", "flip", "swap", "single", "group", "show_connections", "load_another", "svg_filename", "replay_reset", "replay_save", "replay_play", "replay_playback", "replay_stop", "replay_load", "replay_first", "replay_prev", "replay_next", "replay_last", "replay_filename").
			collect(HTMLSelectElement, "speed", "width", "height", "shape", "japan_area").
			collect(HTMLElement, "table", "tts", "x", "y", "xy", "span16_1", "span16_2", "span14", "game_toggle_menu", "game_top", "game_info", "game_toggle_table", "game_info_frame_menu", "game_info_frame_table", "menu_double_tiles", "replay_index", "replay_length1", "replay_length2", "game_toggle_replay").table;
		public readonly styles = getStyleTable(
			"color_vacant_back", "color_vacant_front",
			"color_cursor_back", "color_cursor_front",
			"color_correct_back", "color_correct_front",
			"color_tile_back", "color_tile_front",
			"color_text", "color_back1", "color_back2", "color_back3", "color_back4", "color_back5",
		);
		public readonly backColors = [this.styles.color_back1, this.styles.color_back2, this.styles.color_back3, this.styles.color_back4];
		public readonly context = this.canvas.context;
		
//		private vx: number;
//		private vy: number;
		
		private game: Game;

		private static readonly DummySVGSource = '<svg version="1.1" width="500" height="500" xmlns="http://www.w3.org/2000/svg"><g><path d="M 100,100 100,200 200,200 200,100 Z"/><text x="150" y="150">これは</text></g><g><path d="M 200,100 200,200 300,200 300,100 Z"/><text x="250" y="150">ダミーデータ</text></g><g><path d="M 300,100 300,200 400,200 400,100 Z"/><text x="350" y="150">です。</text></g><g><path d="M 100,200 100,300 200,300 200,200 Z"/><text x="150" y="250">「別のファイルを</text></g><g><path d="M 200,200 200,300 300,300 300,200 Z"/><text x="250" y="250">読み込み」</text></g><g><path d="M 300,200 300,300 400,300 400,200 Z"/><text x="350" y="250">を押して、</text></g><g><path d="M 100,300 100,400 200,400 200,300 Z"/><text x="150" y="350">SVGファイルを</text></g><g><path d="M 200,300 200,400 300,400 300,300 Z"/><text x="250" y="350">選んで下さい</text></g><g><path d="M 300,300 300,400 400,400 400,300 Z"/><text x="350" y="350">。</text></g></svg>';
		private static readonly DummySVGData = {
			tiles: [
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "これは", center: Vector.construct(160, 160)}, center: Vector.construct(160, 160)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "ダミーデータ", center: Vector.construct(250, 160)}, center: Vector.construct(250, 160)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "です。", center: Vector.construct(340, 160)}, center: Vector.construct(340, 160)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "「別のファイルを", center: Vector.construct(160, 250)}, center: Vector.construct(160, 250)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "読み込む」を", center: Vector.construct(250, 250)}, center: Vector.construct(250, 250)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "クリックして", center: Vector.construct(340, 250)}, center: Vector.construct(340, 250)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "ファイルを", center: Vector.construct(160, 340)}, center: Vector.construct(160, 340)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "読み込んで下さい", center: Vector.construct(250, 340)}, center: Vector.construct(250, 340)},
				{polygon: [Vector.construct(-45, -45), Vector.construct(45, -45), Vector.construct(45, 45), Vector.construct(-45, 45)], text: {value: "。", center: Vector.construct(340, 340)}, center: Vector.construct(340, 340)},
			],
			min: Vector.construct(100, 100),
			max: Vector.construct(400, 400),
			graph: [
				[{index: 1, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 3, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 0, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 2, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 4, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 1, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 5, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 0, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 4, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 6, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 1, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 3, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 5, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 7, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 2, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 4, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 8, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 3, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 7, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 4, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 6, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 8, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
				[{index: 5, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}, {index: 7, flipRotation: {scale: Vector.construct(1, 1), rotation: 0}}],
			],
			colors: [1,0],
		};
		
		private setSelectedOption(select: HTMLSelectElement, value: string): boolean{
			const options = select.getElementsByTagName("option")
			for(let i = 0; i < options.length; i ++){
				const option = options[i];
				if(option instanceof HTMLOptionElement && option.value === value){
					option.selected = true;
					return true;
				}
			}
			return false;
		}
		private dummySVG: TileDataRaw[];
		private constructor(){
			this.elems.reset.disabled = true;
			
			const hash = window.location.hash;
			if(hash.length > 0){
				const args = hash.substring(1).split("-");
				if(args.length > 0){
					let optionCount = 1;
					const shape = args[0];
					if(!this.setSelectedOption(this.elems.shape, shape)){
						this.showError("未対応のパズルがURLで指定されていましたので無視しました");
					}else{
						if(args.length > 1){
							if(shape === "japan"){
								if(!this.setSelectedOption(this.elems.japan_area, args[1])){
									this.showError("未対応の日本の地方名がURLで指定されていましたので無視しました");
								}
								optionCount = 2;
							}else if(shape === "square"){
								const size = args[1].split("x");
								if(size.length !== 2){
									this.showError("正しくないフォーマットのサイズがURLで指定されていましたので無視しました");
								}else{
									if(!this.setSelectedOption(this.elems.width, size[0])){
										this.showError("未対応のサイズがURLで指定されていましたので無視しました");
									}
									if(!this.setSelectedOption(this.elems.height, size[1])){
										this.showError("未対応のサイズがURLで指定されていましたので無視しました");
									}
								}
								optionCount = 2;
							}else if(shape === "triangle" || shape === "hexagon"){
								if(!this.setSelectedOption(this.elems.height, args[1])){
									this.showError("未対応のサイズがURLで指定されていましたので無視しました");
								}
								optionCount = 2;
							}
						}
					}
					if(args.length !== optionCount){
						this.showError("無効な数のオプションがURLで指定されていましたので無視しました");
					}
				}
			}
			
			// svgモードはロードに時間が掛かったり、初期化に失敗する恐れがあるので、空白を避けるため一旦ダミーデータで初期化しておく
			if(this.elems.shape.value !== "square" && this.elems.shape.value !== "triangle" && this.elems.shape.value !== "hexagon"){
				this.setGame(new GameSVG(this, { filename: "dummy.svg", source: Main.DummySVGSource }, Main.DummySVGData, "#svg", 1, true), false);
				this.elems.svg_filename.value = "dummy.svg";
			}
			
			// SVGデータのロードを仕込んでおく
			for(const name of ["manji_tsunagi", "manji_tsunagi_skewed", "spectre", "pentagon", "japan"]){
				try{
					this.svgData.set(name, this.readSVGData(Lib.waitForGet(`${name}.svg`)));
				}catch(e){
					this.showError(`ダウンロードエラー: ${e.message}`);
				}
			}
			Dom.addEventListener(this.elems.shape, "change", ()=> {
				this.makeNewPuzzle();
			});
			Dom.addEventListener(this.elems.japan_area, "change", ()=> {
				this.makeNewPuzzle();
			});
			
			Dom.addEventListener(this.canvas.canvas, "pointermove", (event)=> this.game.pointermove(event));
			Dom.addEventListener(this.canvas.canvas, "pointerout", ()=> this.game.pointerout());
			Dom.addEventListener(this.canvas.canvas, "pointerup", ()=> this.game.click());
			Dom.addEventListener(this.elems.reset, "click", this.makeNewPuzzle);
			Dom.addEventListener(this.elems.load_another, "click", this.loadAnotherSVG);
			
			Dom.addEventListener(this.elems.replay_reset, "click", ()=> this.game.replayReset());
			Dom.addEventListener(this.elems.replay_save, "click", this.replaySave);
			Dom.addEventListener(this.elems.replay_load, "click", this.replayLoad);
			Dom.addEventListener(this.elems.replay_play, "click", ()=> this.game.replayPlay());
			Dom.addEventListener(this.elems.replay_playback, "click", ()=> this.game.replayPlayback());
			Dom.addEventListener(this.elems.replay_stop, "click", ()=> this.game.replayStop());
			
			Dom.addEventListener(this.elems.replay_first, "click", ()=> this.game.replayFirst());
			Dom.addEventListener(this.elems.replay_prev, "click", ()=> this.game.replayPrev());
			Dom.addEventListener(this.elems.replay_next, "click", ()=> this.game.replayNext());
			Dom.addEventListener(this.elems.replay_last, "click", ()=> this.game.replayLast());
			
			Dom.addEventListener(this.elems.game_toggle_menu, "click", (event)=> {
				event.preventDefault();
				event.stopPropagation();
				if(Dom.hasClass(this.elems.game_top, "hide_make_menu")){
					Dom.removeClass(this.elems.game_top, "hide_make_menu");
				}else{
					Dom.appendClass(this.elems.game_top, "hide_make_menu");
				}
				this.game.draw();
			});
			Dom.addEventListener(this.elems.game_toggle_replay, "click", (event)=> {
				event.preventDefault();
				event.stopPropagation();
				if(Dom.hasClass(this.elems.game_top, "hide_menu_replay")){
					Dom.removeClass(this.elems.game_top, "hide_menu_replay");
				}else{
					Dom.appendClass(this.elems.game_top, "hide_menu_replay");
				}
				this.game.draw();
			});
			
			Dom.addEventListener(this.elems.game_toggle_table, "click", (event)=> {
				event.preventDefault();
				event.stopPropagation();
				Dom.remove(this.elems.game_info);
				if(Dom.hasClass(this.elems.game_top, "show_table")){
					Dom.removeClass(this.elems.game_top, "show_table");
					Dom.append(this.elems.game_info_frame_menu, this.elems.game_info);
				}else{
					Dom.appendClass(this.elems.game_top, "show_table");
					Dom.append(this.elems.game_info_frame_table, this.elems.game_info);
				}
				this.game.draw();
			});
			
			Dom.addEventListener(this.elems.swap, "change", ()=> { this.game.selectedForSwap = null; });
			
			if(this.elems.shape.value !== "svg"){
				this.makeNewPuzzle();
			}
			setInterval(()=> this.game.draw(), 33);
			this.elems.reset.disabled = false;
		}
		
		private setClass(className: string, flag: boolean){
			if(flag){
				Dom.appendClass(this.elems.game_top, className);
			}else{
				Dom.removeClass(this.elems.game_top, className);
			}
		}
		private setGame(game: Game, shuffle: boolean){
			if(game.hash === ""){
				window.history.pushState(null, '', window.location.href.split('#')[0]);
			}else{
				window.location.hash = game.hash;
			}
			this.game = game;
			this.game.shuffle(shuffle);
			this.game.replayReset();
			Dom.setText(this.elems.span16_1, this.game.vacantTileText);
			Dom.setText(this.elems.span16_2, this.game.vacantTileText);
			Dom.setText(this.elems.span14, (this.game.fieldSquares.length - 2).toString());
			this.game.updateTable();
			this.updateMenu();
		}
		
		private updateMenu(){
			this.setClass("hide_menu_size", !this.game.spec.menu_size);
			this.setClass("hide_menu_width_height", !this.game.spec.menu_width_height);
			this.setClass("hide_menu_japan_area", !this.game.spec.menu_japan_area);
			this.setClass("hide_menu_load_another", !this.game.spec.menu_load_another);
			this.setClass("hide_menu_double_tiles", !this.game.spec.menu_double_tiles);
			this.setClass("hide_menu_random_extra", !this.game.spec.menu_random_extra);
			
			if(!this.game.spec.menu_random_extra){
				if(this.elems.unsolvable.checked || this.elems.anarchy.checked){
					this.elems.solvable.checked = true;
				}
			}
			
			this.elems.shape.disabled = false;
			this.elems.japan_area.disabled = false;
			this.elems.reset.disabled = false;
			if(this.game.spec.use_special_move_mode){
				Dom.removeClass(this.elems.game_top, "hide_special_move_mode");
			}else{
				Dom.appendClass(this.elems.game_top, "hide_special_move_mode");
				if(this.elems.rotate.checked){
					this.elems.slide.checked = true;
				}
			}
			if(Dom.hasClass(this.elems.game_top, "show_table")){
				Dom.removeClass(this.elems.game_top, "show_table");
				Dom.remove(this.elems.game_info);
				Dom.append(this.elems.game_info_frame_menu, this.elems.game_info);
			}
		}
		
		private readonly showError = initializeErrorPanel();
		
		private async readSVGData(svg: Promise<string>): Promise<SVGData | string>{
			return readSVGData(await svg);
		}
		
		private svgData = new Map<string, Promise<SVGData | string>>();
		
		private width: number = 4;
		private height: number = 4;
		private size: number = 30;
		private marginH: number = 0;
		private marginV: number = 0;
		private svgCache: { filename: string, source: string, data: SVGData } | undefined = undefined;
		private making = false;
		
		private async replaceGame(func: ()=> Promise<Game | undefined>){
			if(this.making){
				return;
			}
			this.making = true;
			this.elems.shape.disabled = true;
			this.elems.japan_area.disabled = true;
			this.elems.reset.disabled = true;
			this.elems.load_another.disabled = true;
			let newGame: Game | undefined = undefined;
			try{
				newGame = await func();
			}finally{
				let shuffle = this.elems.shuffle.checked;
				if(newGame === undefined){
					newGame = new GameSVG(this, { filename: "dummy.svg", source: Main.DummySVGSource }, Main.DummySVGData, "#svg", 1, true)
					shuffle = false;
				}
				this.setGame(newGame, shuffle);
				this.elems.shape.disabled = false;
				this.elems.japan_area.disabled = false;
				this.elems.reset.disabled = false;
				this.elems.load_another.disabled = false;
				this.making = false;
			}
		}
		
		private readonly makeNewPuzzle = async ()=> {
			await this.replaceGame(async ()=> {
				if(this.elems.shape.value === "svg"){
					if(this.svgCache === undefined){
						if(!await this.loadSVG()){
							return undefined;
						}
					}
					if(this.svgCache !== undefined){
						return new GameSVG(this, { filename: this.svgCache.filename, source: this.svgCache.source }, this.svgCache.data, "#svg", 1, true);
					}else{
						return undefined;
					}
				}else{
					return await this.createNewPuzzle(this.elems.shape.value, this.elems.width.value, this.elems.height.value, this.elems.japan_area.value, this.elems.double.checked);
				}
			});
		};

		private async createNewPuzzle(shape: string, width: string, height: string, japan_area: string, double: boolean): Promise<Game | undefined>{
			let newGame: Game;
			if(shape === "triangle"){
				newGame = new GameTriangle(this, parseInt(height), double);
			}else if(shape === "square"){
				newGame = new GameSquare(this, parseInt(width), parseInt(height), double);
			}else if(shape === "hexagon"){
				newGame = new GameHexagon(this, parseInt(height), double);
			}else{
				const loader = this.svgData.get(shape);
				if(loader !== null && loader !== undefined){
					const data = await loader;
					if(typeof(data) === "string"){
						this.showError("内部エラー: データが見つかりません");
						return undefined;
					}else{
						if(shape === "japan"){
							newGame = new GameJapan(this, data, japan_area);
						}else{
							newGame = new GameSVG(this, { name: shape }, data, `#${shape}`);
						}
					}
				}else{
					this.showError("内部エラー: データが見つかりません");
					return undefined;
				}
			}
			return newGame;
		}
		
		private async loadSVG(): Promise<boolean>{
			try{
				const svg = await loadFile();
				if(svg !== false){
					this.elems.svg_filename.value = svg.filename;
					const data = readSVGData(svg.content);
					if(typeof(data) === "string"){
						this.showError(data);
					}else{
						this.svgCache = { filename: svg.filename, source: svg.content, data };
						return true;
					}
				}
			}catch(e){
				this.showError(e.toString());
			}
			return false;
		};
		
		private readonly loadAnotherSVG = async()=> {
			if(await this.loadSVG()){
				if(this.svgCache !== undefined){
					this.game = new GameSVG(this, { filename: this.svgCache.filename, source: this.svgCache.source }, this.svgCache.data, "#svg");
					this.game.shuffle(this.elems.shuffle.checked);
					this.game.replayReset();
					Dom.setText(this.elems.span16_1, this.game.vacantTileText);
					Dom.setText(this.elems.span16_2, this.game.vacantTileText);
					Dom.setText(this.elems.span14, (this.game.fieldSquares.length - 2).toString());
					this.game.updateTable();
				}
			}
		};
		
		private readonly replaySave = ()=> {
			const json = this.game.replayToJSON();
			
			const blob = new Blob([JSON.stringify(json)], { type: "text/json" });
			const url = URL.createObjectURL(blob);
			const filename = this.elems.replay_filename.value !== "" ? this.elems.replay_filename.value : "replay.json";
			const a = Dom.elem("a", { href: url, download: filename, style: { display: "none" } });
			Dom.append(document.body, a);
			a.click();
			Dom.remove(a);
		};
		
		private tryGetValue<T extends string>(data: object, name: T): unknown{
			if(name in data){
				return (data as any)[name];
			}else{
				return undefined;
			}
		}
		
		private getValue<T extends string>(data: object, name: T, errors: string[]): unknown{
			if(name in data){
				return (data as any)[name];
			}else{
				errors.push(`"${name}"のキーが見つかりません`);
				return undefined;
			}
		}

		private getArray<T extends string>(data: object, name: T, errors: string[]): unknown[] | undefined{
			const array = this.getValue(data, name, errors);
			if(array !== null && array !== undefined && Array.isArray(array)){
				return array;
			}else{
				return undefined;
			}
		}

		private getString(data: object, name: string, errors: string[]): string | undefined{
			const value = this.getValue(data, name, errors);
			if(value === undefined){
				return undefined;
			}else if(typeof(value) === "string"){
				return value;
			}else{
				errors.push(`"${name}"の値が不正です。文字列である必要があります`);
				return undefined;
			}
		}

		private getInteger(data: object, name: string, errors: string[]): number | undefined{
			const value = this.getNumber(data, name, errors);
			if(Number.isInteger(value)){
				return value;
			}else{
				return undefined;
			}
		}

		private getNumber(data: object, name: string, errors: string[]): number | undefined{
			const value = this.getValue(data, name, errors);
			if(value === undefined){
				return undefined;
			}else if(typeof(value) === "number"){
				return value;
			}else{
				errors.push(`"${name}"の値が不正です。数値である必要があります`);
				return undefined;
			}
		}

		private checkAndSetSelectedOption(select: HTMLSelectElement, data: object, name: string, errors: string[], setFunctions: (()=> void)[]): string{
			const value = this.getString(data, name, errors);
			if(value !== undefined){
				const options = select.getElementsByTagName("option")
				for(let i = 0; i < options.length; i ++){
					const option = options[i];
					if(option instanceof HTMLOptionElement && option.value === value){
						setFunctions.push(()=> option.selected = true);
						return value;
					}
				}
				errors.push(`"${name}"の値"${value}"が不正です`);
			}
			return "";
		}
		
		private async checkAndLoadReplayLog(data: unknown): Promise<void>{
			const setFunctions: (()=> void)[] = [];
			const errors: string[] = [];
			let newGame: Game | undefined = undefined;
			if(data === null || typeof(data) !== "object"){
				errors.push("JSONデータとして読み込めませんでした");
			}else{
				let shape = this.elems.shape.value;
				let width = this.elems.width.value;
				let height = this.elems.height.value;
				let japan_area = this.elems.japan_area.value;
				let double = this.elems.double.checked;
				let svgData: { filename: string, source: string } | undefined = undefined;
				const game = this.getValue(data, "game", errors);
				if(game !== undefined){
					if(game !== null && typeof(game) === "object"){
						const shapeRaw = this.getString(game, "shape", errors);
						if(shapeRaw === "svg"){
							const filename = this.getString(game, "filename", errors);
							const source = this.getString(game, "source", errors);
							if(source !== undefined && filename !== undefined){
								svgData = { source, filename };
							}else{
								errors.push("SVGファイルの元データが含まれていません");
							}
							shape = "svg";
						}else if(shapeRaw === "triangle" || shapeRaw === "square" || shapeRaw === "hexagon"){
							if(shapeRaw === "square"){
								width = this.checkAndSetSelectedOption(this.elems.width, game, "width", errors, setFunctions);
								height = this.checkAndSetSelectedOption(this.elems.height, game, "height", errors, setFunctions);
							}else if(shapeRaw === "hexagon" || shapeRaw === "triangle"){
								height = this.checkAndSetSelectedOption(this.elems.height, game, "height", errors, setFunctions);
							}
							const d = this.tryGetValue(game, "double");
							if(d === true || d === false || d === undefined){
								double = d === undefined ? false : d;
								setFunctions.push(()=> this.elems.double.checked = double);
							}else{
								errors.push(`"double"の値が不正です`);
							}
							shape = shapeRaw;
						}else if(shapeRaw === "pentagon" || shapeRaw === "manji_tsunagi" || shapeRaw === "manji_tsunagi_skewed" || shapeRaw === "spectre"){
							shape = shapeRaw;
						}else if(shapeRaw === "japan"){
							shape = "japan";
							japan_area = this.checkAndSetSelectedOption(this.elems.japan_area, game, "area", errors, setFunctions);
						}else if(typeof(shapeRaw) === "string"){
							errors.push(`"shape"の値として"${shapeRaw}"は対応していません`);
						}else{
							errors.push(`"shape"の値が不正です`);
						}
					}else{
						errors.push("\"game\"の値が不正です");
					}
					if(errors.length === 0){
						const tiles = this.getArray(data, "tiles", errors);
						const log = this.getArray(data, "log", errors);
						if(tiles !== undefined && log !== undefined){
							if(shape === "svg"){
								if(svgData !== undefined){
									const data = readSVGData(svgData.source);
									if(typeof(data) === "string"){
										errors.push(data);
									}else{
										newGame = new GameSVG(this, svgData, data, "#svg");
									}
								}
							}else{
								newGame = await this.createNewPuzzle(shape, width, height, japan_area, double);
							}
							if(newGame === undefined){
								errors.push("パズルを作成できませんでした");
							}else{
								const fields = newGame.fieldSquares;
								const values: number[] = [];
								const s = new Set<number>();
								for(const v of tiles){
									if(typeof(v) !== "number" || !Number.isInteger(v)){
										errors.push("\"tiles\"の値に整数値以外が混ざっているようです");
										break;
									}
									if(s.has(v)){
										errors.push(`同じタイル番号"${v}"が2回以上出現しています`);
										break;
									}
									if(v < 1 || v > fields.length){
										errors.push(`存在しないタイルの番号"${v}"が含まれています`);
										break;
									}
									s.add(v);
									values.push(v - 1);
								}
								const rotationsRaw = this.tryGetValue(data, "rotations");
								const flipsRaw = this.tryGetValue(data, "flips");
								const rotations: number[] = [];
								const flips: boolean[] = [];
								if(rotationsRaw !== undefined){
									if(newGame.rotationsAll === undefined){
										errors.push("回転できないタイルに対して\"rotations\"の設定があります");
									}else if(!Array.isArray(rotationsRaw) || rotationsRaw.length !== fields.length){
										errors.push("\"rotations\"の値が不正です");
									}else{
										for(const r of rotationsRaw){
											if(!Number.isInteger(r)){
												errors.push("\"rotations\"の値に整数値以外が混ざっているようです");
												break;
											}
											if(r < 0 || r >= newGame.rotationsAll.length){
												errors.push("\"rotations\"の値に存在しない回転方向が含まれています");
												break;
											}
											rotations.push(r);
										}
									}
								}else{
									for(let i = 0; i < fields.length; i ++){
										rotations.push(0);
									}
								}
								if(flipsRaw !== undefined){
									if(!Array.isArray(flipsRaw) || flipsRaw.length !== fields.length){
										errors.push("\"flips\"の値が不正です");
									}else{
										for(const f of flipsRaw){
											if(f !== true && f !== false){
												errors.push("\"flips\"の値にtrue、false以外が混ざっています");
												break;
											}
											flips.push(f);
										}
									}
								}else{
									for(let i = 0; i < fields.length; i ++){
										flips.push(false);
									}
								}
								if(errors.length === 0){
									newGame.shuffle(false);
									if(values.length !== fields.length){
										errors.push("タイルの数が一致しません");
									}else{
										// 手抜きのO(n^2)
										for(const [i, v] of Lib.enumerate(values)){
											for(let j = i; j < fields.length; j ++){
												if(fields[j].t.index === v){
													if(i != j){
														newGame.simpleSwap(fields[i], fields[j]);
													}
													break;
												}
											}
										}
										for(const [i, f] of Lib.enumerate(fields)){
											f.t.state.rotate = rotations[i];
											f.t.state.flip = flips[i];
										}
									}
								}
								if(errors.length === 0){
									newGame.replayReset();
								}
								for(const entry of log){
									if(entry === null || !Array.isArray(entry) || (entry.length !== 2 && entry.length !== 3)){
										errors.push("\"log\"が不正な値を含んでいます");
										break;
									}
									const i0 = entry[0];
									const j0 = entry[1];
									const mode = entry.length === 3 ? entry[2] : "slide";
									if(typeof(i0) !== "number" || typeof(j0) !== "number"){
										errors.push(`"log"の入れ替えるタイルの番号に不正な値が含まれています`);
										break;
									}else if(mode !== "swap" && mode !== "slide" && mode !== "flip" && mode !== "rotate_l" && mode !== "rotate_r"){
										errors.push(`"log"の"mode"として不正な値が含まれています`);
										break;
									}else if(i0 < 1 || i0 > newGame.fieldSquares.length || j0 < 1 || j0 > newGame.fieldSquares.length){
										errors.push(`"log"に存在しないタイルの番号が含まれています`);
										break;
									}else{
										const i = newGame.fieldSquares[i0 - 1].index;
										const j = newGame.fieldSquares[j0 - 1].index;
										if(mode === "swap"){
											newGame.replayList.push({ i, j, mode });
										}else{
											let found = false;
											for(const line of newGame.lines){
												const indexI = line.indexOf(i);
												const indexJ = line.indexOf(j);
												if(indexI !== -1 && indexJ !== -1){
													if(indexI + 1 === indexJ || indexI === indexJ + 1){
														newGame.replayList.push({ i, j, mode });
													}else if(indexI === 1 && indexJ === line.length - 2){
														newGame.replayList.push({ i, j, mode, torus: { i: line[0], j: line[line.length - 1] } });
													}else if(indexI === line.length - 2 && indexJ === 1){
														newGame.replayList.push({ i, j, mode, torus: { i: line[line.length - 1], j: line[0] } });
													}
													found = true;
													break;
												}
											}
											if(!found){
												errors.push("\"log\"に入れ替え不可能なタイルの組が含まれています");
												break;
											}
										}
									}
								}
							}
						}
					}
				}
			}
			if(errors.length > 0 || newGame === undefined){
				for(const error of errors){
					this.showError(error);
				}
			}else{
				for(const func of setFunctions){
					func();
				}
				newGame.updateReplayButtons();
				this.game = newGame;
			}
		}
		
		private readonly replayLoad = async ()=> {
			try{
				const json = await loadFile();
				if(json !== false){
					const data: unknown = JSON.parse(json.content);
					this.checkAndLoadReplayLog(data);
//					await this.makeNewPuzzle();
				}
			}catch(e){
				this.showError(e.toString());
			}
		};
		
		public static initialize(){
			new Main();
		}
	}
	function calcPos(t: number) {
		if (t < 0.5){
			return t * t * 2;
		}else{
			t = 1.0 - t;
			return 1.0 - t * t * 2;
		}
	}
}