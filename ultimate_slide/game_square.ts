/// <reference path="./game.ts"/>

namespace UltimateSlide{
    export class GameSquare extends Game{
		public readonly rotationsValid = [0, 2];
		public readonly rotationsAll = [0, 1, 2, 3];
		private readonly edgeLengthHalf: number = 15;
		protected readonly min: Vector;
		protected readonly max: Vector;
		private readonly margin = Vector.construct(10, 10);
		public readonly shape = "square";
		public constructor(main: Main, private readonly width: number, private readonly height: number, double: boolean){
			super(main, double, width === 4 && height === 4 ? "" : `#square-${width}x${height}`);
			this.radius = this.edgeLengthHalf * Math.sqrt(2);
			this.min = Vector.sub(Vector.construct(0, 0), this.margin);
			this.max = Vector.add(Vector.construct(this.edgeLengthHalf * 2 * this.width, this.edgeLengthHalf * 2 * this.height), this.margin);

			{
				const grid: number[][] = [];
				for(let y = -1; y <= this.height; y ++){
					const l: number[] = [];
					const c = Math.abs((y - this.height + 1));
					const line: number[] = [];
					for(let x = -1; x <= this.width; x ++){
						const isSquare = x >= 0 && x < this.width && y >= 0 && y < this.height;
						const i = this.allSquares.length;

						line.push(i);
						l.push(i);
						this.makeSquare(isSquare, x + 1, y + 1,
							x * this.edgeLengthHalf * 2 + this.edgeLengthHalf,
							y * this.edgeLengthHalf * 2 + this.edgeLengthHalf,
							(x + y) % 2
						);
					}
					grid.push(l);
					if(y >= 0 && y < this.height){
						this.addLine(line);
					}
				}
				
				{
					for(let x = 0; x < this.width + 2; x ++){
						const line: number[] = [];
						for(const l of grid){
							line.push(l[x]);
						}
						this.addLine(line);
					}
				}

			}
			this.initialize();
		}

		public makePolygon(d: Square, v: number, shrink: boolean): Vector[]{
			const r = this.edgeLengthHalf - (shrink ? SHRINK_WIDTH / 2 : 0);
			return [
				{ x: -r, y: -r},
				{ x: r, y: -r},
				{ x: r, y: r},
				{ x: -r, y: r},
			];
		}

		public applyFlipRotate(d: Square, p: { ix: number, iy: number }){
			d.t.state.flip = !d.t.state.flip;
			if(d.iy === p.iy){
				if(d.t.state.rotate === 1){
					d.t.state.rotate = 3;
				}else if(d.t.state.rotate === 3){
					d.t.state.rotate = 1;
				}
			}else{
				if(d.t.state.rotate === 0){
					d.t.state.rotate = 2;
				}else if(d.t.state.rotate === 2){
					d.t.state.rotate = 0;
				}
			}
		}
		public fixFlipRotate(d: Square, x: number, y: number): void {
			const dx = Math.abs(x - d.ix);
			const dy = Math.abs(y - d.iy);
			if(this.main.elems.flip.checked){
				d.t.state.flip = (dx + dy) % 2 === 1;
				d.t.state.rotate = dy % 2 === 0 ? 0 : 2;
			}else{
				const r = Math.random() < 0.5;
				if((dx + dy) % 2 === 0){
					if(r){
						d.t.state.rotate = 0;
					}else{
						d.t.state.rotate = 2;
					}
				}else{
					if(r){
						d.t.state.rotate = 1;
					}else{
						d.t.state.rotate = 3;
					}
				}
			}
		}
		
		protected getShapeAndSize(){
			return {
				shape: "square",
				width: this.width.toString(),
				height: this.height.toString(),
			};
		}
	}
}
