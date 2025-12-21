/// <reference path="./game.ts"/>

namespace UltimateSlide{
    const sin60 = Math.sin(Math.PI / 3);
	const cos30 = Math.cos(Math.PI / 6);
	
	const SHRINK_WIDTH = 1;
	
	type Field = {
		readonly polygon: Vector[];
		readonly tile: Vector[];
		readonly center: Vector;
		readonly text: TileTextData | null;
	};

	function normalize(x: number, y: number){
		const d = x * x + y * y;
		if(d < 0.001){
			return {x: 0, y: 0};
		}
		const l = Math.sqrt(d);
		return {x: x / l, y: y / l};
	}

	class PointTable{
		public readonly table = new Map<string, Vector & {i: number}>();
		public constructor(private readonly margin: number){

		}
		public get(x: number, y: number): Vector & {i: number}{
			const ix = Math.round(x / this.margin);
			const iy = Math.round(y / this.margin);
			for(let i = -1; i <= 1; i ++){
				for(let j = -1; j <= 1; j ++){
					const s = `${ix + i},${iy + j}`;
					const r = this.table.get(s);
					if(r !== undefined){
						return r;
					}
				}
			}
			const s = `${ix},${iy}`;
			const r = {x, y, i: this.table.size};
			this.table.set(s, r);
			return r;
		}
	}

	type Neighbor = {
		flipRotation: FlipRotationData | null;
		morph: MorphData[];
	}

	export class GameSVG extends Game{
		public readonly rotationsValid = [0, 2, 4];
		public readonly rotationsAll = [0, 1, 2, 3, 4, 5];
		private readonly edgeLength: number;

		private readonly fields: Field[] = [];
		private readonly svgNeighborTable: Map<number, Neighbor>[] = [];
		protected readonly min: Vector;
		protected readonly max: Vector;
		protected fontStyle = "bold 10px sans-serif";
		protected readonly margin = Vector.construct(10, 10);
		public readonly shape: string;
		public constructor(main: Main, private readonly shapeData: { name: string } | { filename: string, source: string }, data: SVGData, hash: string, shrinkWidth: number = SHRINK_WIDTH, load_another_button: boolean = false){
			super(main, false, hash);
			if("name" in shapeData){
				this.shape = shapeData["name"];
			}else{
				this.shape = "svg";
			}
			this.spec.menu_size = false;
			this.spec.menu_load_another = load_another_button;
			this.spec.use_special_move_mode = false;
			this.spec.menu_double_tiles = false;
			this.spec.menu_random_extra = false;
			this.spec.use_tts_table = false,
			this.min = Vector.sub(data.min, this.margin);
			this.max = Vector.add(data.max, this.margin);

			for(const tile of data.tiles){
				this.fields.push({ polygon: tile.polygon, tile: shrinkPolygon(tile.polygon, shrinkWidth), center: tile.center, text: tile.text });
			}
			
			this.radius = 100 * cos30 * 2 / 3;
			
			for(const [i, field] of Lib.enumerate(this.fields)){
				this.makeSquare(true, 0, 0, field.center.x, field.center.y, data.colors !== null ? data.colors[i] : 0, field.text);
			}
			
			for(const tile of this.fields){
				this.morphPolygonData.push(calculateMorphPolygonData(tile.tile));
			}
			
			for(const [p1, l1] of Lib.enumerate(data.graph)){
				const map = new Map<number, Neighbor>();
				for(const n2 of l1){
					this.addLine([p1, n2.index]);
					map.set(n2.index, { flipRotation: n2.flipRotation, morph: calculateMorphData(this.morphPolygonData[n2.index], this.morphPolygonData[p1]) });
				}
				this.svgNeighborTable.push(map);
			}
			this.initialize();
		}
		private readonly morphPolygonData: MorphPolygonData[] = [];
		
		private reversed(d: Square){
			return false;
		}
		
		public makePolygon(d: Square, v: number, shrink: boolean): Vector[]{
			if(!shrink){
				return this.fields[d.index].polygon;
			}else{
				if(d.t.prev !== undefined && v > 0 && v < 1){
					let neighbor = this.svgNeighborTable[d.index].get(d.t.prev.square.index);
					if(neighbor === undefined){
						neighbor = { flipRotation: checkFlipRotation(this.fields[d.index].tile, this.fields[d.t.prev.square.index].tile), morph: calculateMorphData(this.morphPolygonData[d.t.prev.square.index], this.morphPolygonData[d.index]) };
						this.svgNeighborTable[d.index].set(d.t.prev.square.index, neighbor);
					}
					
					const fr = neighbor.flipRotation;
					const polygon: Vector[] = [];
					if(fr !== null){
						const m = Matrix.mul(Matrix.scale(Vector.add(Vector.mul(fr.scale, v), Vector.mul(Vector.construct(1, 1), 1 - v))), Matrix.rotate(fr.rotation * v));
						const c = Math.cos(fr.rotation * v);
						const s = Math.sin(fr.rotation * v);
						for(const p of this.fields[d.index].tile){
							polygon.push(Matrix.transform(m, p));
						}
					}else{
						for(const m of neighbor.morph){
							polygon.push(Vector.add(Vector.mul(m.point1, v), Vector.mul(m.point2, 1 - v)));
						}
					}
					return polygon;
				}
				return this.fields[d.index].tile;
			}
		}
		
		protected isIn(s: Square, pos: Vector): boolean{
			return isIn(this.fields[s.index].polygon, Vector.sub(pos, s.position));
		}
		
		public applyFlipRotate(d: Square, p: Square){
		}
		
		public fixFlipRotate(d: Square, x: number, y: number): void {
			const dx = x - d.ix;
			const dy = y - d.iy;
			d.t.state.flip = Math.abs(dx) % 2 !== Math.abs(dy) % 2;
			let m = dx % 6;
			if(m < 0){
				m += 6;
			}
			if(Math.abs(dy) % 2 === 1){
				m = (m + 3) % 6;
			}
			if(Math.abs(x + y) % 2 === 0){
				m = (6 - m) % 6;
			}
			const r = [0, 5, 2, 3, 4, 1][m];
			d.t.state.rotate = r;
		}

		protected getShapeAndSize(){
			if("name" in this.shapeData){
				return {
					shape: this.shapeData.name,
				};
			}else{
				return {
					shape: "svg",
					filename: this.shapeData.filename,
					source: this.shapeData.source,
				};
			}
		}
	}

}