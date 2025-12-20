/// <reference path="./game.ts"/>

namespace UltimateSlide{
	const prefData = new Map<string, Set<string>>();
	
	const prefDataSrc: [string, string[]][] = [
		["hokkaido", ["北海道"]],
		["tohoku", ["青森", "岩手", "宮城", "秋田", "山形", "福島"]],
		["kanto", ["茨城", "栃木", "群馬", "埼玉", "千葉", "東京", "神奈川"]],
		["chubu", ["新潟", "富山", "石川", "福井", "山梨", "長野", "岐阜", "静岡", "愛知"]],
		["kinki", ["三重", "滋賀", "京都", "大阪", "兵庫", "奈良", "和歌山"]],
		["chugoku", ["鳥取", "島根", "岡山", "広島", "山口"]],
		["shikoku", ["徳島", "香川", "愛媛", "高知"]],
		["kyushu", ["福岡", "佐賀", "長崎", "熊本", "大分", "宮崎", "鹿児島"]],
		["okinawa", ["沖縄"]],
	];
	{
		const honshuAreas = new Set(["tohoku", "kanto", "chubu", "kinki", "chugoku"]);
		const all: string[] = [];
		const honshu: string[] = [];
		for(const [name, prefs] of prefDataSrc){
			prefData.set(name, new Set(prefs));
			all.push(...prefs);
			if(honshuAreas.has(name)){
				honshu.push(...prefs);
			}
		}
		prefData.set("full", new Set(all));
		prefData.set("honshu", new Set(honshu));
	}
	const prefDataCommon = {
		"full": prefData.get("full") ?? new Set<string>(),
		"kyushu": prefData.get("kyushu") ?? new Set<string>(),
		"honshu": prefData.get("honshu") ?? new Set<string>(),
		"kanto": prefData.get("kanto") ?? new Set<string>(),
		"shikoku": prefData.get("shikoku") ?? new Set<string>(),
		"chugoku": prefData.get("chugoku") ?? new Set<string>(),
		"kinki": prefData.get("kinki") ?? new Set<string>(),
	};


	export class GameJapan extends GameSVG{
		public constructor(main: Main, data: SVGData, private readonly area: string){
			const prefs = prefData.get(area);
			const tiles: TileData[] = [];
			const indexMap: (number | undefined)[] = [];
			let shrinkWidth = SHRINK_WIDTH;
			for(const [i, tile] of Lib.enumerate(data.tiles)){
				if(prefs === undefined || tile.text !== null && prefs.has(tile.text.value)){
					indexMap.push(tiles.length);
					tiles.push(tile);
				}else{
					indexMap.push(undefined);
				}
			}
			const graph: SVGGraphEntry[][] = [];
			for(const [i1, l] of Lib.enumerate(data.graph)){
				const j1 = indexMap[i1];
				if(j1 !== undefined){
					const entries: SVGGraphEntry[] = [];
					for(const e of l){
						const j2 = indexMap[e.index];
						if(j2 !== undefined){
							entries.push({ index: j2, flipRotation: e.flipRotation });
						}
					}
					graph.push(entries);
				}
			}

			let colors: number[] | null;
			if(data.colors === null){
				colors = null;
			}else{
				colors = [];
				for(const [i, c] of Lib.enumerate(data.colors)){
					const j = indexMap[i];
					if(j !== undefined){
						colors.push(c);
					}
				}
			}

			let [min, max] = calcMinMax((function*(): IterableIterator<Vector>{
				for(const tile of tiles){
					for(const p of tile.polygon){
						yield Vector.add(tile.center, p);
					}
				}
			})());
			
			if(min === undefined){ // never happened
				min = Vector.construct(0, 0);
			}
			if(max === undefined){ // never happened
				max = Vector.construct(100, 100);
			}
			switch(area){
				case "full":
					shrinkWidth = 1.0;
					break;
				case "hokkaido":
					shrinkWidth = 1.0;
					break;
				case "honshu":
					shrinkWidth = 1.0;
					break;
				case "tohoku":
					shrinkWidth = 0.5;
					break;
				case "kanto":
					shrinkWidth = 0.5;
					break;
				case "chubu":
					shrinkWidth = 0.5;
					break;
				case "kinki":
					shrinkWidth = 0.5;
					break;
				case "chugoku":
					shrinkWidth = 0.5;
					break;
				case "shikoku":
					shrinkWidth = 0.5;
					break;
				case "kyushu":
					shrinkWidth = 0.5;
					break;
				case "okinawa":
					shrinkWidth = 0.2;
					break;
			}
			
			super(main, { name: "japan" }, { tiles, min, max, graph, colors }, area === "full" ? "#japan" : `#japan-${area}`, shrinkWidth, false);
			this.spec.menu_japan_area = true;
			this.spec.menu_load_another = false;
			switch(area){
				case "full":
					Vector.addTo(this.min, this.margin);
					Vector.subFrom(this.max, this.margin);
					this.min.x -= 5;
					break;
				case "北海道":
					this.lineWidth = 1.0;
					this.fontStyle = "bold 15px sans-serif";;
					break
				case "tohoku":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "kanto":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "chubu":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "kinki":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "chugoku":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "shikoku":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "kyushu":
					this.lineWidth = 0.5;
					this.fontStyle = "bold 6px sans-serif";;
					break
				case "honshu":
					Vector.addTo(this.min, this.margin);
					Vector.subFrom(this.max, this.margin);
					this.fontStyle = "bold 8px sans-serif";;
					break
				case "okinawa":
					this.lineWidth = 0.1;
					this.fontStyle = "bold 4px sans-serif";;
					break
			}
		}
		
		private findPrefSquare(name: string){
			for(const [i, s] of Lib.enumerate(this.fieldSquares)){
				if(s.text === name){
					return i;
				}
			}
			return -1;
		}

		private findPrefTile(name: string){
			for(const [i, s] of Lib.enumerate(this.fieldSquares)){
				if(s.t.s === name){
					return i;
				}
			}
			return -1;
		}
		
		private shufflePrefsWithout(prefAll: string[], exception: Set<string>){
			const prefs: number[] = []
			for(const pref of prefAll){
				if(!exception.has(pref)){
					prefs.push(this.findPrefSquare(pref));
				}
			}
			for(let i = prefs.length - 1; i >= 0; i --){
				const j = Math.floor(Math.random() * (i + 1));
				if(i != j){
					this.simpleSwapIndex(prefs[i], prefs[j]);
				}
			}
		}
		
		
		private shuffleKyushu(){
			const prefAll = [...prefDataCommon["kyushu"]];
			const vacantPref = randomPick(prefAll);
			if(vacantPref === "長崎" || vacantPref === "佐賀"){
				// 長崎か佐賀を除外する場合は、長崎、佐賀、福岡の場所は、
				// [-, 佐賀, 福岡], [佐賀, -, 福岡], [佐賀, 福岡, -]
				// [-, 長崎, 福岡], [長崎, -, 福岡], [長崎, 福岡, -]
				// のいずれかのパターンにしかなり得ない
				const indexNagasaki = this.findPrefSquare("長崎");
				const indexSaga = this.findPrefSquare("佐賀");
				const indexFukuoka = this.findPrefSquare("福岡");
				// 空欄を3つのどこに置くか
				const r = random(3);
				if(r === 0){
					// 空欄を長崎に置く場合
					if(vacantPref === "佐賀"){
						// 佐賀が除外されているならそれを動かす
						this.simpleSwapIndex(indexNagasaki, indexSaga);
					}
				}else if(r === 1){
					// 空欄を佐賀の所に置く場合
					if(vacantPref === "長崎"){
						// 長崎が除外されているならそれを動かす
						this.simpleSwapIndex(indexNagasaki, indexSaga);
					}
				}else{
					// 空欄を福岡の所に置く場合
					if(vacantPref === "長崎"){
						// 長崎が除外されているなら、まずそれを佐賀の所に持ってくる
						this.simpleSwapIndex(indexNagasaki, indexSaga);
					}
					// 佐賀と福岡のタイルを入れ替える
					this.simpleSwapIndex(indexSaga, indexFukuoka);
				}
				// それ以外はランダム
				this.shufflePrefsWithout(prefAll, new Set(["佐賀", "長崎", "福岡"]));
			}else{
				// 長崎、佐賀以外はランダム
				this.shufflePrefsWithout(prefAll, new Set(["佐賀", "長崎"]));
			}
			return vacantPref;
		}

		private shuffleKanto(){
			const prefAll = [...prefDataCommon["kanto"]];
			const vacantPref = randomPick(prefAll);
			if(vacantPref === "神奈川"){
				// 神奈川を除外する場合は、神奈川、東京の場所は、
				// [-, 東京], [東京, -]
				// のいずれかのパターンにしかなり得ない
				const indexKanagawa = this.findPrefSquare("神奈川");
				const indexTokyo = this.findPrefSquare("東京");
				// 空欄を2つのどこに置くか
				const r = random(2);
				if(r === 0){
					// 空欄を神奈川の所に置く場合は、何もしない
				}else{
					// 空欄を東京の所に置く場合は、神奈川と東京を入れ替える
					this.simpleSwapIndex(indexKanagawa, indexTokyo);
				}
				// それ以外はランダム
				this.shufflePrefsWithout(prefAll, new Set(["神奈川", "東京"]));
			}else{
				// 神奈川以外はランダム
				this.shufflePrefsWithout(prefAll, new Set(["神奈川"]));
			}
			return vacantPref;
		}
		
		private shuffleHonshu(){
			const vacantPref = randomPick([...prefDataCommon["honshu"]]);
			
			// 兵庫をchugoku地方に置くか、それ以外に置くか
			const setChugoku = new Set(prefDataCommon["chugoku"]);
			const setKinki = new Set(prefDataCommon["kinki"]);
			if(setChugoku.has(vacantPref) || vacantPref === "兵庫" && random(2) === 0){
				// 兵庫をkinkiからchugokuに移す
				setChugoku.add("兵庫");
				setKinki.delete("兵庫");
			}
			const prefChugoku = [...setChugoku]; // ?? never happen
			const prefRest = [...setKinki, ...(prefData.get("chubu") ?? []), ...(prefData.get("kanto") ?? []), ...(prefData.get("tohoku") ?? [])]; // ?? never happen
			const prefAll = [...prefChugoku, ...prefRest];
			
			// それぞれをシャッフル
			this.shufflePrefsWithout(prefChugoku, new Set());
			this.shufflePrefsWithout(prefRest, new Set());
			
			// 空きマスはランダム
			return vacantPref;
		}
		
		public shuffle(shuffle: boolean){
			if(this.fieldSquares.length === 1){
//				this.vacant = -1;
				this.vacantTileNumber = 0;
			}else{
				if(shuffle){
					let vacantPref: string;
					if(this.main.elems.solvable.checked){
						if(this.area === "kyushu"){
							vacantPref = this.shuffleKyushu();
						}else if(this.area === "kanto"){
							vacantPref = this.shuffleKanto();
						}else if(this.area === "honshu"){
							vacantPref = this.shuffleHonshu();
						}else if(this.area === "full"){
							// 空きマスはランダム
							const prefAll = [...prefDataCommon["full"]];
							const tmpVacantPref = randomPick(prefAll);
							if(prefDataCommon["kyushu"].has(tmpVacantPref)){
								vacantPref = this.shuffleKyushu();
							}else if(prefDataCommon["honshu"].has(tmpVacantPref)){
								vacantPref = this.shuffleHonshu();
							}else if(prefDataCommon["shikoku"].has(tmpVacantPref)){
								const prefsShikoku = [...prefDataCommon["shikoku"]];
								// shikokuをシャッフル
								this.shufflePrefsWithout(prefsShikoku, new Set());
								vacantPref = randomPick(prefsShikoku);
							}else{
								vacantPref = tmpVacantPref;
							}
						}else{
							vacantPref = this.fieldSquares[random(this.fieldSquares.length)].text;
							if(this.main.elems.shuffle.checked){
								for(let i = this.fieldSquares.length - 1; i >= 0; i --){
									const j = Math.floor(Math.random() * (i + 1));
									if(i != j){
										this.simpleSwapIndex(this.fieldSquares[i].index, this.fieldSquares[j].index);
									}
								}
							}
						}
					}else{
						super.shuffle(shuffle);
						vacantPref = randomPick(this.fieldSquares).text;
					}
//					this.vacant = this.fieldSquares[this.findPrefTile(vacantPref)].index;
					this.vacantTileNumber = this.fieldSquares[this.findPrefSquare(vacantPref)].n;
					this.vacantTileText = vacantPref;
				}
			}
		}

		protected getShapeAndSize(){
			return {
				shape: "japan",
				area: this.area,
			};
		}

	}

}