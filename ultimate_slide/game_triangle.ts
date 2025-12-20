/// <reference path="./game.ts"/>

namespace UltimateSlide{
    const sin60 = Math.sin(Math.PI / 3);
	const cos30 = Math.cos(Math.PI / 6);

	export class GameTriangle extends Game{
		public readonly rotationsValid = [0, 2, 4];
		public readonly rotationsAll = [0, 1, 2, 3, 4, 5];
		private readonly edgeLength: number = 60;
		protected readonly min: Vector;
		protected readonly max: Vector;
		private readonly margin = Vector.construct(10, 10);
		public readonly shape = "triangle";
		public constructor(main: Main, public readonly size: number, double: boolean){
			super(main, double, size === 4 ? "#triangle" : `#triangle-${size}`);
			this.spec.menu_width_height = false;
			const grid: (undefined | number)[][] = [];
			
			this.radius = this.edgeLength * cos30 * 2 / 3;
			this.min = Vector.sub(Vector.construct(0, 0), this.margin);
			this.max = Vector.add(Vector.construct(this.edgeLength * this.size, this.edgeLength * cos30 * this.size), this.margin);
			
			for(let y = -1; y < this.size + 2; y ++){
				const l: (undefined | number)[] = [];
				const line: number[] = [];
				const w = y * 2 + 1;
				for(let x = -1; x < w + 1; x ++){
					const isSquare = x >= 0 && x < w && y > 0 && (y < this.size || y == this.size && x != 0 && x != w - 1);
					const i = this.allSquares.length;
					l.push(i);
					line.push(i);
					this.makeSquare(isSquare, x - y + this.size, y, (x + this.size - y) * this.edgeLength / 2, (y - (x % 2 == 0 ? 1 / 3 : 2 / 3)) * this.edgeLength * sin60, x % 2);
				}
				this.addLine(line);
				grid.push(l);
			}

			if(grid.length > 2){
				for(const dx of [1, -1]){
					for(let i = 0; i < grid[grid.length - 1].length; i ++){
						let y = grid.length - 1;
						let x = i;
						const line: number[] = [];
						while(true){
							let l = grid[y];
							if(x >= 0 && x < l.length){
								const v = l[x];
								if(v !== undefined){
									line.push(v);
								}
							}
							if(x % 2 == 1){
								x += dx;
							}else{
								if(y == 0){
									break;
								}
								y --;
								x --;
							}
						}
						if(line.length > 1){
							this.addLine(line);
						}
					}
				}
			}			
			this.initialize();
		}
		private reversed(d: Square){
			return (d.ix + d.iy + this.size + 1) % 2 === 1;
		}
		public makePolygon(d: Square, v: number, shrink: boolean): Vector[]{
			const r = this.radius - (shrink ? SHRINK_WIDTH * 1.2 : 0);
			const polygon: Vector[] = [];
			const reversed = this.reversed(d);
			const morph = d.t.prev === undefined || this.reversed(d.t.prev.square) !== reversed || d.t.prev !== undefined && d.t.prev.mode === "slide";
			for(let i = 0; i < 6; i ++){
				let z: number = ((i % 2 === 0) !== reversed) ? 1.0 : 0.5;
				if(morph){
					z += (((i % 2 == 0) !== reversed) ? - v : v) / 2;
				}
				polygon.push({x: r * z * Math.sin(Math.PI * i / 3), y: r * z * Math.cos(Math.PI * i / 3)});
			}

			return polygon;
		}

		public calcRelativeDirection(d: Square, t: Square){
			if(d.iy < t.iy){
				return 0;
			}else if(d.iy > t.iy){
				return 3;
			}else{
				if((d.ix + d.iy) % 2 === 0){
					if(d.ix < t.ix){
						return 5;
					}else{
						return 1;
					}
				}else{
					if(d.ix < t.ix){
						return 4;
					}else{
						return 2;
					}
				}
			}
		}
		
		public applyFlipRotate(d: Square, p: { ix: number, iy: number }){
			d.t.state.flip = !d.t.state.flip;
			if(d.iy === p.iy){
				if(this.reversed(d)){
					if(d.ix < p.ix){
						d.t.state.rotate = 5 - d.t.state.rotate;
					}else{
						d.t.state.rotate = (7 - d.t.state.rotate ) % 6;
					}
				}else{
					if(d.ix < p.ix){
						d.t.state.rotate = (7 - d.t.state.rotate ) % 6;
					}else{
						d.t.state.rotate = 5 - d.t.state.rotate;
					}
				}
			}else{
				d.t.state.rotate = (9 - d.t.state.rotate) % 6;
			}
		}
		public fixFlipRotate(d: Square, x: number, y: number): void {
			if(this.main.elems.flip.checked){
				const dx = d.ix - x;
				const dy = d.iy - y;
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
			}else{
				d.t.state.rotate = random(3) * 2;
				if((d.ix + d.iy + x + y) % 2 === 1){
					d.t.state.rotate ++;
				}
			}
		}
		
		protected getShapeAndSize(){
			return {
				shape: "triangle",
				height: this.size.toString(),
			};
		}
		
	}

}