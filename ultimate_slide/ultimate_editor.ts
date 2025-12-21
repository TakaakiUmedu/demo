/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.svg.ts"/>
/// <reference path="./game_geometry.ts"/>

namespace UltimateSlide{
	export const Dom = Lib.Dom;
	export const SVG = Lib.SVG;

	const TileSize = Vector.construct(100, 100);
	const TileMargin = 3;

	const MoveMargin = 3;
	const MagnetMargin = 10;
	const MergeMargin = 10;
	
	const SelectedRectMargin = 5;
	const SelectedIconMargin = 8;
	const SelectionMargin = 5;
	
	const ResizeMinSize = 5;

	const SVGMargin = 10;
	
	const SVGStyle = `<style>
	path{
		fill: none;
		stroke: black;
	}
	text{
		fill: black;
		stroke: none;
		text-anchor: middle;
		dominant-baseline: central;
	}
</style>\n`;

	
	class IDTable{
		private id: number = 0;
		private removed: number[] = [];
		public constructor(){
		}
		public get(): number{
			const id = this.removed.pop();
			if(id !== undefined){
				return id;
			}else{
				return this.id ++;
			}
		}
		public remove(id: number): void{
			this.removed.push(id);
		}
	}
	
	type Edge = {
		readonly line: SVGElement,
		mergedTile: Tile | null,
		mergedIndex: number,
	};
	
	class Tile{
		private static idTable = new IDTable();
		public readonly id: number;
		public selected: boolean = false;
		public pointed: boolean = false;
		public readonly curPolygon: Vector[] = [];
		private readonly textNode = Dom.text("");
		public readonly textElem = SVG.elem("text", { className: "tile_text" }, this.textNode);
		private constructor(
			public readonly shape: Shape,
			text: string,
			public textOffset: Vector,
			public transform: Matrix,
			public readonly polygon: SVGElement,
			public readonly border: SVGElement,
			public readonly edges: Edge[],
			public flipped: boolean
		){
			this.id = Tile.idTable.get();
			this.setText(text);
			this.updatePos();
		}
		public static fromShape(shape: Shape, polygon: SVGElement, pos: Vector){
			const border = SVG.elem("g");
			polygon.setAttribute("class", "editor_tile");
			
			const edges: Edge[] = [];
			for(let i = 0; i < shape.polygon.length; i ++){
				const p1 = shape.polygon[i];
				const p2 = shape.polygon[(i + 1) % shape.polygon.length];
				
				const line = SVG.elem("line", { x1: p1.x.toString(), y1:  p1.y.toString(), x2: p2.x.toString(), y2: p2.y.toString(), className: "edge" });
				Dom.append(border, line);
				edges.push({ line, mergedTile: null, mergedIndex: 0} );
			}
			
			return new Tile(shape, "", Vector.construct(0, 0), Matrix.translate(pos), polygon, border, edges, false);
		}
		public static fromTile(tile: Tile){
			const border = SVG.elem("g");
			const polygon = SVG.polygon(tile.polygon.getAttribute("points") ?? "", "", "");
			const edges: Edge[] = [];
			for(const edge of tile.edges){
				const newLine = SVG.elem("line", { className: "edge" });
				for(const attr of ["x1", "y1", "x2", "y2"]){
					const value = SVG.getAttribute(edge.line, attr);
					if(value !== null){
						SVG.setAttribute(newLine, attr, value);
					}
				}
				Dom.append(border, newLine);
				edges.push({ line: newLine, mergedTile: null, mergedIndex: 0 });
			}
			
			return new Tile(tile.shape, tile.getText(), tile.textOffset, tile.transform, polygon, border, edges, tile.flipped);
		}
		public setText(text: string){
			this.textNode.nodeValue = text;
		}
		public getText(){
			return this.textNode.nodeValue ?? "";
		}
		public center(): Vector{
			return Matrix.getTranslate(this.transform);
		}
		public free(){
			Tile.idTable.remove(this.id);
		}
		public updatePos(){
			SVG.setAttribute(this.polygon, "transform", `${Matrix.toCSS(this.transform)}`);
			SVG.setAttribute(this.border, "transform", `${Matrix.toCSS(this.transform)}`);
			const textCenter = Vector.add(Matrix.transform(this.transform, Vector.construct(0, 0)), this.textOffset);
			SVG.setAttribute(this.textElem, "transform", `translate(${textCenter.x} ${textCenter.y})`);
			for(let i = 0; i < this.shape.polygon.length; i ++){
				this.curPolygon[i] = Matrix.transform(this.transform, this.shape.polygon[i]);
			}
		}
	};
	
	class Summarizer{
		private readonly data: number[] = [];
		public constructor(private readonly functions: ((a: number, b: number)=> number)[]){
		}
		public add = (...values: number[])=>{
			this.data.push(...values);
			this.add = (...values: number[])=>{
				for(let i = 0; i < this.functions.length; i ++){
					this.data[i] = this.functions[i](this.data[i], values[i]);
				}
			};
		};
		public get(){
			return this.data;
		}
	};
	
	// also used in CSS
	type MovingModes = "editor_move" | "editor_rotate" | "editor_resize" | "editor_resize_x" | "editor_resize_y" | "editor_mirror";
	
	class ModeAdding{
		public constructor(
			public readonly shape: Shape,
			public readonly svg: SVGElement,
			public readonly path: SVGElement,
			public readonly div: HTMLElement,
			public readonly offset: Vector
		){}
	}

	class ModeHolding{
		public constructor(
			public readonly mode: MovingModes,
			public readonly target: Tile | null,
			public readonly startPos: Vector
		){}
	}
	type MovingTarget = { tile: Tile, transform: Matrix };

	class ModeMoving{
		public readonly targets: MovingTarget[] = [];
		public offset: Vector;
//		public center: Vector;
		public scale: Vector = Vector.construct(1, 1);
		private transform: Matrix;
		private transformInv: Matrix;
		public constructor(
			public readonly mode: MovingModes,
			public readonly frame: SelectedFrame,
			mousePos: Vector
		){
			this.offset = Vector.rotate(Vector.sub(mousePos, frame.center), -frame.angle);
			this.updateMatrix();
		}
		public tmpTransform: { center: Vector, angle: number, size: Vector } | null = null;
		
		public updateMatrix(tmpParams: [Vector, number, Vector] | null = null){
			if(tmpParams === null){
				this.transform = Matrix.mul(Matrix.translate(this.frame.center), Matrix.mul(Matrix.rotate(this.frame.angle), Matrix.scale(this.scale)));
			}else{
				const [c, a, r] = tmpParams;
				this.transform = Matrix.mul(Matrix.translate(c), Matrix.mul(Matrix.rotate(a), Matrix.scale(r)));
			}
			this.transformInv = Matrix.inv(this.transform);
		}
		
		public addTarget(tile: Tile){
			this.targets.push({
				tile,
				transform: Matrix.mul(this.transformInv, tile.transform),
			});
		}
		
		public updateTargets(){
			for(const target of this.targets){
				target.tile.transform = Matrix.mul(this.transform, target.transform);
				target.tile.updatePos();
			}
		}
		
	}
	
	class ModeSelecting{
		public constructor(
			public readonly startPos: Vector
		){}
	}
	
	class SelectedFrame{
		public angle = 0;
		public constructor(
			public center: Vector,
			public size: Vector
		){}
	}
	
	type KeyMatching<T, V> = {
		[K in keyof T]: T[K] extends V ? K : never
	}[keyof T];
	

	class Main{
		private mode: null | "loading" | "newtile" | ModeAdding | ModeMoving | ModeSelecting | ModeHolding = "loading";
		private selectedFrame: null | SelectedFrame = null;
		
		private readonly changeUsingFunctionsHandler = (event: Event)=>{
			event.preventDefault();
			event.stopPropagation();
			this.changeUsingFunctions();
		};
		private changeUsingFunctions(){
			if(this.elems.use_scalling_xy.checked){
				SVG.removeClass(this.selectedIconResizeXGroup, "function_off");
				SVG.removeClass(this.selectedIconResizeYGroup, "function_off");
			}else{
				SVG.appendClass(this.selectedIconResizeXGroup, "function_off");
				SVG.appendClass(this.selectedIconResizeYGroup, "function_off");
			}
			
			if(this.elems.use_scalling.checked || this.elems.use_scalling_xy.checked){
				SVG.removeClass(this.selectedIconResizeGroup, "function_off");
			}else{
				SVG.appendClass(this.selectedIconResizeGroup, "function_off");
			}
			if(this.elems.use_mirroring.checked){
				SVG.removeClass(this.selectedIconMirrorGroup, "function_off");
			}else{
				SVG.appendClass(this.selectedIconMirrorGroup, "function_off");
			}
			
		};
		
		public readonly elems = Dom.
			collect(HTMLInputElement, "save", "file_name", "load_button", "open_new_tile", "editor_new_tile_make", "editor_new_tile_close", "use_mirroring", "use_scalling_off", "use_scalling", "use_scalling_xy", "button_clone", "button_delete", "tile_text", "tile_text_x", "tile_text_y", "set_tile_numbers", "delete_tile_texts").
			collect(HTMLTextAreaElement, "editor_new_tile_textarea").
			collect(HTMLElement, "editor", "editor_parts", "editor_editor", "editor_new_tile", "error_panel", "editor_arrow_up", "editor_arrow_down", "editor_parts_holder").table;

		private readonly svg = SVG.elem("svg");
		private readonly tilePane1 = SVG.elem("g", { className: "editor_tile_pane", id: "editor_tile_pane1" });
		private readonly tilePane2 = SVG.elem("g", { className: "editor_tile_pane", id: "editor_tile_pane2" });
		private readonly movingPane1 = SVG.elem("g", { className: "editor_moving_pane", id: "editor_moving_pane1" });
		private readonly movingPane2 = SVG.elem("g", { className: "editor_moving_pane", id: "editor_moving_pane2" });
		private readonly infoPane = SVG.elem("g", { id: "editor_info_pane" });
		private readonly selectingRect = SVG.elem("rect", { id: "editor_selecting_rect", visibility: "hidden" });
		private readonly selectedLines = [
			SVG.elem("line"),
			SVG.elem("line"),
			SVG.elem("line"),
			SVG.elem("line"),
			SVG.elem("line"),
			SVG.elem("line"),
		];

		private readonly selectedGapLines = [
			SVG.elem("line"),
			SVG.elem("line"),
			SVG.elem("line"),
			SVG.elem("line"),
		];
		private readonly selectedRects = [
			SVG.elem("rect", { className: "editor_move" }),
			SVG.elem("rect", { className: "editor_move" }),
			SVG.elem("rect", { className: "editor_move" }),
			SVG.elem("rect", { className: "editor_move" }),
		];
		
		private readonly selectedIconResize = SVG.elem("text", { className: "editor_resize" }, "↔");
		private readonly selectedIconResizeX = SVG.elem("text", { className: "editor_resize_x" }, "↔");
		private readonly selectedIconResizeY = SVG.elem("text", { className: "editor_resize_y" }, "↔");
		private readonly selectedIconMirror = SVG.elem("text", { className: "editor_mirror" }, "⇄");

		private readonly selectedIconResizeGroup = SVG.elem("g", { className: "editor_functions" }, this.selectedIconResize, this.selectedGapLines[0], this.selectedGapLines[1]);
		private readonly selectedIconResizeXGroup = SVG.elem("g", { className: "editor_functions" }, this.selectedIconResizeX, this.selectedGapLines[2]);
		private readonly selectedIconResizeYGroup = SVG.elem("g", { className: "editor_functions" }, this.selectedIconResizeY, this.selectedGapLines[3]);
		private readonly selectedIconMirrorGroup = SVG.elem("g", { className: "editor_functions" }, this.selectedIconMirror);

		private readonly selectedIconRotate = SVG.elem("text", { className: "editor_rotate" }, "↻");
		private readonly selectedIcons = [...this.selectedRects, this.selectedIconResizeGroup, this.selectedIconResizeXGroup, this.selectedIconResizeYGroup, this.selectedIconRotate, this.selectedIconMirrorGroup];
		private readonly selectedRect = SVG.elem("g", { id: "editor_selected_rect", visibility: "hidden" },
			...this.selectedLines, ...this.selectedIcons);
		
		private readonly moveCursorText1 = Dom.text("");
		private readonly moveCursorText2 = Dom.text("");
		private readonly moveCursorFont1 = SVG.elem("text", {  }, this.moveCursorText1);
		private readonly moveCursorFont2 = SVG.elem("text", {  }, this.moveCursorText2);
		private readonly moveCursorLayer1 = SVG.elem("g", {  }, this.moveCursorFont1, this.moveCursorFont2);
		private readonly moveCursorLayer2 = SVG.elem("g", {  }, this.moveCursorLayer1);
		private readonly moveCursor = SVG.elem("g", { className: "move_cursor" }, this.moveCursorLayer2);
		public constructor(){
			Dom.addEventListener(this.elems.use_mirroring,    "change", this.changeUsingFunctionsHandler);
			Dom.addEventListener(this.elems.use_scalling_off, "change", this.changeUsingFunctionsHandler);
			Dom.addEventListener(this.elems.use_scalling,     "change", this.changeUsingFunctionsHandler);
			Dom.addEventListener(this.elems.use_scalling_xy,  "change", this.changeUsingFunctionsHandler);
			this.changeUsingFunctions();
			
			this.elems.button_delete.disabled = true;
			Dom.addEventListener(this.elems.button_delete, "click", this.removeSelected);
			Dom.addEventListener(this.elems.editor, "keydown", (event)=> {
				if((!(event.target instanceof HTMLInputElement) || (event.target.type !== "text" && event.target.type !== "number")) && !(event.target instanceof HTMLTextAreaElement)){
					if(event.key === "Delete" || event.key === "Backspace"){
						event.preventDefault();
						event.stopPropagation();
						this.removeSelected();
					}else if((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a'){
						event.preventDefault();
						event.stopPropagation();
						for(const tile of this.tiles){
							this.setSelected(tile, true);
						}
						this.updateSelectedRect();
					}
				}
			});
			this.elems.button_clone.disabled = true;
			Dom.addEventListener(this.elems.button_clone, "click", this.cloneSelected);
			
			Dom.addEventListener(this.elems.save, "click", this.save);
			
			Dom.addEventListener(this.elems.load_button, "click", this.loadSVG);
			
			Dom.addEventListener(this.elems.tile_text, "input", this.setTileText);
			Dom.addEventListener(this.elems.tile_text_x, "input", this.setTileTextX);
			Dom.addEventListener(this.elems.tile_text_y, "input", this.setTileTextY);
			
			Dom.addEventListener(this.elems.set_tile_numbers, "click", this.setTileNumbers);

			Dom.append(this.svg, this.tilePane1);
			Dom.append(this.svg, this.tilePane2);
			Dom.append(this.svg, this.movingPane1);
			Dom.append(this.svg, this.movingPane2);
			Dom.append(this.svg, this.infoPane);
			Dom.append(this.infoPane, this.selectingRect);
			Dom.append(this.infoPane, this.selectedRect);
			Dom.append(this.infoPane, this.moveCursor);

			Dom.append(this.elems.editor_editor, this.svg);
			Dom.addEventListener(window, "resize", this.setSVGSize);
			this.setSVGSize();
			
			Dom.addEventListener(this.elems.editor, "dragover", (event)=> {
				event.preventDefault();
			});
			Dom.addEventListener(this.elems.editor, "drop", (event)=> {
				event.preventDefault();
			});
			Dom.addEventListener(this.elems.editor_parts, "dragover", (event)=> {
				event.preventDefault();
				if(this.loading){
					return;
				}
				Dom.appendClass(this.elems.editor_parts, "dragged");
			});
			Dom.addEventListener(this.elems.editor_parts, "dragleave", (event)=> {
				event.preventDefault();
				Dom.removeClass(this.elems.editor_parts, "dragged");
			});
			Dom.addEventListener(this.elems.editor_parts, "drop", (event)=> {
				Dom.removeClass(this.elems.editor_parts, "dragged");
				if(this.loading){
					return;
				}
				event.preventDefault();
				if(event.dataTransfer !== null){
					if(event.dataTransfer.items !== null && event.dataTransfer.items !== undefined){
						for(let i = 0; i < event.dataTransfer.items.length; i ++){
							const item = event.dataTransfer.items[i].getAsFile();
							if(item !== null){
								this.loadFile(item);
								return;
							}
						}
					}
					if(event.dataTransfer.files !== null && event.dataTransfer.files !== undefined){
						for(let i = 0; i < event.dataTransfer.files.length; i ++){
							const item = event.dataTransfer.files[i];
							if(item !== null){
								this.loadFile(item);
								return;
							}
						}
					}
				}
			});
			Dom.addEventListener(this.elems.editor_arrow_up, "click", ()=> {
				this.elems.editor_parts_holder.scrollBy({ top: -100, behavior: 'smooth' });
			});
			Dom.addEventListener(this.elems.editor_arrow_down, "click", ()=> {
				this.elems.editor_parts_holder.scrollBy({ top: 100, behavior: 'smooth' });
			});
			
			
			Dom.addEventListener(this.elems.editor, "pointermove", this.mouseMove);
			Dom.addEventListener(this.elems.editor, "pointerdown", this.mouseDown);
			Dom.addEventListener(this.elems.editor, "pointercancel", (event)=> { Lib.debugOutput("キャンセル", event.target); });
			Dom.addEventListener(this.elems.editor, "pointerup", (event)=>{
				event.preventDefault();
				event.stopPropagation();
				this.mouseUp(event, true);
			});
			
			Dom.addEventListener(this.elems.open_new_tile, "click", ()=> {
				if(this.mode === null){
					this.elems.editor_new_tile.style.display = "block";
					this.mode = "newtile";
				}
			});

			Dom.addEventListener(this.elems.editor_new_tile_make, "click", ()=>{
				if(this.mode === "newtile"){
					this.elems.editor_new_tile.style.display = "none";

					this.importParts([this.elems.editor_new_tile_textarea.value]);
					this.mode = null;
				}
			});

			Dom.addEventListener(this.elems.editor_new_tile_close, "click", ()=>{
				if(this.mode === "newtile"){
					this.elems.editor_new_tile.style.display = "none";
					this.mode = null;
				}
			});
			
			Dom.addEventListener(this.elems.delete_tile_texts, "click", this.deleteTileTexts);
			
			Dom.addEventListener(this.selectedIconMirror, "click", (event)=> {
				event.preventDefault();
				event.stopPropagation();
				if(this.selectedFrame !== null){
					const m = Matrix.mulAll(Matrix.translate(this.selectedFrame.center), Matrix.rotate(this.selectedFrame.angle), Matrix.scale(Vector.construct(-1, 1)), Matrix.rotate(-this.selectedFrame.angle), Matrix.translate(Vector.neg(this.selectedFrame.center)));
					for(const tile of this.tiles){
						if(tile.selected){
							tile.transform = Matrix.mul(m, tile.transform);
							tile.flipped = !tile.flipped;
							tile.updatePos();
						}
					}
					this.sepalateMergedLines();
					this.updateLinesToMerge();
				}
			});
			
			for(const icon of this.selectedIcons){
				this.addCursorEventListeners(icon);
			}

			this.asyncInitialize();
		}
		
		private readonly setTileText = ()=>{
			if(this.singleSelectedTile !== null){
				this.singleSelectedTile.setText(this.elems.tile_text.value);
			}
		};

		private readonly setTileTextX = ()=>{
			if(this.singleSelectedTile !== null){
				this.singleSelectedTile.textOffset.x = parseFloat(this.elems.tile_text_x.value);
				this.singleSelectedTile.updatePos();
			}
		};

		private readonly setTileTextY = ()=>{
			if(this.singleSelectedTile !== null){
				this.singleSelectedTile.textOffset.y = parseFloat(this.elems.tile_text_y.value);
				this.singleSelectedTile.updatePos();
			}
		};

		
		private readonly setSVGSize = ()=>{
			Dom.remove(this.svg);
			SVG.setAttribute(this.svg, "width", (this.elems.editor_editor.clientWidth - 0).toString());
			SVG.setAttribute(this.svg, "height", (this.elems.editor_editor.clientHeight - 0).toString());
			Dom.append(this.elems.editor_editor, this.svg);
		};

		private readonly loadSVG = async ()=> {
			this.mode = "loading";
			try{
				const svg = await loadFile();
				if(svg !== false){
					const polygons = parseSVG(svg.content);
					if(typeof(polygons) !== "string"){
						const data = this.addPolygons(polygons);
						this.resetSelected();
						for(const item of data){
							const points: string[] = [];
							for(const p of item.shape.polygon){
								points.push(`${p.x},${p.y}`);
							}
							const path = SVG.polygon(points.join(" "), "", "");
							const tile = Tile.fromShape(item.shape, SVG.polygon(points.join(" "), "", ""), item.center);
							if(item.text !== null){
								tile.setText(item.text.value);
								tile.textOffset = Vector.sub(item.text.center, item.center);
							}
							tile.transform = Matrix.mulAll(tile.transform, Matrix.scale(item.scale), Matrix.rotate(-item.rotation));
							if(item.scale.x < 0){
								tile.flipped = true;
							}
							tile.updatePos();
							this.addTile(tile);
							this.setSelected(tile, true);
						}
						this.sepalateMergedLines();
						this.updateLinesToMerge(true);
						this.updateSelectedRect();
					}else{
						this.showError(polygons);
					}
				}
			}catch(e){
				this.showError(e.toString());
			}finally{
				this.mode = null;
			}
		};
		private readonly showError = initializeErrorPanel();
		
		private readonly setTileNumbers = ()=>{
			const numbersInUse = new Set<number>();
			for(const tile of this.tiles){
				const text = tile.getText();
				if(/^\d+$/.test(text)){
					numbersInUse.add(parseInt(text));
				}
			}
			let i = 1;
			for(const tile of this.enumerateTilesInOrder()){
				if(tile.getText() == ""){
					while(numbersInUse.has(i)){
						i ++;
					}
					tile.setText(i.toString());
					i ++;
				}
			}
		};
		
		private async asyncInitialize(){
			await this.loadParts();
			this.mode = null;
		}
		
		private cursorMode: null | MovingModes = null;
		
		private getEditorClass(elem: EventTarget | null){
			if(elem instanceof SVGElement){
				const classNames = SVG.getAttribute(elem, "class");
				let className = null;
				if(classNames !== null){
					for(const c of classNames.split(" ")){
						if(c.startsWith("editor_")){
							return c;
						}
					}
				}
			}
			return null;
		}
		
		private *enumerateTilesInOrder(){
			const summarizer = new Summarizer([Math.min, Math.min, Math.max, Math.max]);
			for(const tile of this.tiles){
				const center = tile.center();
				summarizer.add(center.x, center.y, center.x, center.y);
			}
			const [xMin, yMin, xMax, yMax] = summarizer.get();
			
			if(xMin !== undefined && yMin !== undefined && xMax !== undefined && yMax !== undefined){
				const count = Math.sqrt(this.tiles.length);
				const xD = (xMax - xMin) / count;
				const yD = (yMax - yMin) / count;
				const table = new DoubleMap<number, number, [number, Tile]>();
				const xSet = new Set<number>();
				const ySet = new Set<number>();
				
				for(const tile of this.tiles){
					const center = Matrix.transform(tile.transform, Vector.construct(0, 0));
					const x = Math.round((center.x - xMin) / xD);
					const y = Math.round((center.y - yMin) / yD);
					table.add(x, y, [center.x, tile]);
					xSet.add(x);
					ySet.add(y);
				}
				const xList = [...xSet];
				const yList = [...ySet];
				xList.sort();
				yList.sort();
				
				for(const y of yList){
					for(const x of xList){
						const l = table.get(x, y);
						l.sort((t1, t2)=> t1[0] - t2[0]);
						for(const [x, tile] of l){
							yield tile;
						}
					}
				}
			}
		}
		
		private readonly save = ()=> {
			const summarizer = new Summarizer([Math.min, Math.min, Math.max, Math.max]);
			for(const tile of this.tiles){
				for(const point of tile.curPolygon){
					summarizer.add(point.x, point.y, point.x, point.y);
				}
			}
			const [xMin, yMin, xMax, yMax] = summarizer.get();
			/*
			const l0 = Vector.distance(this.tiles[0].curPolygon[0], this.tiles[0].curPolygon[1]);
			const ratio = 5 * 3.7795 / l0;
			let ratioForGap = 1.0;
			
			{
				const d = 3 * 3.7795;
				let s = 1.0;
				let l = 10.0;
				while(l - s > 0.00001){
					const m = (l + s) / 2;
					
					const polygons: Vector[][] = [];
					for(const tile of this.tiles){
						const polygon: Vector[] = [];
						for(const p of tile.shape.polygon){
							polygon.push(Matrix.transform(Matrix.mulAll(Matrix.scale(Vector.construct(m, m)), tile.transform, Matrix.scale(Vector.construct(ratio / m, ratio / m))), p));
						}
						polygons.push(polygon);
					}
					let g = Math.max(xMax - xMin, yMax - yMin);
					for(let i0 = 0; i0 < polygons.length; i0 ++){
						const polygon0 = polygons[i0];
						for(let i1 = 0; i1 < polygons.length; i1 ++){
							if(i0 === i1){
								continue;
							}
							const polygon1 = polygons[i1];
							for(let j0 = 0; j0 < polygon0.length; j0 ++){
								const p0 = polygon0[j0];
								const p1 = polygon0[(j0 + 1) % polygon0.length];
								for(const p of polygon1){
									g = Math.min(g, calcDistance(p0, p1, p));
								}
							}
						}
					}
					if(g < d){
						s = m;
					}else{
						l = m;
					}
				}
				ratioForGap = s;
				ratioForGap = 5 * 3.7795 / l0;
				
			}
			*/
			if(xMin !== undefined && yMin !== undefined && xMax !== undefined && yMax !== undefined){
				const width = xMax + SVGMargin * 2;
				const height = yMax + SVGMargin * 2;
				const svg: string[] = [`<svg version="1.1" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">\n${SVGStyle}`];
				for(const tile of this.enumerateTilesInOrder()){
					svg.push("<g>");
					const points: string[] = [];
					const center = Vector.construct(0, 0);
					for(const p of tile.shape.polygon){
						const pos = Matrix.transform(tile.transform, p);
						points.push(`${pos.x + SVGMargin},${pos.y + SVGMargin}`);
						Vector.addTo(center, pos);
					}
					Vector.divFrom(center, tile.shape.polygon.length);
					svg.push(`<path d="M ${points.join(" ")} Z"/>`);
					const text = tile.getText();
					if(text !== ""){
						const textCenter = Vector.add(center, tile.textOffset);
						svg.push(`\n<text x="${textCenter.x + SVGMargin}" y="${textCenter.y + SVGMargin}">${text}</text>`);
					}
					svg.push("</g>\n");
				}
				svg.push("</svg>");
				const content = svg.join("");
				const blob = new Blob([content], { type: "image/svg" });
				const url = URL.createObjectURL(blob);
				const a = Dom.elem("a", { href: url, download: this.elems.file_name.value !== "" ? this.elems.file_name.value : "untitled.svg" });
				Dom.append(document.body, a);
				a.click();
				Dom.remove(a);
			}else{
				this.showError("タイルがありません");
			}
		};
		
		private readonly cursorOn = (event: MouseEvent)=>{
			const className = this.getEditorClass(event.srcElement);
			if(className !== null){
				if(className === "editor_move" || className === "editor_rotate" || className === "editor_resize" || className === "editor_resize_x" || className === "editor_resize_y" || className === "editor_mirror"){
					this.cursorMode = className;
				}else if(className === "editor_tile"){
					this.cursorMode = "editor_move";
				}else{
					this.cursorMode = null;
				}
				this.applyCursorMode();
			}
		};
		
		private readonly deleteTileTexts = ()=> {
			if(window.confirm("全てのタイルのテキストを消します。よろしいですか?")){
				for(const tile of this.tiles){
					tile.setText("");
				}
			}
		};
		
		private applyCursorMode(){
			if(this.mode instanceof ModeMoving){
				return;
			}
			if(this.cursorMode !== null){
				if(this.cursorMode === "editor_move"){
					this.moveCursorText1.nodeValue = "↔";
					this.moveCursorText2.nodeValue = "↕";
				}else{
					this.moveCursorText2.nodeValue = "";
					if(this.cursorMode === "editor_rotate"){
						this.moveCursorText1.nodeValue = "↻";
					}else if(this.cursorMode === "editor_resize" || this.cursorMode === "editor_resize_x" || this.cursorMode === "editor_resize_y"){
						this.moveCursorText1.nodeValue = "↔";
					}else{
						this.moveCursorText1.nodeValue = "⇄";
					}
				}
				if(this.cursorMode === "editor_resize"){
					SVG.setAttribute(this.moveCursorLayer1, "transform", "rotate(45)");
				}else if(this.cursorMode === "editor_resize_y"){
					SVG.setAttribute(this.moveCursorLayer1, "transform", "rotate(90)");
				}else{
					SVG.setAttribute(this.moveCursorLayer1, "transform", "");
				}

				SVG.appendClass(this.svg, "no_cursor");
			}else{
				SVG.removeClass(this.svg, "no_cursor");
			}
		}
		
		private readonly cursorOut = ()=>{
			this.cursorMode = null;
			this.applyCursorMode();
		};
		
		private readonly cursorMove = (event: MouseEvent)=>{
			const rect = this.svg.getBoundingClientRect();
			const pos = Vector.construct(event.pageX - rect.left, event.pageY - rect.top);
			SVG.setAttribute(this.moveCursor, "transform", `translate(${pos.x} ${pos.y})`);
		};
		
		private addCursorEventListeners(elem: SVGElement){
			SVG.appendClass(elem, "editor_tile");
			Dom.addEventListener(elem, "pointerover", this.cursorOn);
			Dom.addEventListener(elem, "pointermove", this.cursorMove);
			Dom.addEventListener(elem, "pointerout", this.cursorOut);
		}
		
		private importParts(parts: string[]){
			const polygons: TileData[] = [];
			for(const item of parts){
				const edges = item.trim().split("\n");
				let p = Vector.construct(0, 0);
				const polygon: Vector[] = [p];
				let v = Vector.construct(1, 0);
				for(const edge of edges){
					try{
						const vs = edge.trim().split(" ");
						if(vs.length === 2){
							const a = parseFloat(vs[0]);
							const l = parseFloat(vs[1]);
							if(isNaN(a) || isNaN(l)){
								this.showError(`スペースで区切られた2つの数値になっていない行があります: ${edge}`);
								return;
							}
							const r = Math.PI * a / 180;
							v = Vector.rotate(v, r);
							p = Vector.add(p, Vector.mul(v, l));
							polygon.push(p);
						}else{
							this.showError(`スペースで区切られた2つの数値になっていない行があります: ${edge}`);
							return;
						}
					}catch(e){
						this.showError(`解析中にエラーが生じました: ${e.toString()}`);
						return
					}
				}
				if(Vector.length(p) < 1.0){
					polygon.pop();
				}
				polygons.push({ center: Vector.construct(0, 0), polygon, text: null });
			}
			const count = this.shapes.length;
			this.addPolygons(polygons);
			if(count === this.shapes.length){
				this.showError("すでに同じ形のパーツがあるので追加しませんでした");
			}
		}
		
		private setSelected(tile: Tile, flag: boolean){
			if(tile.selected !== flag){
				tile.selected = flag;
				Dom.remove(tile.polygon);
				Dom.remove(tile.border);
				Dom.remove(tile.textElem);
				if(flag){
					Dom.append(this.movingPane1, tile.polygon);
					Dom.append(this.movingPane1, tile.textElem);
					Dom.append(this.movingPane2, tile.border);
				}else{
					Dom.append(this.tilePane1, tile.polygon);
					Dom.append(this.tilePane1, tile.textElem);
					Dom.append(this.tilePane2, tile.border);
				}
			}
		}
		
		private readonly removeSelected = ()=> {
			const tilesAlive: Tile[] = [];
			this.sepalateMergedLines();
			for(const tile of this.tiles){
				if(tile.selected){
					Dom.remove(tile.polygon);
					Dom.remove(tile.textElem);
					Dom.remove(tile.border);
					tile.free();
				}else{
					tilesAlive.push(tile);
				}
			}
			this.tiles.length = 0;
			this.tiles.push(...tilesAlive);
			
			this.setSelectedFrame(null);
			this.cursorOut();
		};
		
		private readonly cloneSelected = ()=> {
			if(this.mode === null){
				const m = Matrix.translate(Vector.construct(20, 20));
				for(const tile of this.cloneSelectedTiles()){
					tile.transform = Matrix.mul(m, tile.transform);
					tile.updatePos();
				}
			
				this.updateSelectedRect();
//				this.setSelectedFrame(null);
//				this.cursorOut();
			}
		};
		
		private setSelectedFrame(frame: SelectedFrame | null){
			if(frame === null){
				this.selectedRect.setAttribute("visibility", "hidden");
				this.elems.button_delete.disabled = true;
				this.elems.button_clone.disabled = true;
			}else{
				this.selectedRect.setAttribute("visibility", "visible");
				this.elems.button_delete.disabled = false;
				this.elems.button_clone.disabled = false;
			}
			this.selectedFrame = frame;
		}
		
		private setPointed(tile: Tile, flag: boolean){
			if(tile.pointed !== flag){
				tile.pointed = flag;
				if(flag){
					SVG.appendClass(tile.polygon, "pointed");
				}else{
					SVG.removeClass(tile.polygon, "pointed");
				}
			}
		}
		
		private resetSelected(){
			for(const tile of this.tiles){
				this.setSelected(tile, false);
			}
			this.updateSelectedRect();
		}
		private isCtrlDown(event: MouseEvent){
			return event.getModifierState("Control");
		}
		private isShiftDown(event: MouseEvent){
			return event.getModifierState("Shift");
		}
		private setLineGeometry(line: SVGElement, x1: number, y1: number, x2: number, y2: number){
			SVG.setAttribute(line, "x1", x1.toString());
			SVG.setAttribute(line, "y1", y1.toString());
			SVG.setAttribute(line, "x2", x2.toString());
			SVG.setAttribute(line, "y2", y2.toString());
		}
		
		private singleSelectedTile: null | Tile = null;
		private updateSelectedRect(){
			let min: Vector | null = null;
			let max: Vector | null = null;
			
			let count = 0;
			this.singleSelectedTile = null
			for(const tile of this.tiles){
				if(tile.selected){
					const [tileMin, tileMax] = getBoundingRect(tile.curPolygon);
					if(min === null){
						min = tileMin;
					}else{
						min.x = Math.min(min.x, tileMin.x);
						min.y = Math.min(min.y, tileMin.y);
					}
					if(max === null){
						max = tileMax;
					}else{
						max.x = Math.max(max.x, tileMax.x);
						max.y = Math.max(max.y, tileMax.y);
					}
					if(count === 0){
						this.singleSelectedTile = tile;
					}else{
						this.singleSelectedTile = null;
					}
					count ++;
				}
			}
			
			if(min !== null && max !== null){
				const size = Vector.sub(max, min);
				const half = Vector.div(size, 2);
				const center = Vector.add(min, half);
				
				this.setSelectedFrameGeometry(size);
				
				SVG.setAttribute(this.selectedRect, "transform", `translate(${center.x} ${center.y})`);
				SVG.setAttribute(this.moveCursorLayer2, "transform", "");
				this.setSelectedFrame(new SelectedFrame(center, size));
			}else{
				this.setSelectedFrame(null);
			}
			if(this.singleSelectedTile !== null){
				this.elems.tile_text.value = this.singleSelectedTile.getText();
				this.elems.tile_text_x.value = this.singleSelectedTile.textOffset.x.toFixed(2);
				this.elems.tile_text_y.value = this.singleSelectedTile.textOffset.y.toFixed(2);
				this.elems.tile_text.disabled = false;
				this.elems.tile_text_x.disabled = false;
				this.elems.tile_text_y.disabled = false;
			}else{
				this.elems.tile_text.value = "";
				this.elems.tile_text_x.value = "";
				this.elems.tile_text_y.value = "";
				this.elems.tile_text.disabled = true;
				this.elems.tile_text_x.disabled = true;
				this.elems.tile_text_y.disabled = true;
			}
		}
		
		private setSelectedFrameGeometry(size: Vector){
			const half = Vector.div(size, 2);
			const border = Vector.construct(SelectedRectMargin, SelectedRectMargin);
			const borderInMin = Vector.sub(Vector.neg(half), border);
			const borderOutMin = Vector.sub(borderInMin, border);
			const borderInMax = Vector.add(half, border);
			const borderOutMax = Vector.add(borderInMax, border);
			{
				const sh = Vector.construct(size.x + SelectedRectMargin * 4, SelectedRectMargin * 2);
				const sv = Vector.construct(SelectedRectMargin * 2, size.y + SelectedRectMargin * 4);
				this.setRectGeometry(this.selectedRects[0], borderOutMin, sh);
				this.setRectGeometry(this.selectedRects[1], borderOutMin, sv);
				this.setRectGeometry(this.selectedRects[2], Vector.construct(borderOutMin.x, half.y), sh);
				this.setRectGeometry(this.selectedRects[3], Vector.construct(half.x, borderOutMin.y), sv);
			}
			
			this.setLineGeometry(this.selectedLines[0], borderInMin.x + SelectedIconMargin, borderInMin.y, borderInMax.x, borderInMin.y);

			this.setLineGeometry(this.selectedLines[1], borderInMax.x, borderInMin.y, borderInMax.x, -SelectedIconMargin);
			this.setLineGeometry(this.selectedGapLines[2], borderInMax.x, -SelectedIconMargin, borderInMax.x, SelectedIconMargin);
			this.setLineGeometry(this.selectedLines[2], borderInMax.x, SelectedIconMargin, borderInMax.x, borderInMax.y - SelectedIconMargin);

			this.setLineGeometry(this.selectedGapLines[0], borderInMax.x, borderInMax.y - SelectedIconMargin, borderInMax.x, borderInMax.y);
			this.setLineGeometry(this.selectedGapLines[1], borderInMax.x, borderInMax.y, borderInMax.x - SelectedIconMargin, borderInMax.y);

			this.setLineGeometry(this.selectedLines[3], borderInMax.x - SelectedIconMargin, borderInMax.y, SelectedIconMargin, borderInMax.y);
			this.setLineGeometry(this.selectedGapLines[3], SelectedIconMargin, borderInMax.y, -SelectedIconMargin, borderInMax.y);
			this.setLineGeometry(this.selectedLines[4], -SelectedIconMargin, borderInMax.y, borderInMin.x, borderInMax.y);

			this.setLineGeometry(this.selectedLines[5], borderInMin.x, borderInMax.y, borderInMin.x, borderInMin.y + SelectedIconMargin);
			
			SVG.setAttribute(this.selectedIconResize, "transform", `translate(${borderInMax.x} ${borderInMax.y}) rotate(45)`);
			SVG.setAttribute(this.selectedIconResizeX, "transform", `translate(${borderInMax.x} ${0})`);
			SVG.setAttribute(this.selectedIconResizeY, "transform", `translate(${0} ${borderInMax.y}) rotate(90)`);
			SVG.setAttribute(this.selectedIconRotate, "transform", `translate(${borderInMin.x} ${borderInMin.y})`);
		}
		
		private addTile(tile: Tile){
			this.tiles.push(tile);
			this.addCursorEventListeners(tile.polygon);
			Dom.append(this.movingPane1, tile.polygon);
			Dom.append(this.movingPane2, tile.border);
		}
		private checkLinesToMerge(margin: number, func: (d: number, tile1: Tile, i1: number, p11: Vector, p12: Vector, tile2: Tile, i2: number, p21: Vector, p22: Vector)=> void, withinSelected: boolean = false){
			const table = new DoubleMap<number, number, [Tile, number]>();
			
			for(const tile of this.tiles){
				if(tile.selected !== withinSelected){
					continue;
				}
				for(let i = 0; i < tile.curPolygon.length; i ++){
					const p = tile.curPolygon[i];
					const x = Math.floor(p.x / margin);
					const y = Math.floor(p.y / margin);
					table.add(x, y, [tile, i]);
				}
			}
			
			for(const tile1 of this.tiles){
				if(tile1.selected === false){
					continue;
				}
				for(let i1 = 0; i1 < tile1.curPolygon.length; i1 ++){
					if(tile1.edges[i1].mergedTile !== null){
						continue;
					}
					const p11 = tile1.curPolygon[i1];
					const p12 = tile1.curPolygon[(i1 + 1) % tile1.curPolygon.length];
					const x = Math.floor(p12.x / margin);
					const y = Math.floor(p12.y / margin);
					
					for(let ty = y - 1; ty <= y + 1; ty ++){
						for(let tx = x - 1; tx <= x + 1; tx ++){
							for(const [tile2, i21] of table.get(tx, ty)){
								const i22 = (i21 + tile2.curPolygon.length + (tile1.flipped === tile2.flipped ? 1 : -1)) % tile2.curPolygon.length;
								const i20 = tile1.flipped === tile2.flipped ? i21: i22;
								if(tile2.edges[i20].mergedTile !== null){
									continue;
								}
								const p21 = tile2.curPolygon[i21];
								const d1 = Vector.distance(p12, p21);
								if(d1 > margin){
									continue;
								}
								const p22 = tile2.curPolygon[i22];
								const d2 = Vector.distance(p11, p22);
								if(d2 > margin){
									continue;
								}
								const l1 = Vector.distance(p11, p12);
								const l2 = Vector.distance(p21, p22);
								if(this.elems.use_scalling_off.checked && Math.abs((l1 - l2) / (l1 + l2)) > 0.001){
									continue;
								}
								func((d1 + d2) / Math.max(0.01, l1 + l2), tile1, i1, p11, p12, tile2, i20, p22, p21);
							}
						}
					}
				}
			}
		}
		
		private sepalateMergedLines(){
			for(const tile of this.tiles){
				for(const edge of tile.edges){
					if(edge.mergedTile !== null && edge.mergedTile.selected != tile.selected){
						SVG.removeClass(edge.line, "merged");
						edge.mergedTile = null;
					}
				}
			}
		}

		private findLinesToMerge(): [Vector, Vector, Vector, Vector] | null{
			let min: [number, Vector, Vector, Vector, Vector] | null = null;
			this.checkLinesToMerge(MagnetMargin, (d: number, tile1: Tile, i1: number, p11: Vector, p12: Vector, tile2: Tile, i2: number, p21: Vector, p22: Vector)=> {
				if(d < 1 && (min === null || min[0] > d)){
					min = [d, p11, p12, p21, p22];
				}
			});
			if(min === null){
				return null;
			}else{
				return [min[1], min[2], min[3], min[4]];
			}
		}

		private updateLinesToMerge(withinSelected: boolean = false){
			const data: { d: number, tile1: Tile, i1: number, tile2: Tile, i2: number }[] = [];
			this.checkLinesToMerge(MergeMargin, (d: number, tile1: Tile, i1: number, p11: Vector, p12: Vector, tile2: Tile, i2: number, p21: Vector, p22: Vector)=> {
				if(d < 0.01){
					data.push({ d, tile1, i1, tile2, i2 });
				}
			}, withinSelected);
			
			data.sort((a, b)=> a.d - b.d);
			
			for(const entry of data){
				const edge1 = entry.tile1.edges[entry.i1];
				const edge2 = entry.tile2.edges[entry.i2];
				if(edge1.mergedTile === null && edge2.mergedTile === null){
					SVG.appendClass(edge1.line, "merged");
					SVG.appendClass(edge2.line, "merged");
					edge1.mergedTile = entry.tile2;
					edge2.mergedTile = entry.tile1;
					edge1.mergedIndex = entry.i2;
					edge2.mergedIndex = entry.i1;
				}
			}
		}

		private cloneSelectedTiles(): Tile[]{
			const newTiles: Tile[] = [];
			const table = new Map<number, Tile>();
			for(const tile of this.tiles){
				if(!tile.selected){
					continue;
				}
				const newTile = Tile.fromTile(tile);
				table.set(tile.id, newTile);
				table.set(newTile.id, tile);

				newTiles.push(newTile);
				this.setSelected(tile, false);
			}
			for(const newTile of newTiles){
				const tile = table.get(newTile.id);
				if(tile === undefined){
					continue;
				}
				for(let i = 0; i < newTile.edges.length; i ++){
					const edge = tile.edges[i];
					if(edge.mergedTile !== null){
						const newEdge = newTile.edges[i];
						const mergedTile = table.get(edge.mergedTile.id);
						if(mergedTile !== undefined){ // always true
							newEdge.mergedTile = mergedTile;
							newEdge.mergedIndex = edge.mergedIndex;
							SVG.appendClass(newEdge.line, "merged");
						}
					}
				}
				this.addTile(newTile);
				this.setSelected(newTile, true);
			}
			return newTiles;
		}

		private readonly mouseMove = (event: PointerEvent)=>{
			for(const tile of this.tiles){
				this.setPointed(tile, false);
			}
			
			// マウスカーソルがウィンドウ外に行って戻ってきたときにクリックされ続けていなかった場合
			if(this.mode !== null && event.pointerType === "mouse" && (event.buttons & 1) === 0){
				this.mouseUp(event, false);
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			
			const rect = this.svg.getBoundingClientRect();
			const pos = Vector.construct(event.pageX - rect.left, event.pageY - rect.top);
			const onSVG = pos.x >= 0 && pos.x <= rect.width && pos.y >= 0 && pos.y <= rect.height;
			if(this.mode instanceof ModeAdding){
				if(onSVG){
					Dom.remove(this.mode.div);
					
					this.mode.svg.removeChild(this.mode.path);
					const tile = Tile.fromShape(this.mode.shape, this.mode.path, Vector.add(Vector.sub(pos, this.mode.offset), Vector.add(this.mode.shape.size, Vector.sub(Vector.construct(TileMargin * 2, TileMargin * 2), Vector.div(this.mode.shape.size, 2)))));
					this.addTile(tile);
					this.resetSelected();
					this.setSelected(tile, true);
					this.updateSelectedRect();
					
					// always true
					if(this.selectedFrame !== null){
						const newMode = new ModeMoving("editor_move", this.selectedFrame, pos);
						newMode.addTarget(tile);
						this.mode = newMode;
					}
				}else{
					this.mode.div.style.left = `${event.pageX - this.mode.offset.x}px`;
					this.mode.div.style.top = `${event.pageY - this.mode.offset.y}px`;
				}
			}else if(onSVG){
				if(this.mode instanceof ModeHolding){
					if(Vector.squaredDistance(pos, this.mode.startPos) >= MoveMargin * MoveMargin){
						if(this.mode.target !== null && !this.mode.target.selected){
							this.resetSelected();
							this.setSelected(this.mode.target, true);
							this.updateSelectedRect();
						}
						
						// always true
						if(this.selectedFrame !== null){
							const newMode = new ModeMoving(this.mode.mode, this.selectedFrame, pos);
							if(this.isCtrlDown(event)){
								for(const newTile of this.cloneSelectedTiles()){
									newMode.addTarget(newTile);
								}
							}else{
								for(const tile of this.tiles){
									if(tile.selected){
										newMode.addTarget(tile);
									}
								}
							}
							this.mode = newMode;
						}
					}
				}else if(this.mode instanceof ModeMoving){
					SVG.setAttribute(this.moveCursor, "transform", `translate(${pos.x} ${pos.y})`);
	
					const half = Vector.div(this.mode.frame.size, 2);
					const scale = Vector.construct(1.0, 1.0);
					if(this.mode.mode === "editor_move"){
						this.mode.frame.center = Vector.sub(pos, Vector.rotate(this.mode.offset, this.mode.frame.angle));
					}else if(this.mode.mode === "editor_rotate"){
						const t1 = Vector.atan(this.mode.offset);
						const t2 = Vector.atan(Vector.sub(pos, this.mode.frame.center));
						this.mode.frame.angle = t2 - t1;
						SVG.setAttribute(this.moveCursorLayer2, "transform", `rotate(${180 * this.mode.frame.angle / Math.PI})`);
					}else{
						const grabPointCands = [
							Vector.construct(Math.max(-half.x, Math.min(half.x, this.mode.offset.x)), -half.y),
							Vector.construct(Math.max(-half.x, Math.min(half.x, this.mode.offset.x)), half.y),
							Vector.construct(-half.x, Math.max(-half.y, Math.min(half.y, this.mode.offset.y))),
							Vector.construct(half.x, Math.max(-half.y, Math.min(half.y, this.mode.offset.y))),
							Vector.construct(half.x, -half.y),
							Vector.construct(half.x, half.y),
							Vector.construct(-half.x, -half.y),
							Vector.construct(-half.x, half.y),
						];
						let grabPoint = grabPointCands[0];
						{
							let m: number | null = null;
							for(const g of grabPointCands){
								const d = Vector.squaredDistance(this.mode.offset, g);
								if(m == null || d < m){
									grabPoint = g;
									m = d;
								}
							}
						}
						const mousePos = Vector.rotate(Vector.sub(pos, this.mode.frame.center), -this.mode.frame.angle);
						const targetOffset = Vector.sub(mousePos, Vector.sub(this.mode.offset, grabPoint));
						let sx = targetOffset.x / half.x;
						let sy = targetOffset.y / half.y;
						
						if(sx * this.mode.frame.size.x < ResizeMinSize){
							sx = ResizeMinSize / this.mode.frame.size.x;
						}
						if(sy * this.mode.frame.size.y < ResizeMinSize){
							sy = ResizeMinSize / this.mode.frame.size.y;
						}
						
						if(this.mode.mode === "editor_resize"){
							if(Math.abs(sx) > Math.abs(sy)){
								scale.x = scale.y = sx;
							}else{
								scale.x = scale.y = sy;
							}
						}else if(this.mode.mode === "editor_resize_x"){
							scale.x = sx;
						}else{
							scale.y = sy;
						}
						const size = Vector.hadamard(this.mode.frame.size, scale);
						this.setSelectedFrameGeometry(size);
						this.mode.frame.size = size;
						this.mode.offset = Vector.rotate(Vector.sub(pos, this.mode.frame.center), -this.mode.frame.angle);
						
						this.mode.scale = Vector.hadamard(this.mode.scale, scale);
					}
					
					this.mode.updateMatrix();
					this.mode.updateTargets();
					
					// くっつける
					this.sepalateMergedLines();
					const merge = this.findLinesToMerge();
					if(merge !== null){
						const [s0, e0, s1, e1] = merge;
						const v0 = Vector.sub(e0, s0);
						const v1 = Vector.sub(e1, s1);
						const r = Vector.length(v1) / Vector.length(v0);
						const a = Vector.atan(v1) - Vector.atan(v0);
						const m = Matrix.mulAll(Matrix.translate(s1), Matrix.rotate(a), Matrix.scale(Vector.construct(r, r)), Matrix.translate(Vector.neg(s0)));
						const center = Matrix.transform(m, this.mode.frame.center);
						const angle = this.mode.frame.angle + a;
						
						SVG.setAttribute(this.selectedRect, "transform", `translate(${center.x} ${center.y}) rotate(${180 * angle / Math.PI})`);
						
						const scale = Vector.mul(this.mode.scale, r);
						const size = Vector.mul(this.mode.frame.size, r);
						this.setSelectedFrameGeometry(size);
						this.mode.updateMatrix([center, angle, scale]);
						this.mode.updateTargets();
						this.mode.tmpTransform = { center, angle, size };
					}else{
						SVG.setAttribute(this.selectedRect, "transform", `translate(${this.mode.frame.center.x} ${this.mode.frame.center.y}) rotate(${180 * this.mode.frame.angle / Math.PI})`);
						this.mode.tmpTransform = null;
					}
					this.updateLinesToMerge();
				}else if(this.mode instanceof ModeSelecting){
					const [min, max] = getBoundingRect([pos, this.mode.startPos]);
					const size = Vector.sub(max, min);
					this.updateSelectingRect(min, size);
					
					for(const tile of this.tiles){
						this.setPointed(tile, isInRect(tile.curPolygon, min, max));
					}
				}else{
					for(let i = this.tiles.length - 1; i >= 0; i --){
						const tile = this.tiles[i];
						if(isIn(tile.curPolygon, pos)){
							this.setPointed(tile, true);
							break;
						}
					}
				}
			}
		};
		
		private calcMousePos(event: PointerEvent){
			const rect = this.svg.getBoundingClientRect();
			const pos = Vector.construct(event.pageX - rect.left, event.pageY - rect.top);
			const onSVG = pos.x >= 0 && pos.x <= rect.width && pos.y >= 0 && pos.y <= rect.height;
			return { pos, onSVG };
		}
		
		private readonly mouseDown = (event: PointerEvent) =>{
			event.preventDefault();
			event.stopPropagation();
			const { pos, onSVG } = this.calcMousePos(event);
			if(!onSVG && this.mode === null && this.pointedNewShape !== null){
				const { shape, pointsString } = this.pointedNewShape;
				// touch-action: none;の代わりにしたいけど、効かなかった…
//				this.elems.editor.setPointerCapture(event.pointerId);
				const pos = Vector.construct(event.offsetX, event.offsetY);
				const path = SVG.polygon(pointsString, "", "");
				SVG.setAttribute(path, "transform", `translate(${shape.center.x + TileMargin} ${shape.center.y + TileMargin})`);
				const curPolygon: Vector[] = [];
				for(const p of shape.polygon){
					curPolygon.push(Vector.copy(p));
				}
				const div = Dom.elem("div", { id: "editor_adding", style: { 
					position: "absolute", 
					zIndex: "3", 
					padding: "0",
					border: "0 solid transparent",
					margin: "0",
					width: shape.size.x.toString() + "px",
					height: shape.size.y.toString() + "px",
				} });
				const svg = SVG.elem("svg", { width: TileSize.x.toString(), height: TileSize.y.toString()});
				Dom.append(svg, path);
				Dom.append(div, svg);
				Dom.append(this.elems.editor, div);
				this.mode = new ModeAdding(shape, svg, path, div, pos);
				this.mouseMove(event);
			}else if(onSVG && this.mode === null && (event.pointerType !== "mouse" || event.buttons === 1)){
				if(event.pointerType !== "mouse"){
					this.mouseMove(event);
				}
				let mode: MovingModes | null = null;
				const clicked = this.getEditorClass(event.srcElement);
				let pointed = null;
				if(clicked === "editor_mirror"){
					return;
				}else if(clicked === "editor_move"){
					mode = "editor_move";
				}else if(clicked === "editor_rotate"){
					mode = "editor_rotate";
				}else if(clicked === "editor_resize"){
					mode = "editor_resize";
				}else if(clicked === "editor_resize_x"){
					mode = "editor_resize_x";
				}else if(clicked === "editor_resize_y"){
					mode = "editor_resize_y";
				}else{
					for(const tile of this.tiles){
						if(tile.pointed){
							pointed = tile;
							mode = "editor_move";
							break;
						}
					}
				}
				if(mode !== null){
					this.mode = new ModeHolding(mode, pointed, pos);
				}else{
					this.mode = new ModeSelecting(pos);
					SVG.setAttribute(this.selectingRect, "visibility", "visible");
					this.updateSelectingRect(pos, Vector.construct(0, 0));
				}
			}
		};
		
		private readonly mouseUp = (event: MouseEvent, up: boolean)=>{
			event.preventDefault();
			event.stopPropagation();
			if(this.mode instanceof ModeAdding){
				Dom.remove(this.mode.div);
				this.mode = null;
			}else if(this.mode instanceof ModeMoving){
				if(this.mode.tmpTransform !== null){
					this.setSelectedFrameGeometry(this.mode.tmpTransform.size);
					this.mode.frame.center = this.mode.tmpTransform.center;
					this.mode.frame.angle = this.mode.tmpTransform.angle;
				}
				this.mode = null;
			}else if(this.mode instanceof ModeHolding){
				if(this.isCtrlDown(event) || this.isShiftDown(event)){
					if(this.mode.target !== null){
						this.setSelected(this.mode.target, !this.mode.target.selected);
					}
				}else{
					for(const tile of this.tiles){
						if(tile.selected){
							this.setSelected(tile, false);
						}
					}
					if(this.mode.target !== null){
						this.setSelected(this.mode.target, true);
					}
				}
				this.updateSelectedRect();
				this.mode = null;
			}else if(this.mode instanceof ModeSelecting){
				if(up){
					if(this.isCtrlDown(event) || this.isShiftDown(event)){
						for(const tile of this.tiles){
							if(tile.pointed){
								this.setSelected(tile, !tile.selected);
								this.setPointed(tile, false);
							}
						}
					}else{
						for(const tile of this.tiles){
							this.setSelected(tile, tile.pointed);
							this.setPointed(tile, false);
						}
					}
					this.updateSelectedRect();
				}
				SVG.setAttribute(this.selectingRect, "visibility", "hidden");
				this.mode = null;
			}
			this.applyCursorMode();
		};
		
		private setRectGeometry(rect: SVGElement, pos: Vector, size: Vector){
			SVG.setAttribute(rect, "x", pos.x.toString());
			SVG.setAttribute(rect, "y", pos.y.toString());
			SVG.setAttribute(rect, "width", size.x.toString());
			SVG.setAttribute(rect, "height", size.y.toString());
		}
		private updateSelectingRect(pos: Vector, size: Vector){
			this.setRectGeometry(this.selectingRect, pos, size);
		}
		
		private readonly shapes: Shape[] = [];
		private readonly tiles: Tile[] = [];

		private async loadParts(){
			const request = new Request("parts.json");
			const json = await (await fetch(request)).json();
			const parts: string[] = [];
			for(const name in json){
				console.log(name);
				parts.push(json[name]);
			}
			this.importParts(parts);
		}
		
		private loading = false;
		private async loadFile(file: File){
			this.loading = true;
			try{
				const polygons = parseSVG(await file.text());
				if(typeof(polygons) !== "string"){
					this.addPolygons(polygons);
				}else{
					this.showError(polygons);
				}
			}finally{
				this.loading = false;
			}
		}
		
		private findMatchedShape(polygon: Vector[]){
			for(const shape of this.shapes){
				const fr = checkFlipRotation(shape.polygon, polygon);
				if(fr !== null){
					return { shape: shape, fr: fr };
				}
			}
			return null;
		}
		
		private pointedNewShape: { shape: Shape, pointsString: string } | null = null;
		private addPolygons(polygons: TileDataRaw[]): { shape: Shape, center: Vector, text: TileTextData | null, scale: Vector, rotation: number }[]{
			const result: { shape: Shape, center: Vector, text: TileTextData | null, scale: Vector, rotation: number }[] = [];
			const max = Vector.construct(0, 0);
			const newShapes: { shape: Shape, center: Vector, text: TileTextData | null}[] = [];
			for(const polygon of polygons){
				const shape = convertPolygonToShape(polygon.polygon);
				Vector.applyTo(Math.max, max, shape.shape.size);
				newShapes.push({ shape: shape.shape, center: shape.center, text: polygon.text });
			}

			const r = Math.min((TileSize.x - TileMargin * 2) / max.x, (TileSize.y - TileMargin * 2) / max.y);
			for(const newShapeData of newShapes){
				const newShape = newShapeData.shape;
				const match = this.findMatchedShape(newShape.polygon);
				if(match !== null){
					result.push({ shape: match.shape, center: newShapeData.center, text: newShapeData.text, scale: Vector.construct(1 / match.fr.scale.x, 1 / match.fr.scale.y), rotation: match.fr.rotation });
				}else{
					const points: string[] = [];
					Vector.mulTo(newShape.center, r);
					Vector.mulTo(newShape.size, r);
					newShape.radius *= r;
					for(const p of newShape.polygon){
						Vector.mulTo(p, r);
						points.push(`${p.x},${p.y}`);
					}
					const div = Dom.elem("div", { style: { width: (TileSize.x + TileMargin * 2).toString() + "px", height: (TileSize.y + TileMargin * 2).toString() + "px" }});
					const path = SVG.polygon(points.join(" "), "", "");
					const svg = SVG.elem("svg", { width: (newShape.size.x + TileMargin * 2).toString(), height: (newShape.size.y + TileMargin * 2).toString()});
					const g = SVG.elem("g", { transform: `translate(${newShape.center.x + TileMargin} ${newShape.center.y + TileMargin})` });
					Dom.append(g, path);
					Dom.append(g, SVG.elem("line", { stroke: "white", x1: "-5", y1: "0", x2: "5", y2: "0" }));
					Dom.append(g, SVG.elem("line", { stroke: "white", x1: "0", y1: "-5", x2: "0", y2: "5" }));
					Dom.append(svg, g);
					Dom.append(div, svg);
					Dom.append(this.elems.editor_parts, div);
					const pointsString = points.join(" ");
	
					Dom.addEventListener(svg, "pointerover", (event)=>{
						SVG.setAttribute(svg, "class", "cursor");
//						event.preventDefault();
//						event.stopPropagation();
						this.pointedNewShape = { shape: newShape, pointsString };
					});
					Dom.addEventListener(svg, "pointerout", (event)=>{
						SVG.setAttribute(svg, "class", "");
//						event.preventDefault();
//						event.stopPropagation();
						this.pointedNewShape = null;
					});
					this.shapes.push(newShape);
					result.push({ shape: newShape, center: newShapeData.center, text: newShapeData.text, scale: Vector.construct(1 / r, 1 / r), rotation: 0 });
				}
			}
			return result;
		}
		
		public static initialize(){
			new Main();
		}
	}
	
	Lib.executeOnDomLoad(Main.initialize);
}
