(function(){
	if(self.LIB == undefined){
		LIB = new Object;
	}


	var USER_AGENT_PARSER_IE = new RegExp("MSIE ([0-9]+)");
	var USER_AGENT_PARSER_FIREFOX = new RegExp("Firefox");
	var USER_AGENT_PARSER_SAFARI = new RegExp("Safari");
	var USER_AGENT_PARSER_SAFARI = new RegExp("Safari");
	var USER_AGENT_PARSER_GECKO = new RegExp("Gecko");
	var USER_AGENT_PARSER_OPERA = new RegExp("Opera");
	var USER_AGENT_PARSER_KONQUEROR = new RegExp("Konqueror");
	
	var gUserAgent     = null;
	var gTouchDevice = false;

	var UA_NOT_SUPPORTED = 0;
	var UA_IE6           = 1;
	var UA_IE7           = 2;
	var UA_IE8           = 3;
	var UA_FIREFOX       = 4;
	var UA_SAFARI        = 5;
	var UA_GECKO         = 6;
	var UA_OPERA         = 7;
	var UA_KONQUEROR     = 8;
	var UA_IE9           = 9;
	var UA_IE10          = 10;
	var UA_IE11          = 11;
	
	function set_user_agent(){
		var user_agent = navigator.userAgent;
		if(user_agent.match(USER_AGENT_PARSER_IE)){
			if(document.documentMode){
				if(document.documentMode == 11){
					gUserAgent = UA_IE11;
				}else if(document.documentMode == 10){
					gUserAgent = UA_IE9;
				}else if(document.documentMode == 9){
					gUserAgent = UA_IE9;
				}else if(document.documentMode == 8){
					gUserAgent = UA_IE8;
				}else{
					gUserAgent = UA_IE7;
				}
			}else if(RegExp.$1 == "9"){
				gUserAgent = UA_IE9;
			}else if(RegExp.$1 == "8"){
				gUserAgent = UA_IE8;
			}else if(RegExp.$1 == "7"){
				gUserAgent = UA_IE7;
			}else{
				gUserAgent = UA_IE6;
			}
		}else if(user_agent.match(USER_AGENT_PARSER_SAFARI)){
			gUserAgent = UA_SAFARI;
			if(user_agent.match(/iPad/) || user_agent.match(/iPhone/)){
				gTouchDevice = true;
			}
		}else if(user_agent.match(/like Gecko/)){
			if(user_agent.match(/rv:11/)){
				gUserAgent = UA_IE11;
			}else{
				gUserAgent = UA_IE9;
			}
		}else if(user_agent.match(USER_AGENT_PARSER_FIREFOX)){
			gUserAgent = UA_FIREFOX;
		}else if(user_agent.match(USER_AGENT_PARSER_KONQUEROR)){
			gUserAgent = UA_KONQUEROR;
		}else if(user_agent.match(USER_AGENT_PARSER_GECKO)){
			gUserAgent = UA_GECKO;
		}else if(user_agent.match(USER_AGENT_PARSER_OPERA)){
			gUserAgent = UA_OPERA;
		}else{
			gUserAgent = UA_NOT_SUPPORTED;
			return false;
		}
	}

	var gDebgugWindow = null;

	function debug_output(){
		var message = arguments_to_message(arguments);
		var p_element = document.createElement("p");
		p_element.appendChild(document.createTextNode(message));

		var debug_window_div = document.getElementById("debug_window");
		if(debug_window_div){
			debug_window_div.appendChild(p_element);
		}else{
			if(gDebgugWindow == null){
				var div = document.createElement("div");
				div.style.position = "absolute";
				div.style.borderStyle = "solid";
				div.style.borderColor = "black";
				div.style.borderWidth = "2px";
				div.style.padding = "0px";
				div.style.backgroundColor = "white";
				div.style.color = "black";
				div.style.fontSize = "small";
				div.style.fontFamily = "monospace";
				
				document.body.appendChild(div);
				
				gDebgugWindow = div;
			}
			p_element.style.border = "0px";
			p_element.style.margin = "0px";
			p_element.style.padding = "0px";
			p_element.style.textIndent = "0px";
			gDebgugWindow.style.top = to_px(get_scroll_top());
			if(gDebgugWindow.firstChild != null){
				gDebgugWindow.insertBefore(p_element,gDebgugWindow.firstChild);
			}else{
				gDebgugWindow.appendChild(p_element);
			}
		}
	}

	function info_output(){
		var message = arguments_to_message(arguments);
		var p_element = document.createElement("p");
		p_element.appendChild(document.createTextNode(message));
		var info_div = document.getElementById("info");
		if(info_div){
			info_div.appendChild(p_element);
		}else{
			document.body.appendChild(p_element);
		}
	}

	function arguments_to_message(args){
		var message = "";
		if(args.length > 0){
			message = args[0];
			for(var i = 1; i < args.length; i ++){
				message += "," + args[i];
			}
		}
		return message;
	}

	function to_px(val){
		if(val > 0.1){
			return "" + Math.floor(val) + "px";
		}else{
			return "0px";
		}
	}
	function to_px_m(val){
		return "" + Math.floor(val) + "px";
	}

	function get_scroll_top(){
		if(gUserAgent == UA_OPERA){
			return document.body.scrollTop;
		}else if(gUserAgent == UA_FIREFOX || gUserAgent == UA_SAFARI || gUserAgent == UA_KONQUEROR || gUserAgent == UA_GECKO){
			return window.pageYOffset;
		}else{
			return document.documentElement.scrollTop;
		}
	}
	function get_scroll_left(){
		if(gUserAgent == UA_OPERA){
			return document.body.scrollLeft;
		}else if(gUserAgent == UA_FIREFOX || gUserAgent == UA_SAFARI || gUserAgent == UA_KONQUEROR || gUserAgent == UA_GECKO){
			return window.pageXOffset;
		}else{
			return document.documentElement.scrollLeft;
		}
	}
	function get_client_height(){
		if(gUserAgent == UA_OPERA){
			return document.body.clientHeight;
		}else if(gUserAgent == UA_FIREFOX || gUserAgent == UA_SAFARI || gUserAgent == UA_KONQUEROR || gUserAgent == UA_GECKO){
			return window.innerHeight;
		}else if(gUserAgent == UA_IE8 || gUserAgent == UA_IE6){
			return document.documentElement.clientHeight;
		}else{
			return document.documentElement.clientHeight;
		}
	}
	
	function get_client_width(){
		return document.getElementsByTagName("body")[0].offsetWidth;
	}
	
	function execute_on_load(handler){
		var initialized = false;
		var func = function(){
			if(initialized){
				return;
			}
			initialized = true;
			handler();
		}
		document.addEventListener("DOMContentLoaded", func, false);
		document.addEventListener("load", func, false);
		if(document.body && document.body.readyState == "complete"){
			func();
		}
	}
	function create_element(element_data){
		if(typeof(element_data) == "string"){
			return document.createTextNode(element_data);
		}else{
			var element = document.createElement(element_data.tagName);
			for(var attribute in element_data){
				if(attribute == "tagName"){
					continue;
				}else{
					var value = element_data[attribute];
					if(attribute == "children"){
						if(typeof(value) == "array"){
							for(var i = 0; i < value.length; i ++){
								element.appendChild(create_element(value[i]));
							}
						}else{
							element.appendChild(create_element(value));
						}
					}else{
						element.setAttribute(attribute, value);
					}
				}
			}
			return element;
		}
		
	}
	
	function clone_object(obj){
		var ret = {};
		for(var name in obj){
			ret[name] = obj[name];
		}
		return ret;
	}
	
	function split3(text, regexp){
		var match = regexp.exec(text);
		if(match){
			return [
				text.substring(0, match.index > 0 ? match.index : 0),
				match[1] == undefined ? match[0] : match[1],
				text.substring(regexp.lastIndex),
			];
		}else{
			return null;
		}
	}
	
	
	execute_on_load(set_user_agent);
	
	LIB.debug_output = debug_output;
	LIB.info_output = info_output
	LIB.execute_on_load = execute_on_load;
	LIB.create_element = create_element;
	LIB.clone_object = clone_object;
	LIB.split3 = split3;
	
})();