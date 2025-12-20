/// <reference path="./game.ts"/>

namespace UltimateSlide{
    const sin60 = Math.sin(Math.PI / 3);
	const cos30 = Math.cos(Math.PI / 6);

	export class GameHexagon extends Game{
		public readonly rotationsValid = [0, 2, 4];
		public readonly rotationsAll = [0, 1, 2, 3, 4, 5];
		private readonly edgeLength: number = 40;
		protected readonly min: Vector;
		protected readonly max: Vector;
		private readonly margin = Vector.construct(10, 10)
		public readonly shape = "hexagon";
		public constructor(main: Main, public readonly size: number, double: boolean){
			super(main, double, size === 4 ? "#hexagon" : `#hexagon-${size}`);
			this.spec.menu_width_height = false;
			const grid: number[][] = [];
			
			this.radius = this.edgeLength * cos30 * 2 / 3;
			
			this.min = Vector.sub(Vector.construct(0, -this.edgeLength * sin60 * 0.25 - (this.size === 1 ? this.edgeLength * 0.75 : 0)), this.margin);
			this.max = Vector.add(Vector.construct(this.edgeLength * (this.size), this.edgeLength * sin60 * (this.size + 0.25) - (this.size === 1 ? this.edgeLength : 0)), this.margin);
			
			for(let y = -1; y < this.size + 2; y ++){
				const l: number[] = [];
				const line: number[] = [];
				const c = Math.abs((y - this.size));
				const w = this.size + 1 - c;
				for(let x = -1; x < w + 1; x ++){
					const isSquare = this.size == 1 ? (y === 0 && x === 0) : (x >= 0 && x < w && y > 0 && (y < this.size || y == this.size && x != 0 && x != w - 1));
					const i = this.allSquares.length;
					l.push(i);
					line.push(i);
					this.makeSquare(isSquare, x + 1, y, (x - y / 2 + (this.size + 1) / 2 - 0.5) * this.edgeLength, (y - 0.5) * this.edgeLength * sin60, (size + (x % 3) + y) % 3);
				}
				this.addLine(line);
				grid.push(l);
			}

			if(grid.length > 2){
				for(let x = -this.size - 1; x < this.size + 2; x ++){
					const line1: number[] = [];
					const line2: number[] = [];
					for(let y = 0; y < grid.length; y ++){
						const l = grid[y];
						if(x >= 0 && x < l.length){
							line1.push(l[x]);
						}
						const i = x + y;
						if(i >= 0 && i < l.length){
							line2.push(l[i]);
						}
					}
					if(line1.length > 1){
						this.addLine(line1);
					}
					if(line2.length > 1){
						this.addLine(line2);
					}
				}
			}			
			this.initialize();
		}
		public makePolygon(d: Square, v: number, shrink: boolean): Vector[]{
			const polygon: Vector[] = [];
			for(let i = 0; i < 6; i ++){
				const r = this.radius - (shrink ? SHRINK_WIDTH / 1.5 : 0);
				
				polygon.push({x: r * Math.sin(Math.PI * i / 3), y: r * Math.cos(Math.PI * i / 3)});
			}

			return polygon;
		}

		public applyFlipRotate(d: Square, p: { ix: number, iy: number }){
			d.t.state.flip = !d.t.state.flip;
			if(d.iy !== p.iy){
				if(d.ix == p.ix){
					d.t.state.rotate = (10 - d.t.state.rotate) % 6;
				}else{
					d.t.state.rotate = (8 - d.t.state.rotate) % 6;
				}
			}else{
				d.t.state.rotate = (6 - d.t.state.rotate) % 6;
			}
		}
		public fixFlipRotate(d: Square, x: number, y: number): void {
			if(this.main.elems.flip.checked){
				d.t.state.flip = random(2) === 0;
			}
			d.t.state.rotate = randomPick(this.rotationsValid);
		}

		protected getShapeAndSize(){
			return {
				shape: "hexagon",
				height: this.size.toString(),
			};
		}
	}

}