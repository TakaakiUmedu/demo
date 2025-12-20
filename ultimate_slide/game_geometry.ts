namespace UltimateSlide{
	const Dom = Lib.Dom;
	const SVG = Lib.SVG;
	export type Vector = {
		x: number,
		y: number,
	};	
	
    export namespace Vector{
		const D = 0.0001;
		export function construct(x: number, y: number): Vector{
			return {x, y};
		}
		export function copy(v: Vector): Vector{
			return Vector.construct(v.x, v.y);
		}
		export function add(v1: Vector, v2: Vector): Vector{
			return Vector.construct(v1.x + v2.x, v1.y + v2.y);
		}
		export function sub(v1: Vector, v2: Vector): Vector{
			return Vector.construct(v1.x - v2.x, v1.y - v2.y);
		}
		export function mul(v: Vector, r: number): Vector{
			return Vector.construct(v.x * r, v.y * r);
		}
		export function div(v: Vector, r: number): Vector{
			return Vector.construct(v.x / r, v.y / r);
		}
		export function neg(v: Vector): Vector{
			return Vector.construct(-v.x, -v.y);
		}
		export function addTo(v1: Vector, v2: Vector): Vector{
			v1.x += v2.x;
			v1.y += v2.y;
			return v1;
		}
		export function subFrom(v1: Vector, v2: Vector): Vector{
			v1.x -= v2.x;
			v1.y -= v2.y;
			return v1;
		}
		export function mulTo(v: Vector, r: number): Vector{
			v.x *= r;
			v.y *= r;
			return v;
		}
		export function divFrom(v: Vector, r: number): Vector{
			v.x /= r;
			v.y /= r;
			return v;
		}
		export function apply(f: (v1: number, v2: number)=> number, v1: Vector, v2: Vector): Vector{
			return Vector.construct(f(v1.x, v2.x), f(v1.y, v2.y));
		}
		export function applyTo(f: (v1: number, v2: number)=> number, v1: Vector, v2: Vector): Vector{
			v1.x = f(v1.x, v2.x);
			v1.y = f(v1.y, v2.y);
			return v1;
		};
		export function hadamard(v1: Vector, v2: Vector): Vector{
			return Vector.apply((a, b)=> a * b, v1, v2);
		}
		export function dot(v1: Vector, v2: Vector): number{
			return v1.x * v2.x + v1.y * v2.y;
		}
		export function cross(v1: Vector, v2: Vector): number{
			return v1.x * v2.y - v2.x * v1.y;
		}
		export function squaredLength(v: Vector): number{
			return v.x * v.x + v.y * v.y;
		}
		export function length(v: Vector): number{
			return Math.sqrt(squaredLength(v));
		}
		export function squaredDistance(v1: Vector, v2: Vector): number{
			return squaredLength(sub(v1, v2));
		}
		export function distance(v1: Vector, v2: Vector): number{
			return length(sub(v1, v2));
		}
		export function isZero(v: Vector){
			return Math.abs(v.x) < D && Math.abs(v.y) < D;
		}
		export function atan(v: Vector){
			return Math.atan2(v.y, v.x);
		}
		export function rotate(v: Vector, a: number){
			return Vector.rotateSC(v, Math.sin(a), Math.cos(a));
		}
		export function rotateSC(v: Vector, s: number, c: number){
			return Vector.construct(v.x * c - v.y * s, v.x * s + v.y * c);
		}
		export function rotate90(v: Vector){
			return Vector.construct(-v.y, v.x);
		}
		export function normalize(v: Vector): Vector | undefined{
			const d = squaredLength(v);
			if(Math.abs(d) < D){
				return undefined;
			}
			const l = Math.sqrt(d);
			return Vector.construct(v.x / l, v.y / l);
		}
		export function fromEvent(event: MouseEvent | PointerEvent){
			return Vector.construct(event.offsetX, event.offsetY);
		}
	}

//	let _max = 0.0;

	export type RotationData = { scale: number, rotation: number };
	export type FlipRotationData = { scale: Vector, rotation: number };

	export function checkFlipRotation(polygon1: Vector[], polygon2: Vector[]): FlipRotationData | null{
		{
			const result = checkRotation(polygon1, polygon2);
			if(result !== undefined){
				return { scale: Vector.construct(result.scale, result.scale), rotation: result.rotation};
			}
		}
		{
			const polygon: Vector[] = [];
			for(const p of polygon2){
				polygon.push(Vector.construct(-p.x, p.y));
			}
			polygon.reverse();
			const resultF = checkRotation(polygon1, polygon);
			if(resultF !== undefined){
				return { scale: Vector.construct(-resultF.scale, resultF.scale), rotation: resultF.rotation};
			}
		}
		return null;
	}
	
	export function checkRotation(polygon1: Vector[], polygon2: Vector[]): RotationData | undefined{
		const n = polygon1.length;
		if(polygon2.length !== n){
			return undefined;
		}
		let a1: number | undefined = undefined;
		let i1: number | undefined = undefined;
		let l1: number | undefined = undefined;
		let s = 0;
		let m = 0;
		for(const [i, p] of Lib.enumerate(polygon1)){
			if(!Vector.isZero(p)){
				if(a1 === undefined || i1 === undefined){
					l1 = Vector.length(p);
					a1 = Vector.atan(p);
					i1 = i;
				}
				s += Vector.length(p);
				m ++;
			}
		}
		const averageLength = s / m;
		const margin = Math.pow(averageLength * 0.01, 2);
		
		if(a1 === undefined || i1 === undefined || l1 === undefined){
			return undefined;
		}
		let min: RotationData | undefined;
		for(const [i, p2] of Lib.enumerate(polygon2)){
			if(Vector.isZero(p2)){
				continue;
			}
			const a = a1 - Vector.atan(p2);
			const r = l1 / Vector.length(p2);
			const c = Math.cos(a);
			const s = Math.sin(a);
			let match = true;
			for(const [j, p2t] of Lib.enumerate(polygon2)){
				const p1t = polygon1[(i1 - i + j + n) % n];
				const p2t2 = Vector.mul(Vector.rotateSC(p2t, s, c), r);
				const sd = Vector.squaredDistance(p1t, p2t2);
				if(sd > margin){
					match = false;
					break;
				}
			}
			if(match){
				if(min === undefined || Math.abs(min.rotation) > Math.abs(a)){
					min = { scale: r, rotation: a };
				}
			}
		}
		return min;
	}

	export type Shape = {
		count: number;
		polygon: Vector[];
		center: Vector;
		size: Vector;
		radius: number;
	};
	
	export function makeSVG(width: number, height: number, shiftX: number, shiftY: number, polygons: Vector[][]){
		const svg: string[] = [`<svg version="1.1" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`];
		for(const polygon of polygons){
			const points: string[] = [];
			for(const point of polygon){
				points.push(`${point.x + shiftX},${point.y + shiftY}`);
			}
			svg.push(`<polygon points="${points.join(" ")}"></polygon>\n`);
		}
		svg.push("</svg>");
		return svg.join("");
	}
	
	export function calcDistance(l1: Vector, l2: Vector, p: Vector): number{
		const d1 = Vector.distance(l1, p);
		const d2 = Vector.distance(l2, p);
		const v1 = Vector.sub(l2, l1);
		const l = Vector.squaredLength(v1);
		if(l > 0.0001){
			const v = Vector.sub(p, l1);
			const s = Vector.dot(v1, v) / l;
			if(s < 0){
				return d1;
			}else if(s > 1){
				return d2;
			}else{
				return Math.abs(Vector.dot(Vector.rotate90(v1), v)) / Math.sqrt(l);
			}
		}else{
			return Math.min(d1, d2);
		}
	}
	
	export function convertPolygonToShape(polygon: Vector[]): { shape: Shape, center: Vector }{
		const count = polygon.length;
		const [min, max] = getBoundingRect(polygon);
		const size = Vector.sub(max, min);
		const center = Vector.construct(0, 0);
		const newPolygon: Vector[] = [];
		for(const p of polygon){
			const t = Vector.copy(p);
			Vector.addTo(center, t);
			newPolygon.push(t);
		}
		Vector.divFrom(center, count);
		let radius = 0;
		for(const p of newPolygon){
			Vector.subFrom(p, center);
			radius = Math.max(radius, Vector.squaredLength(p));
		}

		return { shape: { count, polygon: newPolygon, center: Vector.sub(center, min), size, radius: Math.sqrt(radius) }, center};
	}
	
	export type TileTextData = { value: string, center: Vector };
	export type TileDataRaw = { polygon: Vector[], text: TileTextData | null };
	export type TileData = TileDataRaw & { center: Vector };
	
	function getText(elem: SVGElement): TileTextData | null{
		let g: SVGElement | null = null;
		while(true){
			if(elem.parentNode instanceof SVGElement){
				elem = elem.parentNode;
			}else{
				break;
			}
			if(elem.tagName === "g"){
				const texts = elem.getElementsByTagName("text");
				if(texts !== null && texts.length > 0){
					const textElem = texts[0];
					const matrix = textElem.getCTM();
					const x = SVG.getAttribute(textElem, "x");
					const y = SVG.getAttribute(textElem, "y");
					if(matrix !== null && x !== null && y !== null){
						const t = new DOMPoint(parseFloat(x), parseFloat(y)).matrixTransform(matrix);
						return { value: Dom.innerText(textElem), center: Vector.construct(t.x, t.y) };
					}
				}
			}
		}
		return null;
	}
	
	class SVGParseError extends Error{
		constructor(message: string) {
			super(message); 
			this.name = 'SVGParseError';
		}
	}
	
	function convertPathData(svgPath: SVGPathElement): Vector[] | null{
		const d = SVG.getAttribute(svgPath, "d");
		if(d === null){
			return null;
		}
		const polygon: Vector[] = [];
		const data = d.split(/\s+/);
		data.reverse();
		let x = 0;
		let y = 0;
		let nextCommand: string | undefined = undefined;
		let skip = false;
		
		const pop = (): string=> {
			const v = data.pop();
			if(v === undefined){
				throw new SVGParseError(`\"d\"属性が途中で終わっているようです: d=\"${d}\"`);
			}
			return v;
		};
		const m = ()=>{
			const d = pop().split(",");
			x += parseFloat(d[0]);
			y += parseFloat(d[1]);
		};
		const M = ()=>{
			const d = pop().split(",");
			x = parseFloat(d[0]);
			y = parseFloat(d[1]);
		};
		
		while(data.length > 0){
			let command: string | undefined;
			if("0123456789-".includes(data[data.length - 1][0])){
				command = nextCommand;
			}else{
				command = pop();
			}
			if(command === undefined){
				throw new SVGParseError(`path要素の\"d\"属性が不正です。コマンド以外から始まっているかも知れません: d=\"${d}\"`);
			}else if(command === "m"){
				m();
				nextCommand = "l";
			}else if(command === "M"){
				M();
				nextCommand = "L";
			}else if("LlHhVv".includes(command)){
				polygon.push(Vector.construct(x, y));
				if(command === "H"){
					x = parseFloat(pop());
				}else if(command === "h"){
					x += parseFloat(pop());
				}else if(command === "V"){
					y = parseFloat(pop());
				}else if(command === "v"){
					y += parseFloat(pop());
				}else if(command === "l"){
					m();
				}else if(command === "L"){
					M();
				}
				polygon.push(Vector.construct(x, y));
				nextCommand = command;
			}else if(command === "z" || command === "Z"){
			}else{
				throw new Error(`path要素の\"d\"属性のパスコマンド\"${command}\"には対応していません。このツールで読み込むためには直線のみでpathを作って下さい: d=\"${d}\"`);
			}
		}
		if(polygon.length === 0){
			return null;
		}
		
		const result = [];
		for(const [i, p] of Lib.enumerate(polygon)){
			const p0 = polygon[(i - 1 + polygon.length) % polygon.length];
			if(p0.x !== p.x || p0.y !== p.y){
				result.push(p);
			}
		}
		if(result.length === 0){
			return null;
		}
		return result;
	}
	
	export function parseSVG(svg: string): TileDataRaw[] | string{
		const dummy = Dom.elem("iframe", { style: { width: "10%", height: "10%", overflow: "hidden", visibility: "invisible", position: "absolute" } });
		dummy.sandbox.add("allow-same-origin");
		
		Dom.append(document.body, dummy);
		if(dummy.contentDocument === null){
			return "内部エラーでSVGファイルを読み込めませんでした";
		}
		
		let svgPolygons: unknown;
		let svgPaths: unknown;
		try{
			const parser = new DOMParser();
			const data = parser.parseFromString(svg, "image/svg+xml");

			const parseError = data.querySelector("parsererror");
			if(parseError){
				return "SVGファイルとしてパースできませんでした";
			}
			const root = data.documentElement;
			dummy.contentDocument.body.appendChild(root);
			svgPolygons = root.getElementsByTagName("polygon");
			svgPaths = root.getElementsByTagName("path");
			const polygons: TileDataRaw[] = [];
			
			if(svgPolygons instanceof HTMLCollection){
				for(let i = 0; i < svgPolygons.length; i ++){
					const svgPolygon = svgPolygons[i];
					if(!(svgPolygon instanceof SVGPolygonElement)){
						continue;
					}
					const matrix = svgPolygon.getCTM();
					if(matrix === null){
						throw new SVGParseError("\"polygon\"要素の変換行列を取得できませんでした");
					}
					
					const polygon: Vector[] = [];
					for(let j = 0; j < svgPolygon.points.length; j ++){
						const point = svgPolygon.points[j]
						const t = new DOMPoint(point.x, point.y).matrixTransform(matrix);
						const v = Vector.construct(t.x, t.y);
						polygon.push(v);
					}
					polygons.push({ polygon, text: getText(svgPolygon) });
				}
			}
	
			if(svgPaths instanceof HTMLCollection){
				for(let i = 0; i < svgPaths.length; i ++){
					const svgPath = svgPaths[i];
					if(!(svgPath instanceof SVGPathElement)){
						continue;
					}
					const matrix = svgPath.getCTM();
					if(matrix === null){
						throw new SVGParseError("\"path\"要素の変換行列を取得できませんでした");
					}
					
//					console.log(SVG.getAttribute(svgPath, "transform"), matrix);
					const polygonTmp = convertPathData(svgPath);
					if(polygonTmp !== null){
						const polygon: Vector[] = [];
						for(const p of polygonTmp){
							const t = new DOMPoint(p.x, p.y).matrixTransform(matrix);
							polygon.push(Vector.construct(t.x, t.y));
						}
						polygons.push({ polygon, text: getText(svgPath) });
					}
				}
			}
	
			for(const polygon of polygons){
				if(!isClockwize(polygon.polygon)){
					polygon.polygon.reverse();
				}
			}
	
			return polygons;
		}catch(e){
			return `SVGファイルのパースに失敗しました。${e.message}`;
		}finally{
			Dom.remove(dummy);
		}
	}

	export function isIn(polygon: Vector[], pos: Vector): boolean{
		let prev = Vector.normalize(Vector.sub(polygon[polygon.length - 1], pos));
		if(prev === undefined){
			return true;
		}
		let a = 0;
		for(const p of polygon){
			const v = Vector.normalize(Vector.sub(p, pos));
			if(v === undefined){
				return true;
			}
			const d = Vector.dot(prev, v);
			const t = d < 1 ? Math.acos(d) : 0; 
			if(Vector.cross(prev, v) < 0){
				a -= t;
			}else{
				a += t;
			}
			prev = v;
		}
		return Math.abs(a) > Math.PI;
	}
	
	export function isClockwize(polygon: Vector[]){
		let a = 0;
		for(let i = 0; i < polygon.length; i ++){
			const p1 = polygon[i];
			const p2 = polygon[(i + 1) % polygon.length];
			a += p1.x * p2.y - p2.x * p1.y;
		}
		return a > 0;
	}
	
	export function getBoundingRect(polygon: Vector[]): [Vector, Vector]{
		const min = Vector.copy(polygon[0]);
		const max = Vector.copy(polygon[0]);
		for(let i = 1; i < polygon.length; i ++){
			const p = polygon[i];
			Vector.applyTo(Math.min, min, p);
			Vector.applyTo(Math.max, max, p);
		}
		return [min, max];
	}

	export function isInRect(polygon: Vector[], topLeft: Vector, bottomRight: Vector){
		for(const p of polygon){
			if(p.x < topLeft.x || p.x > bottomRight.x || p.y < topLeft.y || p.y > bottomRight.y){
				return false;
			}
		}
		return true;
	}

	export type Matrix = [number, number, number, number, number, number];
	
    export namespace Matrix{	
		export function identity(): Matrix{
			return [1, 0, 0, 0, 1, 0];
		}
		export function construct(a: number, b: number, c: number, d: number, e: number, f: number): Matrix{
			return [a, b, c, d, e, f];
		}
		export function translate(v: Vector): Matrix{
			return [1, 0, v.x, 0, 1, v.y];
		}
		export function scale(v: Vector): Matrix{
			return [v.x, 0, 0, 0, v.y, 0];;
		}
		export function rotate(t: number): Matrix{
			const cos = Math.cos(t);
			const sin = Math.sin(t);
			return [cos, -sin, 0, sin, cos, 0];
		}
		export function mul(m1: Matrix, m2: Matrix): Matrix{
			return [
				m1[0] * m2[0] + m1[1] * m2[3],
				m1[0] * m2[1] + m1[1] * m2[4],
				m1[0] * m2[2] + m1[1] * m2[5] + m1[2],
				m1[3] * m2[0] + m1[4] * m2[3],
				m1[3] * m2[1] + m1[4] * m2[4],
				m1[3] * m2[2] + m1[4] * m2[5] + m1[5],
			];
		}
		export function mulAll(...m: Matrix[]): Matrix{
			if(m.length > 0){
				let result = m[0];
				for(let i = 1; i < m.length; i ++){
					result = Matrix.mul(result, m[i]);
				}
				return result;
			}else{
				return Matrix.identity();
			}
		}
		export function transform(m: Matrix, v: Vector): Vector{
			return Vector.construct(m[0] * v.x + m[1] * v.y + m[2], m[3] * v.x + m[4] * v.y + m[5]);
		}
		export function inv(m: Matrix): Matrix{
			const d = m[0] * m[4] - m[1] * m[3];
//			if(d === 0.0){
//				return null;
//			}
			return [
				m[4] / d,
				-m[1] / d,
				(m[1] * m[5] - m[2] * m[4]) / d,
				-m[3] / d,
				m[0] / d,
				(-m[0] * m[5] + m[2] * m[3]) / d,
			];
		}
		export function toCSS(m: Matrix){
			return `matrix(${m[0]} ${m[3]} ${m[1]} ${m[4]} ${m[2]} ${m[5]})`;
		}
		export function getTranslate(m: Matrix){
			return Vector.construct(m[2], m[5]);
		}
	}

	export function shrinkPolygon(polygon: Vector[], width: number): Vector[]{
		const result: Vector[] = [];

		let lines: { a: number, b: number, c: number}[] = [];

		let p0 = polygon[polygon.length - 1];
		for(let i = 0; i < polygon.length; i ++){
			const p1 = polygon[i];
			const vx = p1.x - p0.x;
			const vy = p1.y - p0.y;
			const d = Math.sqrt(vx * vx + vy * vy);
			if(Math.abs(d) < 0.001){
				continue;
			}
			const dx = -width * vy / d;
			const dy = width * vx / d;
			const x0 = p0.x + dx;
			const y0 = p0.y + dy;
			lines.push({ a: vy, b: vx, c: vx * y0 - vy * x0 });
			p0 = p1;
		}
		if(lines.length >= 2){
			let l0 = lines[lines.length - 1];
			for(let i = 0; i < lines.length; i ++){
				const l1 = lines[i];
				const d = l1.a * l0.b - l0.a * l1.b;
				if(Math.abs(d) < 0.0001){
					continue;
				}
				const x = (l1.b * l0.c - l0.b * l1.c) / d;
				const y = (l1.a * l0.c - l0.a * l1.c) / d;
				result.push({x, y});
				l0 = l1;
			}
		}

		return result;
	}

	export function calcMinMax(iterator: IterableIterator<Vector>) : [Vector, Vector] | [undefined, undefined]{
		let minX: number | undefined;
		let minY: number | undefined;
		let maxX: number | undefined;
		let maxY: number | undefined;
		for(const v of iterator){
			if(minX === undefined || minX > v.x){
				minX = v.x;
			}
			if(maxX === undefined || maxX < v.x){
				maxX = v.x;
			}
			if(minY === undefined || minY > v.y){
				minY = v.y;
			}
			if(maxY === undefined || maxY < v.y){
				maxY = v.y;
			}
		}
		if(minX !== undefined && minY !== undefined && maxX !== undefined && maxY !== undefined){
			return [Vector.construct(minX, minY), Vector.construct(maxX, maxY)];
		}else{
			return [undefined, undefined];
		}
	}
	
	export function sumVectors(iterator: IterableIterator<Vector> | Vector[]): Vector{
		const sum = Vector.construct(0, 0);
		for(const v of iterator){
			Vector.addTo(sum, v);
		}
		return sum;
	}
	
	export function calcCenter(points: Vector[]): Vector{
		return Vector.div(sumVectors(points), points.length);
	}
	
	/* ポリゴン間のモーフィング*/
	
	// ポリゴンの頂点0を始点として、各頂点を{ 始点からその点までの辺の長さの合計 / 辺の長さの総延長, その点の座標 }に変換して保持するための型
	export type MorphPoint = { distance: number, position: Vector };
	
	// 各ポリゴン毎に作るモーフィング用データ作成用の中間データ
	// ↑の配列と、x軸をdistance、y軸をangleと、始点を原点としたグラフで、各頂点を表す座標を通り傾きMath.PIの直線のy切片の平均を、angleとして保持するための型
	export type MorphPolygonData = { angle: number, points: MorphPoint[] };
	
	// 2つのポリゴンのデータを混ぜて保持するための型。sideは0か1で、どちらのポリゴンに属するデータなのかを記録する
	type MorphPolygonDataTmp = { distance: number, position: Vector, side: number };
	
	// モーフィング用の頂点1個のデータ
	export type MorphData = { point1: Vector, point2: Vector };
	
	// ポリゴンをモーフィングデータ作成用の中間データに変換
	export function calculateMorphPolygonData(polygon: Vector[]): MorphPolygonData{
		// 結果を保持する配列
		const data: MorphPoint[] = [];
		
		// 切片計算のために各頂点の角度を保存しておく配列
		const angles: number[] = [];
		
		// 処理中の頂点の角度と、始点からの辺の長さの合計を保持する関数
		let angle = Vector.atan(polygon[0]);
		let distance = 0;

		// 頂点までの辺の長さの合計を、総延長が1になるよう修正しつつ、切片の平均を求めるため、とりあえず合計を求める
		let sumAngles = 0;
		
		// 頂点を順に処理
		for(const [i, p0] of Lib.enumerate(polygon)){
			// 一旦、距離をそのままの値で記録。その座標も記録。角度も保存
			data.push({ distance, position: p0 });
			angles.push(angle);
			
			// 角度と距離を次の頂点の分に更新
			// 次の頂点を取る
			const p1 = polygon[(i + 1) % polygon.length];
			
			// 今の頂点の向きが(1, 0)になるよう、次の頂点を逆回転させてから、その角度を取得
			// (計算効率悪そうだけど、逆回転している辺や、360度を超えたときの処理の場合分けを避けるため)
			const p2 = Vector.rotate(p1, -Vector.atan(p0));
			const a = Vector.atan(p2);
			const l = Vector.distance(p0, p1);
			
			sumAngles += (angle + a / 2) * l;
			
			// 角度・距離の更新
			angle += a;
			distance += l;
		}
		
		for(const p of data){
			p.distance /= distance;
		}
		
		// 切片の平均と、求めたデータを返す
		return { angle: sumAngles / distance, points: data};
	}
	
	// 中間データ2つから、モーフィング用のデータに変換
	export function calculateMorphData(data1: MorphPolygonData, data2: MorphPolygonData): MorphData[]{
		const c1 = data1.points.length;
		const c2 = data2.points.length;
		// 2つのデータの切片の平均から、2つ目のデータをどれだけずらせば、平均のグラフが重なるか? をrに求める
		const a1 = data1.angle;
		const a2 = data2.angle;
		const shift = (a2 - a1) / (Math.PI * 2);
		
		const makeGetFunc = (data: MorphPoint[], shift: number)=> {
			return (i: number): MorphPoint=> {
				let v = shift;
				while(i >= data.length){
					v += 1;
					i -= data.length;
				}
				const p = data[i];
				return { distance: p.distance + v, position: p.position };
			};
		};
		
		const get1 = makeGetFunc(data1.points, 0);
		const get2 = makeGetFunc(data2.points, shift);
		
		const forward = (get: (i: number)=> MorphPoint, o: MorphPoint): [number, MorphPoint]=> {
			let s = 0;
			let p = get(s);
			while(true){
				const n = get(s + 1);
				if(n.distance < o.distance){
					p = n;
					s ++;
				}else{
					return [s, p];
				}
			}
		};
		
		let [s1, p1] = forward(get1, get2(0));
		let [s2, p2] = forward(get2, p1);
		
		// 最終的なモーフィング用のデータを格納するための配列
		const result: { point1: Vector, point2: Vector }[] = [];
		let i1 = 0;
		let i2 = 0;
		while(i1 < c1 || i2 < c2){
			if(p1.distance <= p2.distance){
				i1 ++;
				const n1 = get1(s1 + i1);
				const v = (n1.distance - p1.distance);
				while(true){
					let r = v != 0 ? (p2.distance - p1.distance) / v : 0.5;
					if(r < 0){
						r = 0;
					}else if(r > 1){
						r = 1;
					}
//					r = 0.5;
					result.push({ point1: Vector.add(Vector.mul(p1.position, 1 - r), Vector.mul(n1.position, r)), point2: p2.position });
					const n2 = get2(s2 + i2 + 1);
					if(n2.distance >= n1.distance){
						break;
					}
					p2 = n2;
					i2 ++;
				}
				p1 = n1;
			}else{
				i2 ++;
				const n2 = get2(s2 + i2);
				const v = (n2.distance - p2.distance);
				while(p1.distance < n2.distance){
					let r = v != 0 ? (p1.distance - p2.distance) / v : 0.5;
					if(r < 0){
						r = 0;
					}else if(r > 1){
						r = 1;
					}
//					r = 0.5;
					result.push({ point1: p1.position, point2: Vector.add(Vector.mul(p2.position, 1 - r), Vector.mul(n2.position, r)) });
					const n1 = get1(s1 + i1 + 1);
					if(n1.distance >= n2.distance){
						break;
					}
					p1 = n1;
					i1 ++;
				}
				p2 = n2;
			}
		}
		return result;
	}
	
	export function initializeErrorPanel(){
		const error_panel = Dom.get(HTMLElement, "error_panel");
		Dom.addEventListener(error_panel, "dblclick", ()=> {
			Dom.removeClass(error_panel, "show");
			Dom.clear(error_panel);
		});
		return (error: string)=> {
			if(error_panel.firstChild === null){
				Dom.append(error_panel, error);
			}else{
				Dom.append(error_panel, Dom.elem("br"), error);
			}
			Dom.appendClass(error_panel, "show");
		};
	}
	
	export class DoubleMap<K1, K2, V>{
		private readonly table: Map<K1, Map<K2, V[]>> = new Map();
		public constructor(){
		}
		public add(k1: K1, k2: K2, v: V): void{
			const t = this.table.get(k1);
			if(t === undefined){
				const t = new Map<K2, V[]>();
				t.set(k2, [v]);
				this.table.set(k1, t);
			}else{
				const l = t.get(k2);
				if(l === undefined){
					t.set(k2, [v]);
				}else{
					l.push(v);
				}
			}
		}
		public get(k1: K1, k2: K2): V[]{
			const t = this.table.get(k1);
			if(t !== undefined){
				const l = t.get(k2);
				if(l !== undefined){
					return l;
				}
			}
			return [];
		}
	}
	
	export type SVGGraphEntry = { index: number, flipRotation: FlipRotationData | null };
	
	export type SVGData = {
		tiles: TileData[],
		min: Vector,
		max: Vector,
		graph: SVGGraphEntry[][],
		colors: number[] | null,
	};
	
	export function readSVGData(svg: string): SVGData | string{
		const tilesRaw = parseSVG(svg);
		if(typeof(tilesRaw) === "string"){
			return `ファイルエラー: ${tilesRaw}`;
		}
		if(tilesRaw.length === 0){
			return "pathやpolygonが含まれていないファイルです";
		}
		const [min, max] = calcMinMax((function*(): IterableIterator<Vector>{
			for(const tile of tilesRaw){
				for(const p of tile.polygon){
					yield p;
				}
			}
		})());
		if(min === undefined || max === undefined){
			return "有効なpathやpolygonが含まれていないファイルです";
		}
		const size = Vector.sub(max, min);
		const s = Math.min(size.x, size.y);

		const tiles: TileData[] = [];
		for(const tile of tilesRaw){
			const polygon: Vector[] = [];
			const center = calcCenter(tile.polygon);
			for(const p of tile.polygon){
				polygon.push(Vector.sub(p, center));
			}
			tiles.push({ polygon, text: tile.text, center });
		}

		const graph = createConnectionGraph(s * 0.001, tilesRaw, tiles);
		const colors = findColorSetting(graph);
		return { tiles, min, max, graph, colors };
	}
	
	export function createConnectionGraph(margin: number, tilesRaw: TileDataRaw[], tiles: TileData[]): SVGGraphEntry[][]{
		const table = new DoubleMap<number, number, [number, number]>();
		const graph: SVGGraphEntry[][] = [];
		
		for(const [i, tile] of Lib.enumerate(tilesRaw)){
			for(const [j, p] of Lib.enumerate(tile.polygon)){
				table.add(Math.floor(p.x / margin), Math.floor(p.y / margin), [i, j]);
			}
			graph.push([]);
		}
		
		for(const [i1, tile1] of Lib.enumerate(tilesRaw)){
			for(const [j1, p11] of Lib.enumerate(tile1.polygon)){
				const polygon1 = tile1.polygon;
				const p12 = polygon1[(j1 + 1) % polygon1.length];
				const x = Math.floor(p12.x / margin);
				const y = Math.floor(p12.y / margin);
				
				for(let ty = y - 1; ty <= y + 1; ty ++){
					for(let tx = x - 1; tx <= x + 1; tx ++){
						for(const [i2, j21] of table.get(tx, ty)){
							if(i1 >= i2){
								continue;
							}
							const polygon2 = tilesRaw[i2].polygon;
							const j22 = (j21 + 1) % polygon2.length;
							const p21 = polygon2[j21];
							const d1 = Vector.distance(p12, p21);
							if(d1 > margin){
								continue;
							}
							const p22 = polygon2[j22];
							const d2 = Vector.distance(p11, p22);
							if(d2 > margin){
								continue;
							}
							
							const fr1 = checkFlipRotation(tiles[i2].polygon, tiles[i1].polygon);
							const fr2 = fr1 !== null ? { scale: Vector.construct(1 / fr1.scale.x, 1 / fr1.scale.y), rotation: -fr1.rotation } : null;
							
							graph[i1].push({ index: i2, flipRotation: fr1 });
							graph[i2].push({ index: i1, flipRotation: fr2 });
						}
					}
				}
			}
		}
		return graph;
	}


	const candsTable: number[][] = [];
	{
		for(let i = 0; i < 16; i ++){
			const l: number[] = [];
			for(let j = 0; j < 4; j ++){
				const b = 1 << j;
				if((i & b) !== 0){
					l.push(b);
				}
			}
			candsTable.push(l);
		}
	}
	function setColorTableValue(graph: SVGGraphEntry[][], v: number, b: number, table: number[], queue: number[][]): boolean{
		for(const n of graph[v]){
			let t = table[n.index];
			if((t & b) !== 0){
				t ^= b;
				if(t === 0){
					return false;
				}
				queue[candsTable[t].length].push(n.index);
				table[n.index] = t;
			}
		}
		table[v] = b;
		return true;
	}

	export function findColorSetting(graph: SVGGraphEntry[][]){
		const n = graph.length;
		
		function fill(c: number): number[] | false{
			const queue: number[][] = [];
			for(let i = 0; i <= c; i ++){
				queue.push([]);
			}
			
			let table: number[] = [];
			const all = (1 << c) - 1;
			for(let i = 0; i < n; i ++){
				table.push(all);
				queue[c].push(i);
			}
			
			function calc(table: number[], queue: number[][]): number[] | false{
				while(true){
					let ended = true;
					for(let l = 1; l <= c; l ++){
						const v = queue[l].pop();
						if(v !== undefined){
							ended = false;
							const cands = candsTable[table[v]];
							if(cands.length !== l){
								continue;
							}
							if(cands.length === c){
								if(!setColorTableValue(graph, v, 1, table, queue)){
									return false; // never happen
								}
								const neighbors = graph[v];
								if(neighbors.length > 0){
									if(!setColorTableValue(graph, neighbors[0].index, 2, table, queue)){
										return false; // never happen
									}
								}
							}else{
								for(const [i, b] of Lib.enumerate(cands)){
									if(i < cands.length - 1){
										const tmpTable = [...table];
										const tmpQueue: number[][] = [];
										for(const q of queue){
											tmpQueue.push([...q]);
										}
										if(setColorTableValue(graph, v, b, tmpTable, tmpQueue)){
											const result = calc(tmpTable, tmpQueue);
											if(result !== false){
												return result;
											}
										}
									}else{
										if(!setColorTableValue(graph, v, b, table, queue)){
											return false;
										}
									}
								}
							}
							break;
						}
					}
					if(ended){
						break;
					}
				}
				return table;
			}
			return calc(table, queue);
		}
		for(let c = 2; c <= 4; c ++){
			const result = fill(c);
			if(result !== false){
				const color: number[] = [];
				for(let b of result){
					let j = 0;
					while(b !== 1){
						b >>= 1;
						j ++;
					}
					color.push(j);
				}
				return color;
			}
		}
		return null;
	}
/*
	export function findColorSetting(graph: SVGGraphEntry[][]){
		const n = graph.length;
		
		function fill(c: number): number[] | false{
			let table: number[] = [];
			const all = (1 << c) - 1;
			for(let i = 0; i < n; i ++){
				table.push(all);
			}
			
			const queue: number[][] = [];
			for(let i = 0; i <= c; i ++){
				queue.push([]);
			}
			
			const find = (table: number[]): number[] | true | false=> {
				let found = false;
				for(let v1 = 0; v1 < n; v1 ++){
					if(table[v1] === all){
						table[v1] = 1;
						const l = graph[v1];
						for(const v2 of l){
							table[v2.index] = 2;
							queue[1].push(v1);
							queue[1].push(v2.index);
							found = true;
							break;
						}
						if(found){
							break;
						}
					}
				}
				if(!found){
					return true;
				}
				
				const calc = (table: number[], queue: number[][]): number[] | false=> {
					while(true){
						let ended = true;
						for(let l = 1; l <= c; l ++){
							const q = queue[l];
							const v = q.pop();
							if(v !== undefined){
								ended = false;
								const cands = candsTable[table[v]];
								if(cands.length !== l){
									continue;
								}
								if(cands.length === 0){
									return false;
								}
								for(const [i, b] of Lib.enumerate(cands)){
									if(i < cands.length - 1){
										const tmpTable = [...table];
										const tmpQueue: number[][] = [];
										for(const q of queue){
											tmpQueue.push([...q]);
										}
										if(setColorTableValue(graph, v, b, tmpTable, tmpQueue)){
											tmpTable[v] = b;
											const result = calc(tmpTable, tmpQueue);
											if(result !== false){
												return result;
											}
										}
									}else{
										if(!setColorTableValue(graph, v, b, table, queue)){
											return false;
										}
									}
								}
								break;
							}
						}
						if(ended){
							break;
						}
					}
					return table;
				};
				return calc(table, queue);
			};
			while(true){
				const result = find(table);
				if(result === false){
					return false;
				}else if(result === true){
					return table;
				}else{
					table = result;
				}
			}
		}
		for(let c = 2; c <= 4; c ++){
			const result = fill(c);
			if(result !== false){
				const color: number[] = [];
				for(let b of result){
					let j = 0;
					while(b !== 1){
						b >>= 1;
						j ++;
					}
					color.push(j);
				}
				return color;
			}
		}
		return null;
	}
*/

	export async function readFile(input: HTMLInputElement): Promise<{ filename: string, content: string }>{
		if(input.files === null){
			return Promise.reject("ファイルがありません");
		}
		const file = input.files[0];
		input.value = "";
		if(file === undefined){
			return Promise.reject("ファイルがありません");
		}
		const filename = file.name;
		const reader = new FileReader();
		return new Promise((accept, reject)=> {
			reader.addEventListener("loadend", () => {
				if(reader.result !== null && typeof(reader.result) === "string"){
					accept({ filename, content: reader.result });
				}else{
					reject("ファイルを読み込みませんでした");
				}
			});
			reader.readAsText(file);
		});
	}
	
	export async function loadFile(): Promise<{ filename: string, content: string } | false>{
		return new Promise((accept, _)=> {
			const input = Dom.elem("input", { type: "file", style: { display: "none", visibility: "hidden", position: "fixed", width: "1px", height: "1px", overflow: "hidden" }});
			Dom.addEventListener(input, "change", ()=> {
				Dom.remove(input);
				accept(readFile(input));
			});
			Dom.addEventListener(input, "cancel", ()=> {
				Dom.remove(input);
				accept(false);
			});
			Dom.append(document.body, input);
			input.click();
		});
	}
	
	export function random(n: number){
		return Math.floor(Math.random() * n);
	}
	export function randomPick<T>(l: T[]): T{
		return l[Math.floor(Math.random() * l.length)];
	}

	/*		
	function check(m1: Matrix, m2: Matrix){
		let d = 0;
		for(let i = 0; i < Math.max(m1.length, m2.length); i ++){
			d += Math.abs(m1[i] - m2[i]);
		}
		console.log("error: ", d, m1, m2);
	}
	for(let i = 0; i < 100; i ++){
		let m1 = Matrix.identity();
		for(let j = 0; j < m1.length; j ++){
			m1[j] += Math.random();
		}
		const m2 = Matrix.inv(m1);
		if(m2 !== null){
	//		check(Matrix.mul(m1, Matrix.identity()), Matrix.mul(m1, Matrix.mul(m2, m1)));
			check(Matrix.mul(m1, Matrix.mul(m2, m1)), m1);
		}
	}
	*/

}