"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var Lib;
(function (Lib) {
    Lib.isTouchDevice = false;
    function setUserAgent() {
        if (window.ontouchstart) {
            Lib.isTouchDevice = true;
        }
    }
    /*
    export function cloneObject(obj: object): object{
        let ret = {};
        for(let name in obj){
            Object.defineProperty(ret, name, Object.getOwnPropertyDescriptor(obj, name));
        }
        return ret;
//		return Object.assign({}, obj);
    }
    */
    function toPx(val) {
        if (val > 0.1) {
            return "" + Math.round(val) + "px";
        }
        else if (val < -0.1) {
            return "-" + Math.round(-val) + "px";
        }
        else {
            return "0px";
        }
    }
    Lib.toPx = toPx;
    function cloneHash(src) {
        let ret = {};
        for (let name in src) {
            ret[name] = src[name];
        }
        return ret;
    }
    Lib.cloneHash = cloneHash;
    var gDebgugWindow = null;
    function argumentsToMessage(...args) {
        var message = "";
        if (args.length > 0) {
            message = args[0];
            for (const arg of iterate(args, 1, args.length)) {
                message += "," + arg.toString();
            }
        }
        return message;
    }
    function debugOutput(...args) {
        var message = argumentsToMessage(args);
        var pElement = document.createElement("p");
        pElement.appendChild(document.createTextNode(message));
        var debugWindowDiv = document.getElementById("debug_window");
        if (debugWindowDiv) {
            debugWindowDiv.appendChild(pElement);
        }
        else {
            if (gDebgugWindow == null) {
                var div = document.createElement("div");
                div.style.position = "fixed";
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
            pElement.style.border = "0px";
            pElement.style.margin = "0px";
            pElement.style.padding = "0px";
            pElement.style.textIndent = "0px";
            //			gDebgugWindow.style.top = toPx(document.documentElement ? document.documentElement.scrollTop : 0);
            gDebgugWindow.style.top = "0px";
            if (gDebgugWindow.firstChild != null) {
                gDebgugWindow.insertBefore(pElement, gDebgugWindow.firstChild);
            }
            else {
                gDebgugWindow.appendChild(pElement);
            }
        }
    }
    Lib.debugOutput = debugOutput;
    function infoOutputFixed(...args) {
        var message = argumentsToMessage(args);
        var pElement = document.createElement("p");
        pElement.appendChild(document.createTextNode(message));
        var infoDiv = document.getElementById("info");
        if (infoDiv == null) {
            infoDiv = Lib.Dom.elem("div", { style: { position: "fixed", top: "10px", left: "10px", border: "solid 2px #faa", backgroundColor: "#fee" } });
            Lib.Dom.append(document.body, infoDiv);
        }
        infoDiv.appendChild(pElement);
    }
    Lib.infoOutputFixed = infoOutputFixed;
    function infoOutput(...args) {
        var message = argumentsToMessage(args);
        var pElement = document.createElement("p");
        pElement.appendChild(document.createTextNode(message));
        var infoDiv = document.getElementById("info");
        if (infoDiv) {
            infoDiv.appendChild(pElement);
        }
        else {
            document.body.appendChild(pElement);
        }
    }
    Lib.infoOutput = infoOutput;
    function doNothing(..._) {
    }
    Lib.doNothing = doNothing;
    function setExecuteOnLoadHandler(eventName, target, handler) {
        if (document.readyState == "complete") {
            handler();
        }
        else {
            var initialized = false;
            var func = function () {
                if (initialized) {
                    return;
                }
                initialized = true;
                handler();
                target.removeEventListener(eventName, func, false);
            };
            target.addEventListener(eventName, func, false);
        }
    }
    function executeOnDomLoad(handler) {
        setExecuteOnLoadHandler("DOMContentLoaded", window, handler);
    }
    Lib.executeOnDomLoad = executeOnDomLoad;
    function executeOnLoad(handler, image) {
        if (image === undefined) {
            setExecuteOnLoadHandler("load", window, handler);
        }
        else {
            let newHandler = handler;
            setExecuteOnLoadHandler("load", image, () => { newHandler(image); });
        }
    }
    Lib.executeOnLoad = executeOnLoad;
    function indexer() {
        var index = 0;
        return function () {
            return index++;
        };
    }
    Lib.indexer = indexer;
    function forEachRecursive(item, callback) {
        if (Array.isArray(item)) {
            for (const child of item) {
                forEachRecursive(child, callback);
            }
        }
        else {
            callback(item);
        }
    }
    Lib.forEachRecursive = forEachRecursive;
    class StableHash {
        constructor() {
            this.list = [];
            this.table = {};
        }
        push(key, value) {
            if (this.table[key] == undefined) {
                this.list.push(key);
                this.table[key] = value;
            }
        }
        get(key) {
            return this.table[key];
        }
        forEach(callback) {
            let list = this.list.concat();
            for (const [i, key] of enumerate(list)) {
                if (callback(key, this.table[key], i) === false) {
                    break;
                }
            }
        }
        remove(key) {
            let index = this.list.indexOf(key);
            if (index >= 0) {
                this.list.splice(index, 1);
            }
            if (this.table[key]) {
                delete this.table[key];
            }
        }
        keys() {
            return this.list.concat();
        }
        values() {
            return this.list.map((key) => { return this.table[key]; });
        }
        count() {
            return this.list.length;
        }
        map(callback) {
            return this.list.map((key, index) => {
                return callback(key, this.table[key], index);
            });
        }
        freeze() {
            Object.freeze(this.list);
            Object.freeze(this.table);
        }
    }
    Lib.StableHash = StableHash;
    function convertIfDefined(item, convert) {
        if (item === null || item === undefined) {
            return undefined;
        }
        else {
            return convert(item);
        }
    }
    Lib.convertIfDefined = convertIfDefined;
    function convertOrDefault(item, convert, defaultValue) {
        if (item === null || item === undefined) {
            return defaultValue;
        }
        else {
            return convert(item);
        }
    }
    Lib.convertOrDefault = convertOrDefault;
    function randomPick(array) {
        return array[Math.floor(Math.random() * array.length)];
    }
    Lib.randomPick = randomPick;
    function randomPop(array) {
        const len = array.length;
        if (len <= 0) {
            return undefined;
        }
        return array.splice(Math.floor(Math.random() * len), 1)[0];
    }
    Lib.randomPop = randomPop;
    function weightedRandomPop(array, weights) {
        const len = array.length;
        if (len <= 0) {
            return undefined;
        }
        let index;
        if (typeof (weights) === "function") {
            index = weightedItemChoice(array, weights);
        }
        else {
            index = weightedChoice(weights);
            weights.splice(index, 1)[0];
        }
        return array.splice(index, 1)[0];
    }
    Lib.weightedRandomPop = weightedRandomPop;
    function weightedChoice(weights) {
        const sum = weights.reduce((a, c) => a + c);
        let value = Math.random() * sum;
        for (const [i, weight] of enumerateGen(iterate(weights, weights.length - 1))) {
            value -= weight;
            if (value < 0) {
                return i;
            }
        }
        return weights.length - 1;
    }
    function weightedItemChoice(items, getWeightFunc) {
        const sum = items.reduce((a, c) => a + getWeightFunc(c), 0);
        let value = Math.random() * sum;
        for (const [i, item] of enumerateGen(iterate(items, items.length - 1))) {
            value -= getWeightFunc(item);
            if (value < 0) {
                return i;
            }
        }
        return items.length - 1;
    }
    class BaseException extends Error {
        constructor(message) {
            super(message);
            this.name = new.target.name;
            Object.setPrototypeOf(this, new.target.prototype);
        }
    }
    Lib.BaseException = BaseException;
    function shuffle(array) {
        for (const [i, tmp] of enumerate(array)) {
            const j = Math.floor(Math.random() * (i + 1));
            array[i] = array[j];
            array[j] = tmp;
        }
    }
    Lib.shuffle = shuffle;
    function* range(s, e, step) {
        if (e === undefined) {
            e = s;
            s = 0;
        }
        if (step === undefined) {
            step = 1;
        }
        for (let i = s; i != e; i += step) {
            yield i;
        }
    }
    Lib.range = range;
    function* iterate(items, s, e, step) {
        const r = (s === undefined ? range(items.length) : range(s, e, step));
        for (const i of r) {
            yield (items[i]);
        }
    }
    Lib.iterate = iterate;
    function* iterateRev(items) {
        yield* iterate(items, items.length - 1, -1, -1);
    }
    Lib.iterateRev = iterateRev;
    function* enumerate(items) {
        for (const i of range(items.length)) {
            yield ([i, items[i]]);
        }
    }
    Lib.enumerate = enumerate;
    function* enumerateGen(items) {
        let i = 0;
        for (const item of items) {
            yield ([i, item]);
            i++;
        }
    }
    Lib.enumerateGen = enumerateGen;
    function checkAndGetOption(item) {
        return (item !== null && item !== undefined) ? item : null;
    }
    Lib.checkAndGetOption = checkAndGetOption;
    function checkAndMapOption(item, map) {
        return (item !== null && item !== undefined) ? map(item) : null;
    }
    Lib.checkAndMapOption = checkAndMapOption;
    class KeyError extends Error {
        constructor(message) {
            super(message);
            this.name = new.target.name;
            Object.setPrototypeOf(this, new.target.prototype);
        }
    }
    Lib.KeyError = KeyError;
    // unsafe function
    function constructTable(ids, get) {
        const table = {};
        for (const id of ids) {
            table[id] = get(id);
        }
        return table; // unsafe, but must be filled in the previous loop
    }
    Lib.constructTable = constructTable;
    // unsafe function
    // if C1 and C2 has same keys, return type will be never
    function combineTables(table1, table2) {
        const table = {};
        for (const id in table1) {
            if (table2.hasOwnProperty(id)) {
                throw new KeyError("id \"" + id + "\" is confricted in combining tables"); // C1 and C2 has a same key
            }
            table[id] = table1[id];
        }
        for (const id in table2) {
            table[id] = table2[id];
        }
        return table; // unsafe, but have be filled in the previous loop
    }
    Lib.combineTables = combineTables;
    function hasClass(className, value) {
        return className !== null && className !== undefined && (" " + className + " ").indexOf(" " + value + " ") >= 0;
    }
    Lib.hasClass = hasClass;
    function removeClass(className, value) {
        if (className === null || className === undefined || className === "") {
            return null;
        }
        else {
            let classNames = className.split(" ");
            let newClassNames = [];
            for (const name of classNames) {
                if (name.length > 0 && name != value) {
                    newClassNames.push(name);
                }
            }
            return newClassNames.join(" ");
        }
    }
    Lib.removeClass = removeClass;
    setUserAgent();
})(Lib || (Lib = {}));
/// <reference path="./mylib.ts" />
///// <reference path="./mylib.dom_tagnames.d.ts" />
///// <reference path="./mylib.html_element_map.ts" />
var Lib;
/// <reference path="./mylib.ts" />
///// <reference path="./mylib.dom_tagnames.d.ts" />
///// <reference path="./mylib.html_element_map.ts" />
(function (Lib) {
    //	function camelToSnake(str: string){
    //		return str.replace(/([A-Z])/g, (match, p1)=> "-" + p1.toLowerCase());
    //	}
    let Dom;
    (function (Dom) {
        class NodeNotFound extends Error {
            constructor(message) {
                super(message);
                this.name = new.target.name;
                Object.setPrototypeOf(this, new.target.prototype);
            }
        }
        Dom.NodeNotFound = NodeNotFound;
        function elem(name, ...args) {
            const element = document.createElement(name);
            for (const arg of args) {
                if (arg instanceof Node || typeof arg === "number" || typeof arg === "string" || Array.isArray(arg)) {
                    append(element, arg);
                }
                else {
                    setAttributes(element, arg);
                }
            }
            return element;
        }
        Dom.elem = elem;
        function setAttributes(element, attributes) {
            if (attributes) {
                let aName;
                for (aName in attributes) {
                    let match;
                    if (aName === "style") {
                        const style = attributes.style;
                        if (style) {
                            let sName;
                            for (sName in style) {
                                const sValue = style[sName];
                                if (sValue) {
                                    element.style[sName] = sValue;
                                }
                            }
                        }
                    }
                    else if (aName === "dataset") {
                        const dataset = attributes.dataset;
                        if (dataset) {
                            for (const sName in dataset) {
                                element.dataset[sName] = dataset[sName];
                            }
                        }
                    }
                    else {
                        const aValue = attributes[aName];
                        if (aValue === undefined || aValue === null) {
                            continue;
                        }
                        if (aName === "className") {
                            element.setAttribute("class", "" + aValue);
                        }
                        else {
                            const aNameStr = aName.toString();
                            if ((match = aNameStr.match(/^on(.*)/))) {
                                let event = match[1];
                                if (aValue instanceof Function) {
                                    element.addEventListener(event, aValue); // unsafe any = EventListener guarded by Attributes<N>["on*"]
                                }
                                else if (aValue instanceof Object && aValue.hasOwnProperty("handleEvent")) {
                                    element.addEventListener(event, aValue); // unsafe any = EventListenerObject guarded by Attributes<N>["on*"]
                                }
                                else {
                                    throw new NodeNotFound("invalid event handler specified for \"" + aNameStr + "\"");
                                }
                            }
                            else {
                                element.setAttribute(aNameStr, "" + aValue);
                            }
                        }
                    }
                }
            }
        }
        Dom.setAttributes = setAttributes;
        function input(type, ...args) {
            let element = elem("input", ...args);
            element.type = type;
            return element;
        }
        Dom.input = input;
        function checkbox(label, attributes) {
            let checkbox = input("checkbox");
            if (attributes) {
                setAttributes(checkbox, attributes);
            }
            let element = elem("label", checkbox, label);
            return {
                checkbox: checkbox,
                label: element,
            };
        }
        Dom.checkbox = checkbox;
        function radio(label, attributes) {
            let radio = input("radio");
            if (attributes) {
                setAttributes(radio, attributes);
            }
            let element = elem("label", radio, label);
            return {
                radio: radio,
                label: element,
            };
        }
        Dom.radio = radio;
        function em(...args) {
            return elem("em", ...args);
        }
        Dom.em = em;
        function span(...args) {
            return elem("span", ...args);
        }
        Dom.span = span;
        function tr(...args) {
            const tr = elem("tr");
            for (const item of args) {
                if (item instanceof HTMLTableCellElement) {
                    append(tr, item);
                }
                else {
                    append(tr, td(item));
                }
            }
            return tr;
        }
        Dom.tr = tr;
        function td(...args) {
            return elem("td", ...args);
        }
        Dom.td = td;
        function q(...args) {
            return elem("q", ...args);
        }
        Dom.q = q;
        function radiosWithState(name, attributes, ...items) {
            const radios = Dom.radios(name, attributes, ...items);
            let checked;
            for (const radio of radios.radios) {
                if (radio.checked) {
                    checked = radio.value;
                    break;
                }
            }
            const state = { value: checked };
            for (const radio of radios.radios) {
                addEventListener(radio, "click", () => { state.value = radio.value; });
            }
            return { labels: radios.labels, radios: radios.radios, state: state };
        }
        Dom.radiosWithState = radiosWithState;
        function radioSelecterCallbackMaker(value, callback) {
            return () => callback(value);
        }
        function radioSelecter(name, items, checked, callback) {
            const labels = [];
            for (const item of items) {
                let value, label;
                if (typeof (item) === "string") {
                    value = label = item;
                }
                else {
                    value = item[0];
                    label = item[1];
                }
                const radio = input("radio", { name: name, value: value });
                if (checked === value) {
                    radio.checked = true;
                }
                const labelElem = elem("label", radio, label);
                if (callback) {
                    addEventListener(labelElem, "click", radioSelecterCallbackMaker(value, callback));
                }
                labels.push(labelElem);
            }
            if (checked !== null && checked !== undefined && callback) {
                callback(checked);
            }
            return labels;
        }
        Dom.radioSelecter = radioSelecter;
        function radios(name, attributes, ...items) {
            let firstRadio = null;
            let radios = [];
            let labels = [];
            let checked = false;
            for (const item of items) {
                let value;
                let label;
                let additionalAttributes;
                if (typeof (item) === "string") {
                    value = label = item;
                    additionalAttributes = undefined;
                }
                else {
                    value = item.value;
                    if (item.label) {
                        label = item.label;
                    }
                    else {
                        label = value;
                    }
                    additionalAttributes = item.attributes;
                }
                let { radio, label: radioLabel } = Dom.radio(label, attributes);
                radio.name = name;
                radio.value = value;
                setAttributes(radio, additionalAttributes);
                if (radio.checked) {
                    checked = true;
                }
                if (!firstRadio) {
                    firstRadio = radio;
                }
                radios.push(radio);
                labels.push(radioLabel);
            }
            if (!checked && firstRadio) {
                firstRadio.checked = true;
            }
            return { labels, radios };
        }
        Dom.radios = radios;
        function setRadioChangeListener(name, listener, form) {
            let formElem;
            if (form === null || form == undefined) {
                formElem = null;
            }
            else {
                formElem = prepareTarget(form);
            }
            for (const input of Lib.iterate(document.getElementsByName(name))) {
                if (input instanceof HTMLInputElement && input.type === "radio" && (formElem === null || input.form == formElem)) {
                    addEventListener(input, "change", (event) => {
                        if (input.checked) {
                            listener(input.value);
                        }
                    });
                    if (input.checked) {
                        listener(input.value);
                    }
                }
            }
        }
        Dom.setRadioChangeListener = setRadioChangeListener;
        function text(str) {
            return document.createTextNode(str.toString());
        }
        Dom.text = text;
        function find(type, id) {
            const element = document.getElementById(id);
            if (element instanceof type) {
                return element;
            }
            else {
                return null;
            }
        }
        Dom.find = find;
        function get(type, id) {
            const element = find(type, id);
            if (element !== null) {
                return element;
            }
            throw new NodeNotFound("cannot find " + type + " type target with id \"" + id + "\"");
        }
        Dom.get = get;
        function findElement(id) {
            return find(HTMLElement, id);
        }
        Dom.findElement = findElement;
        function getElement(id) {
            return get(HTMLElement, id);
        }
        Dom.getElement = getElement;
        function getFirstText(element) {
            let result = findFirstText(element);
            if (result) {
                return result;
            }
            else {
                const textNode = text("");
                append(element, textNode);
                return textNode;
            }
        }
        Dom.getFirstText = getFirstText;
        function prepareTarget(target) {
            if (target instanceof Element) {
                return target;
            }
            else {
                return getElement(target.toString());
            }
        }
        Dom.prepareTarget = prepareTarget;
        function addOne(element, item) {
            element.appendChild(item instanceof Node ? item : text(item));
        }
        function insertBefore(newNode, existingNode) {
            const parent = existingNode.parentNode;
            if (parent === null) {
                throw new NodeNotFound("not in tree");
            }
            parent.insertBefore(newNode, existingNode);
        }
        Dom.insertBefore = insertBefore;
        function insertAfter(newNode, existingNode) {
            const parent = existingNode.parentNode;
            if (parent === null) {
                throw new NodeNotFound("not in tree");
            }
            parent.insertBefore(newNode, existingNode.nextSibling);
        }
        Dom.insertAfter = insertAfter;
        function insertFirst(target, ...args) {
            let list = [];
            Lib.forEachRecursive(args, (item) => list.push(item));
            let element = prepareTarget(target);
            for (const item of Lib.iterateRev(list)) {
                element.insertBefore(toElement(item), element.firstChild);
            }
        }
        Dom.insertFirst = insertFirst;
        function append(target, ...args) {
            let element = prepareTarget(target);
            Lib.forEachRecursive(args, (item) => addOne(element, item));
        }
        Dom.append = append;
        function toElement(item) {
            if (item instanceof Node) {
                return item;
            }
            else {
                return text(item.toString());
            }
        }
        Dom.toElement = toElement;
        function clear(target) {
            let element = prepareTarget(target);
            let c;
            while (c = element.firstChild) {
                element.removeChild(c);
            }
        }
        Dom.clear = clear;
        function hasClass(target, value) {
            let element = prepareTarget(target);
            return element.className !== undefined && (" " + element.className + " ").indexOf(" " + value + " ") >= 0;
        }
        Dom.hasClass = hasClass;
        function appendClass(target, value) {
            let element = prepareTarget(target);
            if (element.className === undefined || element.className == "") {
                return element.className = value;
            }
            else if (hasClass(element, value)) {
                return element.className;
            }
            else {
                return element.className += " " + value;
            }
        }
        Dom.appendClass = appendClass;
        function remove(target) {
            const parent = target.parentNode;
            if (parent) {
                parent.removeChild(target);
            }
        }
        Dom.remove = remove;
        function removeClass(target, value) {
            let element = prepareTarget(target);
            if (element.className === undefined || element.className == "") {
                return "";
            }
            else {
                let classNames = element.className.split(" ");
                let newClassNames = [];
                for (const name of classNames) {
                    if (name.length > 0 && name != value) {
                        newClassNames.push(name);
                    }
                }
                return element.className = newClassNames.join(" ");
            }
        }
        Dom.removeClass = removeClass;
        function* iterateChildNodes(node) {
            for (let child = node.firstChild; child !== null; child = child.nextSibling) {
                yield child;
            }
        }
        Dom.iterateChildNodes = iterateChildNodes;
        function* iterateChildren(node, type) {
            for (const child of iterateChildNodes(node)) {
                if (child instanceof type) {
                    yield child;
                }
            }
        }
        Dom.iterateChildren = iterateChildren;
        function* iterateChildElements(node) {
            yield* iterateChildren(node, HTMLElement);
        }
        Dom.iterateChildElements = iterateChildElements;
        function* iterateChildTags(node, tagName) {
            for (const child of iterateChildNodes(node)) {
                const elem = asSpecificElementType(child, tagName);
                if (elem !== null) {
                    yield elem;
                }
            }
        }
        Dom.iterateChildTags = iterateChildTags;
        function* iterateDescendantNodes(node) {
            yield node;
            for (const child of iterateChildNodes(node)) {
                yield* iterateDescendantNodes(child);
            }
        }
        Dom.iterateDescendantNodes = iterateDescendantNodes;
        function* iterateDescendants(type, node) {
            for (const descendant of iterateDescendantNodes(node)) {
                if (descendant instanceof type) {
                    yield descendant;
                }
            }
        }
        Dom.iterateDescendants = iterateDescendants;
        function* iterateDescendantElements(node) {
            yield* iterateDescendants(HTMLElement, node);
        }
        Dom.iterateDescendantElements = iterateDescendantElements;
        function* iterateDescendantTags(node, tagName) {
            for (const descendant of iterateDescendantNodes(node)) {
                const elem = asSpecificElementType(descendant, tagName);
                if (elem !== null) {
                    yield elem;
                }
            }
        }
        Dom.iterateDescendantTags = iterateDescendantTags;
        function cloneText(text) {
            return document.createTextNode(text.nodeValue || "");
        }
        Dom.cloneText = cloneText;
        function cloneShallow(element) {
            const newElement = cloneElement(element);
            for (const attribute of Lib.iterate(element.attributes)) {
                if (attribute.name == "style") {
                    let subTable = element.style;
                    for (const sName in subTable) {
                        if (sName !== "length" && sName !== "parentRule") {
                            try {
                                newElement.style[sName] = subTable[sName];
                            }
                            catch (e) {
                            }
                        }
                    }
                }
                else {
                    let match = attribute.name.match(/^data-(.*)/);
                    if (match == null) {
                        newElement.setAttribute(attribute.name, attribute.value);
                    }
                }
            }
            for (const name in element.dataset) {
                newElement.dataset[name] = element.dataset[name];
            }
            return newElement;
        }
        Dom.cloneShallow = cloneShallow;
        function clone(element) {
            const newElement = cloneShallow(element);
            for (const child of iterateChildNodes(element)) {
                if (child instanceof HTMLElement) {
                    newElement.appendChild(clone(child));
                }
                else if (child instanceof Text) {
                    newElement.appendChild(cloneText(child));
                }
            }
            return newElement;
        }
        Dom.clone = clone;
        function br() {
            return elem("br");
        }
        Dom.br = br;
        function getCanvasContext2D(canvas) {
            const context = canvas.getContext("2d");
            if (context instanceof CanvasRenderingContext2D) {
                return context;
            }
            throw new NodeNotFound("cannot get canvas context 2D");
        }
        function canvas2D(attributes) {
            const canvas = elem("canvas");
            if (attributes) {
                setAttributes(canvas, attributes);
            }
            return { canvas, context: getCanvasContext2D(canvas) };
        }
        Dom.canvas2D = canvas2D;
        function getCanvas(id) {
            const canvas = get(HTMLCanvasElement, id);
            return { canvas, context: getCanvasContext2D(canvas) };
        }
        Dom.getCanvas = getCanvas;
        function innerText(target) {
            if (target instanceof Text) {
                return target.nodeValue || "";
            }
            else {
                const elem = prepareTarget(target);
                let text = "";
                for (const node of iterateDescendantNodes(elem)) {
                    if (node instanceof Text) {
                        text += node.nodeValue;
                    }
                }
                return text;
            }
        }
        Dom.innerText = innerText;
        function findFirstText(elem) {
            for (const node of iterateDescendantNodes(elem)) {
                if (node instanceof Text) {
                    return node;
                }
            }
            return null;
        }
        Dom.findFirstText = findFirstText;
        function setText(elem, value) {
            const str = value.toString();
            for (const node of iterateDescendantNodes(elem)) {
                if (node instanceof Text) {
                    node.nodeValue = str;
                    return;
                }
            }
            append(elem, str);
        }
        Dom.setText = setText;
        function findFirstTag(node, tagName) {
            for (const elem of iterateDescendantTags(node, tagName)) {
                return elem;
            }
            return null;
        }
        Dom.findFirstTag = findFirstTag;
        function addEventListener(element, event, listener, options) {
            let useCapture;
            /*			const listenerOrg = listener;
                        listener = (e)=> {
                            Lib.debugOutput(event, e.target);
                            listenerOrg(e);
                        };*/
            if (typeof (options) === "boolean" || options === undefined) {
                useCapture = options;
            }
            else {
                if (isPassiveSupported()) {
                    useCapture = options; // for { passive : true }
                }
                else {
                    useCapture = options.capture;
                }
            }
            element.addEventListener(event, listener, useCapture);
        }
        Dom.addEventListener = addEventListener;
        function setEventListeners(type, event_name, table, useCapture) {
            for (const id in table) {
                get(type, id).addEventListener(event_name, table[id], useCapture);
            }
        }
        Dom.setEventListeners = setEventListeners;
        function getTypedElement(id, type) {
            const element = document.getElementById(id);
            if (element) {
                if (element instanceof type) {
                    return element;
                }
                else {
                    throw new NodeNotFound("element with id = " + id + " has invalid class");
                }
            }
            else {
                throw new NodeNotFound("cannot find target: " + id);
            }
        }
        Dom.getTypedElement = getTypedElement;
        const IdTable = {};
        function createId(name) {
            if (name === undefined) {
                name = "";
            }
            let index = IdTable[name];
            if (index === undefined) {
                index = 0;
            }
            else {
                index++;
            }
            while (true) {
                const id = name + index;
                if (!document.getElementById(id)) {
                    IdTable[name] = index;
                    return id;
                }
                index++;
            }
        }
        Dom.createId = createId;
        function replace(oldElem, newElem) {
            const parent = oldElem.parentNode;
            if (parent === null) {
                throw new NodeNotFound("node is not in tree");
            }
            parent.insertBefore(newElem, oldElem);
            parent.removeChild(oldElem);
        }
        Dom.replace = replace;
        const DisableableElements = [
            HTMLTextAreaElement,
            HTMLSelectElement,
            HTMLOptionElement,
            HTMLOptGroupElement,
            HTMLLinkElement,
            HTMLInputElement,
            HTMLFieldSetElement,
            HTMLButtonElement,
        ];
        function isDisableable(elem) {
            for (const type of DisableableElements) {
                if (elem instanceof type) {
                    return true;
                }
            }
            return false;
        }
        Dom.isDisableable = isDisableable;
        function getDisableableElement(id) {
            const elem = asDisableable(getElement(id));
            if (elem) {
                return elem;
            }
            else {
                throw new NodeNotFound("cannot find disableabletarget: " + id);
                ;
            }
        }
        Dom.getDisableableElement = getDisableableElement;
        let dummyIdNumber = 0;
        function ensureId(elem) {
            if (elem.id === null) {
                while (true) {
                    const dummyId = "tmp-" + dummyIdNumber;
                    if (document.getElementById(dummyId) === null) {
                        elem.id = dummyId;
                        break;
                    }
                    dummyIdNumber++;
                }
            }
            return elem.id;
        }
        Dom.ensureId = ensureId;
        class Collector {
            constructor(table) {
                this.table = table;
            }
            collect(type, ...ids) {
                return new Collector(Lib.combineTables(this.table, Lib.constructTable(ids, (id) => get(type, id))));
            }
            static construct() {
                return new Collector({});
            }
        }
        ;
        function collect(type, ...ids) {
            return Collector.construct().collect(type, ...ids);
        }
        Dom.collect = collect;
        function setFormDisabled(form, disabled) {
            for (const element of Lib.iterate(form.elements)) {
                if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement) {
                    element.disabled = disabled;
                }
            }
        }
        Dom.setFormDisabled = setFormDisabled;
        function enableForm(form) {
            setFormDisabled(form, false);
        }
        Dom.enableForm = enableForm;
        function disableForm(form) {
            setFormDisabled(form, true);
        }
        Dom.disableForm = disableForm;
        let passiveSupported = undefined;
        function isPassiveSupported() {
            if (passiveSupported === undefined) {
                passiveSupported = false;
                try {
                    const f = () => { };
                    const options = Object.defineProperty({}, "passive", {
                        get: function () {
                            passiveSupported = true;
                        }
                    });
                    window.addEventListener("test", options, options);
                    window.removeEventListener("test", options, options);
                }
                catch (e) {
                    passiveSupported = false;
                }
            }
            return passiveSupported;
        }
        Dom.isPassiveSupported = isPassiveSupported;
        // unsafe function
        function asSpecificElementType(node, tagName) {
            if (node instanceof HTMLElement && node.tagName.toLowerCase() === tagName) {
                return node; // unsafe but type guarded by tagName
            }
            else {
                return null;
            }
        }
        Dom.asSpecificElementType = asSpecificElementType;
        // unsafe function
        function cloneElement(elem) {
            return document.createElement(elem.tagName.toLowerCase()); // cast guarded by tagName;
        }
        // unsafe function
        function asDisableable(elem) {
            if (isDisableable(elem)) {
                return elem;
            }
            else {
                return null;
            }
        }
        Dom.asDisableable = asDisableable;
        /*
                // obsoluting
                export class ElementWithText<T extends HTMLElement = HTMLElement>{
                    public readonly style: CSSStyleDeclaration;
                    public static create<N extends TagName>(tagName: N, text: string, attributes?: Attributes<N> | null | undefined){
                        const textNode = Dom.text(text);
                        const element = elem(tagName, textNode);
                        if(attributes){
                            setAttributes(element, attributes);
                        }
                        return new ElementWithText(element, textNode);
                    }
                    
                    public constructor(public readonly element: T, public readonly text: Text){
                        this.style = this.element.style;
                    }
                    public set(text: DomItem){
                        this.text.nodeValue = text.toString();
                    }
                    public get(): string{
                        return this.text.nodeValue || "";
                    }
                }
        
        //		export function getElementsWithText<IDs extends string>(...ids: IDs[]): ItemTable<ElementWithText<HTMLElement>, IDs>{
        //			return getSpecifiedItems<IDs, ElementWithText<HTMLElement>>((id)=> getElementWithText(id), ids);
        //		}
                
        
        */
    })(Dom = Lib.Dom || (Lib.Dom = {}));
})(Lib || (Lib = {}));
/// <reference path="./mylib.ts" />
var Lib;
/// <reference path="./mylib.ts" />
(function (Lib) {
    class PositionPair {
        constructor(m1, m2) {
            this.m1 = m1;
            this.m2 = m2;
        }
        add(v) {
            return new PositionPair(this.m1.add(v.m1), this.m2.add(v.m2));
        }
        sub(p) {
            return new VectorPair(this.m1.sub(p.m1), this.m2.sub(p.m2));
        }
        equals(p) {
            if (this === p) {
                return true;
            }
            else if (p instanceof VectorPair) {
                return this.m1.equals(p.m1) && this.m2.equals(p.m2);
            }
            else {
                return false;
            }
        }
        toString() {
            return this.m1.toString() + "-" + this.m2.toString();
        }
    }
    Lib.PositionPair = PositionPair;
    class VectorPair extends PositionPair {
        add(v) {
            return new VectorPair(this.m1.add(v.m1), this.m2.add(v.m2));
        }
        neg() {
            return new VectorPair(this.m1.neg(), this.m2.neg());
        }
        mul(s) {
            return new VectorPair(this.m1.mul(s), this.m2.mul(s));
        }
        div(s) {
            return new VectorPair(this.m1.div(s), this.m2.div(s));
        }
        isZero() {
            return this.m1.isZero() && this.m2.isZero();
        }
    }
    Lib.VectorPair = VectorPair;
    function propDist(a, b, r) {
        return a.add(b.sub(a).mul(r));
        /*
        if(typeof(a) === "object" && typeof(b) === "object"){
            let ret = {};
            for(let name in a){
                ret[name] = a[name] + (b[name] - a[name]) * r;
            }
            return ret;
        }else{
            return a + (b - a) * r;
        }*/
    }
    Lib.propDist = propDist;
    function propDistNum(a, b, r) {
        return a + (b - a) * r;
    }
    Lib.propDistNum = propDistNum;
    function findRowToReplace(matrix, cols, i) {
        for (let j = i + 1; j < cols; j++) {
            if (matrix[j][i] != 0) {
                return j;
            }
        }
        return -1;
    }
    function gaussianElimination(matrix) {
        let rows = matrix.length;
        let cols = matrix[0].length - 1;
        if (rows != cols) {
            return false;
        }
        for (let i = 0; i < cols; i++) {
            if (matrix[i][i] == 0) {
                let r = findRowToReplace(matrix, cols, i);
                if (r < 0) {
                    return false;
                }
                let tmpRow = matrix[r];
                matrix[r] = matrix[i];
                matrix[i] = tmpRow;
            }
            let p = matrix[i][i];
            if (p != 1) {
                for (let j = i; j <= rows; j++) {
                    matrix[i][j] /= p;
                }
            }
            for (let j = 0; j < cols; j++) {
                if (j != i) {
                    let n = matrix[j][i];
                    if (n != 0) {
                        for (let k = i; k <= rows; k++) {
                            matrix[j][k] -= n * matrix[i][k];
                        }
                    }
                }
            }
        }
        return true;
    }
    Lib.gaussianElimination = gaussianElimination;
    function findRowToReplaceForObj(matrix, cols, i) {
        for (let j = i + 1; j < cols; j++) {
            if (!matrix[j][i].isZero()) {
                return j;
            }
        }
        return -1;
    }
    function gaussianEliminationForObj(matrix, one) {
        let rows = matrix.length;
        let cols = matrix[0].length - 1;
        if (rows != cols) {
            return false;
        }
        for (let i = 0; i < cols; i++) {
            if (matrix[i][i].isZero()) {
                let r = findRowToReplaceForObj(matrix, cols, i);
                if (r < 0) {
                    return false;
                }
                let tmpRow = matrix[r];
                matrix[r] = matrix[i];
                matrix[i] = tmpRow;
            }
            let p = matrix[i][i];
            if (!p.equals(one)) {
                for (let j = i; j <= rows; j++) {
                    matrix[i][j] = matrix[i][j].div(p);
                }
            }
            for (let j = 0; j < cols; j++) {
                if (j != i) {
                    let n = matrix[j][i];
                    if (!n.isZero()) {
                        for (let k = i; k <= rows; k++) {
                            matrix[j][k] = matrix[j][k].sub(n.mul(matrix[i][k]));
                        }
                    }
                }
            }
        }
        return true;
    }
    Lib.gaussianEliminationForObj = gaussianEliminationForObj;
    function SolveLinearEquation(equations, solver) {
        if (equations.length > 0) {
            const varList = [];
            let varCount = 0;
            for (let v in equations[0]) {
                if (v != "_") {
                    varList[varCount++] = v;
                }
            }
            if (varCount > equations.length) {
                return null;
            }
            const matrix = [];
            for (let i = 0; i < equations.length; i++) {
                const equation = equations[i];
                const line = [];
                for (let j = 0; j < varCount; j++) {
                    line.push(equation[varList[j]]);
                }
                line.push(equation["_"]);
                matrix.push(line);
            }
            if (solver(matrix)) {
                const solution = {};
                for (let j = 0; j < varCount; j++) {
                    solution[varList[j]] = matrix[j][varCount];
                }
                return solution;
            }
            else {
                return null;
            }
        }
        else {
            return null;
        }
    }
    function solveLinearEquationVec(equations, one) {
        return SolveLinearEquation(equations, (matrix) => gaussianEliminationForObj(matrix, one));
    }
    Lib.solveLinearEquationVec = solveLinearEquationVec;
    function solveLinearEquation(equations) {
        return SolveLinearEquation(equations, gaussianElimination);
    }
    Lib.solveLinearEquation = solveLinearEquation;
    function outputMatrix(matrix) {
        for (let j = 0; j < matrix.length; j++) {
            let line = "";
            for (let k = 0; k < matrix[j].length; k++) {
                line += matrix[j][k] + ", ";
            }
            Lib.infoOutput(line);
        }
    }
    Lib.outputMatrix = outputMatrix;
    //	Lib.gaussian_elimination = gaussian_elimination;
    //	Lib.output_matrix = output_matrix;
})(Lib || (Lib = {}));
/*
    function test(){
        for(let i = 0; i < 100; i ++){
            let size = Math.floor(3 * Math.random()) + 3;
            let matrix_org = [];
            let matrix = [];
            for(let j = 0; j < size; j ++){
                matrix[j] = [];
                matrix_org[j] = [];
                for(let k = 0; k < size; k ++){
                    matrix_org[j][k] = matrix[j][k] = 1.0 - Math.random() * 2.0;
                }
                matrix_org[j][size] = matrix[j][size] = 1.0 - Math.random() * 2.0;
            }
            matrix_org[0][0] = matrix[0][0] = 0;
            if(Lib.gaussian_elimination(matrix)){
                Lib.infoOutput(i + ": solved");
                Lib.infoOutput("[org]");
                for(let j = 0; j < size; j ++){
                    let line = "";
                    for(let k = 0; k < size ; k ++){
                        line += matrix_org[j][k] + ", "
                    }
                    Lib.infoOutput(line + matrix_org[j][size]);
                }
                Lib.infoOutput("[solved]");
                for(let j = 0; j < size; j ++){
                    let line = "";
                    for(let k = 0; k < size ; k ++){
                        line += matrix[j][k] + ", "
                    }
                    Lib.infoOutput(line + matrix[j][size]);
                }
                let error = 0;
                for(let j = 0; j < size; j ++){
                    let sum = 0;
                    for(let k = 0; k < size ; k ++){
                        sum += matrix_org[j][k] * matrix[k][size];
                    }
                    error += sum - matrix_org[j][size]
//					Lib.infoOutput("  " + sum + " = " + matrix_org[j][size]);
                }
                Lib.infoOutput("error :" + error);
                
                
            }else{
                Lib.infoOutput(i + ": not solved");
            }
        }
    }
    
    
    
*/
/// <reference path="./mylib.linear_algebra.ts"/>
var Lib;
/// <reference path="./mylib.linear_algebra.ts"/>
(function (Lib) {
    class Color {
        static toHex(d) {
            d = Math.round(d);
            if (d >= 255) {
                return "ff";
            }
            else if (d <= 15) {
                return "0" + d.toString(16);
            }
            else {
                return d.toString(16);
            }
        }
        constructor(r, g, b) {
            this.r = r;
            this.g = g;
            this.b = b;
        }
        add(col) {
            return new Color(this.r + col.r, this.g + col.g, this.b + col.b);
        }
        sub(col) {
            return new Color(this.r - col.r, this.g - col.g, this.b - col.b);
        }
        mul(r) {
            return new Color(this.r * r, this.g + r, this.b + r);
        }
        div(r) {
            return new Color(this.r / r, this.g / r, this.b / r);
        }
        neg() {
            return new Color(-this.r, -this.g, -this.b);
        }
        isZero() {
            return this.r == 0 && this.g == 0 && this.b == 0;
        }
        equals(obj) {
            if (obj instanceof Color) {
                return this.r == obj.r && this.g == obj.g && this.b == obj.b;
            }
            else {
                return false;
            }
        }
        toString() {
            return "#" + Color.toHex(this.r) + Color.toHex(this.g) + Color.toHex(this.b);
        }
    }
    Lib.Color = Color;
})(Lib || (Lib = {}));
/// <reference path="./mylib.ts"/>
/// <reference path="./mylib.dom.ts"/>
/// <reference path="./mylib.color.ts"/>
var Lib;
/// <reference path="./mylib.ts"/>
/// <reference path="./mylib.dom.ts"/>
/// <reference path="./mylib.color.ts"/>
(function (Lib) {
    let SVG;
    (function (SVG) {
        const Dom = Lib.Dom;
        function getSVG(id) {
            return Dom.get(SVGElement, id);
        }
        SVG.getSVG = getSVG;
        function getSVGs(...idList) {
            return Dom.collect(SVGElement, ...idList).table;
        }
        SVG.getSVGs = getSVGs;
        class Context {
            constructor(svg) {
                this.svg = svg;
                this.path = null;
            }
            beginPath() {
                this.path = [];
            }
            moveTo(x, y) {
                if (this.path === null) {
                    throw "hoge";
                }
                this.path.push("M " + x + " " + y);
            }
            lineTo(x, y) {
                if (this.path === null) {
                    throw "hoge";
                }
                this.path.push("L " + x + " " + y);
            }
            stroke() {
                if (this.path === null) {
                    throw "hoge";
                }
                let d = [];
                const path = elem("path", { d: this.path.join(" "), fill: "transparent", stroke: "black" });
                Dom.append(this.svg, path);
                this.path = null;
                return path;
            }
        }
        SVG.Context = Context;
        function elem(name, attributes, ...children) {
            let e = document.createElementNS("http://www.w3.org/2000/svg", name);
            setAttributes(e, attributes);
            for (const child of children) {
                Dom.append(e, child);
            }
            return e;
        }
        SVG.elem = elem;
        function setAttribute(elem, name, attribute) {
            if (name == "className") {
                elem.setAttribute("class", attribute);
            }
            else {
                elem.setAttribute(name, attribute);
            }
        }
        SVG.setAttribute = setAttribute;
        function getAttribute(elem, name) {
            if (name == "className") {
                return elem.getAttribute("class");
            }
            else {
                return elem.getAttribute(name);
            }
        }
        SVG.getAttribute = getAttribute;
        function hasClass(target, value) {
            return Lib.hasClass(target.getAttribute("class"), value);
        }
        SVG.hasClass = hasClass;
        function appendClass(target, value) {
            const className = target.getAttribute("class");
            if (className === null || className == "") {
                target.setAttribute("class", value);
            }
            else if (!Lib.hasClass(className, value)) {
                target.setAttribute("class", className + " " + value);
            }
        }
        SVG.appendClass = appendClass;
        function removeClass(target, value) {
            const className = Lib.removeClass(target.getAttribute("class"), value);
            if (className !== null) {
                target.setAttribute("class", className);
            }
        }
        SVG.removeClass = removeClass;
        function setAttributes(elem, attributes) {
            if (attributes) {
                for (const name in attributes) {
                    setAttribute(elem, name, attributes[name]);
                }
            }
        }
        SVG.setAttributes = setAttributes;
        function circle(cx, cy, r, stroke, fill, attributes) {
            const e = elem("circle", {
                cx: cx + "px",
                cy: cy + "px",
                r: r + "px",
                stroke: stroke,
                fill: fill,
                "shape-rendering": "crispEdges",
            });
            setAttributes(e, attributes);
            return e;
        }
        SVG.circle = circle;
        function ellipse(cx, cy, rx, ry, stroke, fill, attributes) {
            const e = elem("ellipse", {
                cx: cx + "px",
                cy: cy + "px",
                rx: rx + "px",
                ry: ry + "px",
                stroke: stroke,
                fill: fill,
                "shape-rendering": "crispEdges",
            });
            setAttributes(e, attributes);
            return e;
        }
        SVG.ellipse = ellipse;
        function rect(x, y, width, height, stroke, fill, attributes) {
            const e = elem("rect", {
                x: x + "px",
                y: y + "px",
                width: width + "px",
                height: height + "px",
                stroke: stroke,
                fill: fill,
                "shape-rendering": "crispEdges",
            });
            setAttributes(e, attributes);
            return e;
        }
        SVG.rect = rect;
        function path(path, stroke, fill, attributes) {
            const e = elem("path", {
                d: path,
                stroke: stroke,
                fill: fill,
                "shape-rendering": "crispEdges",
            });
            setAttributes(e, attributes);
            return e;
        }
        SVG.path = path;
        function polygon(points, stroke, fill, attributes) {
            const e = elem("polygon", {
                points: points,
                stroke: stroke,
                fill: fill,
                "shape-rendering": "crispEdges",
            });
            setAttributes(e, attributes);
            return e;
        }
        SVG.polygon = polygon;
        function text(x, y, text, stroke, fill, attributes) {
            const e = elem("text", {
                x: x + "px",
                y: y + "px",
            }, text);
            setAttributes(e, attributes);
            return e;
        }
        SVG.text = text;
        function fill(elem, r, g, b) {
            elem.setAttribute("fill", new Lib.Color(r, g, b).toString());
        }
        SVG.fill = fill;
    })(SVG = Lib.SVG || (Lib.SVG = {}));
})(Lib || (Lib = {}));
//type PrioritizedDo<T> = (priority: number, action:(pseudoTarget: T)=> void)=> void;
function prioritizedExecute(target, maxPriority, action) {
    const tasks = [];
    const targets = [];
    for (const prio of Lib.range(maxPriority)) {
        tasks[prio] = [];
        const tmpTarget = new Object();
        for (const name in target) {
            const org = target[name];
            if (typeof (org) === "function") {
                tmpTarget[name] = (...args) => {
                    tasks[prio].push({ name, args });
                };
            }
            else {
                tmpTarget[name] = org;
            }
        }
        targets[prio] = tmpTarget;
    }
    try {
        action(targets);
    }
    finally {
        for (const list of tasks) {
            for (const task of list) {
                target[task.name].apply(target, task.args);
            }
        }
    }
}
prioritizedExecute(console, 3, (consoles) => {
    consoles[2].log(10);
    consoles[0].log(20);
    consoles[1].log(30);
});
/// <reference path="./mylib.dom.ts" />
var UltimateSlide;
(function (UltimateSlide) {
    const Dom = Lib.Dom;
    const SVG = Lib.SVG;
    let Vector;
    (function (Vector) {
        const D = 0.0001;
        function construct(x, y) {
            return { x, y };
        }
        Vector.construct = construct;
        function copy(v) {
            return Vector.construct(v.x, v.y);
        }
        Vector.copy = copy;
        function add(v1, v2) {
            return Vector.construct(v1.x + v2.x, v1.y + v2.y);
        }
        Vector.add = add;
        function sub(v1, v2) {
            return Vector.construct(v1.x - v2.x, v1.y - v2.y);
        }
        Vector.sub = sub;
        function mul(v, r) {
            return Vector.construct(v.x * r, v.y * r);
        }
        Vector.mul = mul;
        function div(v, r) {
            return Vector.construct(v.x / r, v.y / r);
        }
        Vector.div = div;
        function neg(v) {
            return Vector.construct(-v.x, -v.y);
        }
        Vector.neg = neg;
        function addTo(v1, v2) {
            v1.x += v2.x;
            v1.y += v2.y;
            return v1;
        }
        Vector.addTo = addTo;
        function subFrom(v1, v2) {
            v1.x -= v2.x;
            v1.y -= v2.y;
            return v1;
        }
        Vector.subFrom = subFrom;
        function mulTo(v, r) {
            v.x *= r;
            v.y *= r;
            return v;
        }
        Vector.mulTo = mulTo;
        function divFrom(v, r) {
            v.x /= r;
            v.y /= r;
            return v;
        }
        Vector.divFrom = divFrom;
        function apply(f, v1, v2) {
            return Vector.construct(f(v1.x, v2.x), f(v1.y, v2.y));
        }
        Vector.apply = apply;
        function applyTo(f, v1, v2) {
            v1.x = f(v1.x, v2.x);
            v1.y = f(v1.y, v2.y);
            return v1;
        }
        Vector.applyTo = applyTo;
        ;
        function hadamard(v1, v2) {
            return Vector.apply((a, b) => a * b, v1, v2);
        }
        Vector.hadamard = hadamard;
        function dot(v1, v2) {
            return v1.x * v2.x + v1.y * v2.y;
        }
        Vector.dot = dot;
        function cross(v1, v2) {
            return v1.x * v2.y - v2.x * v1.y;
        }
        Vector.cross = cross;
        function squaredLength(v) {
            return v.x * v.x + v.y * v.y;
        }
        Vector.squaredLength = squaredLength;
        function length(v) {
            return Math.sqrt(squaredLength(v));
        }
        Vector.length = length;
        function squaredDistance(v1, v2) {
            return squaredLength(sub(v1, v2));
        }
        Vector.squaredDistance = squaredDistance;
        function distance(v1, v2) {
            return length(sub(v1, v2));
        }
        Vector.distance = distance;
        function isZero(v) {
            return Math.abs(v.x) < D && Math.abs(v.y) < D;
        }
        Vector.isZero = isZero;
        function atan(v) {
            return Math.atan2(v.y, v.x);
        }
        Vector.atan = atan;
        function rotate(v, a) {
            return Vector.rotateSC(v, Math.sin(a), Math.cos(a));
        }
        Vector.rotate = rotate;
        function rotateSC(v, s, c) {
            return Vector.construct(v.x * c - v.y * s, v.x * s + v.y * c);
        }
        Vector.rotateSC = rotateSC;
        function rotate90(v) {
            return Vector.construct(-v.y, v.x);
        }
        Vector.rotate90 = rotate90;
        function normalize(v) {
            const d = squaredLength(v);
            if (Math.abs(d) < D) {
                return undefined;
            }
            const l = Math.sqrt(d);
            return Vector.construct(v.x / l, v.y / l);
        }
        Vector.normalize = normalize;
        function fromEvent(event) {
            return Vector.construct(event.offsetX, event.offsetY);
        }
        Vector.fromEvent = fromEvent;
    })(Vector = UltimateSlide.Vector || (UltimateSlide.Vector = {}));
    function checkFlipRotation(polygon1, polygon2) {
        {
            const result = checkRotation(polygon1, polygon2);
            if (result !== undefined) {
                return { scale: Vector.construct(result.scale, result.scale), rotation: result.rotation };
            }
        }
        {
            const polygon = [];
            for (const p of polygon2) {
                polygon.push(Vector.construct(-p.x, p.y));
            }
            polygon.reverse();
            const resultF = checkRotation(polygon1, polygon);
            if (resultF !== undefined) {
                return { scale: Vector.construct(-resultF.scale, resultF.scale), rotation: resultF.rotation };
            }
        }
        return null;
    }
    UltimateSlide.checkFlipRotation = checkFlipRotation;
    function checkRotation(polygon1, polygon2) {
        const n = polygon1.length;
        if (polygon2.length !== n) {
            return undefined;
        }
        let a1 = undefined;
        let i1 = undefined;
        let l1 = undefined;
        let s = 0;
        let m = 0;
        for (const [i, p] of Lib.enumerate(polygon1)) {
            if (!Vector.isZero(p)) {
                if (a1 === undefined || i1 === undefined) {
                    l1 = Vector.length(p);
                    a1 = Vector.atan(p);
                    i1 = i;
                }
                s += Vector.length(p);
                m++;
            }
        }
        const averageLength = s / m;
        const margin = Math.pow(averageLength * 0.01, 2);
        if (a1 === undefined || i1 === undefined || l1 === undefined) {
            return undefined;
        }
        let min;
        for (const [i, p2] of Lib.enumerate(polygon2)) {
            if (Vector.isZero(p2)) {
                continue;
            }
            const a = a1 - Vector.atan(p2);
            const r = l1 / Vector.length(p2);
            const c = Math.cos(a);
            const s = Math.sin(a);
            let match = true;
            for (const [j, p2t] of Lib.enumerate(polygon2)) {
                const p1t = polygon1[(i1 - i + j + n) % n];
                const p2t2 = Vector.mul(Vector.rotateSC(p2t, s, c), r);
                const sd = Vector.squaredDistance(p1t, p2t2);
                if (sd > margin) {
                    match = false;
                    break;
                }
            }
            if (match) {
                if (min === undefined || Math.abs(min.rotation) > Math.abs(a)) {
                    min = { scale: r, rotation: a };
                }
            }
        }
        return min;
    }
    UltimateSlide.checkRotation = checkRotation;
    function makeSVG(width, height, shiftX, shiftY, polygons) {
        const svg = [`<svg version="1.1" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`];
        for (const polygon of polygons) {
            const points = [];
            for (const point of polygon) {
                points.push(`${point.x + shiftX},${point.y + shiftY}`);
            }
            svg.push(`<polygon points="${points.join(" ")}"></polygon>\n`);
        }
        svg.push("</svg>");
        return svg.join("");
    }
    UltimateSlide.makeSVG = makeSVG;
    function calcDistance(l1, l2, p) {
        const d1 = Vector.distance(l1, p);
        const d2 = Vector.distance(l2, p);
        const v1 = Vector.sub(l2, l1);
        const l = Vector.squaredLength(v1);
        if (l > 0.0001) {
            const v = Vector.sub(p, l1);
            const s = Vector.dot(v1, v) / l;
            if (s < 0) {
                return d1;
            }
            else if (s > 1) {
                return d2;
            }
            else {
                return Math.abs(Vector.dot(Vector.rotate90(v1), v)) / Math.sqrt(l);
            }
        }
        else {
            return Math.min(d1, d2);
        }
    }
    UltimateSlide.calcDistance = calcDistance;
    function convertPolygonToShape(polygon) {
        const count = polygon.length;
        const [min, max] = getBoundingRect(polygon);
        const size = Vector.sub(max, min);
        const center = Vector.construct(0, 0);
        const newPolygon = [];
        for (const p of polygon) {
            const t = Vector.copy(p);
            Vector.addTo(center, t);
            newPolygon.push(t);
        }
        Vector.divFrom(center, count);
        let radius = 0;
        for (const p of newPolygon) {
            Vector.subFrom(p, center);
            radius = Math.max(radius, Vector.squaredLength(p));
        }
        return { shape: { count, polygon: newPolygon, center: Vector.sub(center, min), size, radius: Math.sqrt(radius) }, center };
    }
    UltimateSlide.convertPolygonToShape = convertPolygonToShape;
    function getText(elem) {
        let g = null;
        while (true) {
            if (elem.parentNode instanceof SVGElement) {
                elem = elem.parentNode;
            }
            else {
                break;
            }
            if (elem.tagName === "g") {
                const texts = elem.getElementsByTagName("text");
                if (texts !== null && texts.length > 0) {
                    const textElem = texts[0];
                    const matrix = textElem.getCTM();
                    const x = SVG.getAttribute(textElem, "x");
                    const y = SVG.getAttribute(textElem, "y");
                    if (matrix !== null && x !== null && y !== null) {
                        const t = new DOMPoint(parseFloat(x), parseFloat(y)).matrixTransform(matrix);
                        return { value: Dom.innerText(textElem), center: Vector.construct(t.x, t.y) };
                    }
                }
            }
        }
        return null;
    }
    class SVGParseError extends Error {
        constructor(message) {
            super(message);
            this.name = 'SVGParseError';
        }
    }
    function convertPathData(svgPath) {
        const d = SVG.getAttribute(svgPath, "d");
        if (d === null) {
            return null;
        }
        const polygon = [];
        const data = d.split(/\s+/);
        data.reverse();
        let x = 0;
        let y = 0;
        let nextCommand = undefined;
        let skip = false;
        const pop = () => {
            const v = data.pop();
            if (v === undefined) {
                throw new SVGParseError(`\"d\"属性が途中で終わっているようです: d=\"${d}\"`);
            }
            return v;
        };
        const m = () => {
            const d = pop().split(",");
            x += parseFloat(d[0]);
            y += parseFloat(d[1]);
        };
        const M = () => {
            const d = pop().split(",");
            x = parseFloat(d[0]);
            y = parseFloat(d[1]);
        };
        while (data.length > 0) {
            let command;
            if ("0123456789-".includes(data[data.length - 1][0])) {
                command = nextCommand;
            }
            else {
                command = pop();
            }
            if (command === undefined) {
                throw new SVGParseError(`path要素の\"d\"属性が不正です。コマンド以外から始まっているかも知れません: d=\"${d}\"`);
            }
            else if (command === "m") {
                m();
                nextCommand = "l";
            }
            else if (command === "M") {
                M();
                nextCommand = "L";
            }
            else if ("LlHhVv".includes(command)) {
                polygon.push(Vector.construct(x, y));
                if (command === "H") {
                    x = parseFloat(pop());
                }
                else if (command === "h") {
                    x += parseFloat(pop());
                }
                else if (command === "V") {
                    y = parseFloat(pop());
                }
                else if (command === "v") {
                    y += parseFloat(pop());
                }
                else if (command === "l") {
                    m();
                }
                else if (command === "L") {
                    M();
                }
                polygon.push(Vector.construct(x, y));
                nextCommand = command;
            }
            else if (command === "z" || command === "Z") {
            }
            else {
                throw new Error(`path要素の\"d\"属性のパスコマンド\"${command}\"には対応していません。このツールで読み込むためには直線のみでpathを作って下さい: d=\"${d}\"`);
            }
        }
        if (polygon.length === 0) {
            return null;
        }
        const result = [];
        for (const [i, p] of Lib.enumerate(polygon)) {
            const p0 = polygon[(i - 1 + polygon.length) % polygon.length];
            if (p0.x !== p.x || p0.y !== p.y) {
                result.push(p);
            }
        }
        if (result.length === 0) {
            return null;
        }
        return result;
    }
    function parseSVG(svg) {
        const dummy = Dom.elem("iframe", { style: { width: "10%", height: "10%", overflow: "hidden", visibility: "invisible", position: "absolute" } });
        dummy.sandbox.add("allow-same-origin");
        Dom.append(document.body, dummy);
        if (dummy.contentDocument === null) {
            return "内部エラーでSVGファイルを読み込めませんでした";
        }
        let svgPolygons;
        let svgPaths;
        try {
            const parser = new DOMParser();
            const data = parser.parseFromString(svg, "image/svg+xml");
            const parseError = data.querySelector("parsererror");
            if (parseError) {
                return "SVGファイルとしてパースできませんでした";
            }
            const root = data.documentElement;
            dummy.contentDocument.body.appendChild(root);
            svgPolygons = root.getElementsByTagName("polygon");
            svgPaths = root.getElementsByTagName("path");
            const polygons = [];
            if (svgPolygons instanceof HTMLCollection) {
                for (let i = 0; i < svgPolygons.length; i++) {
                    const svgPolygon = svgPolygons[i];
                    if (!(svgPolygon instanceof SVGPolygonElement)) {
                        continue;
                    }
                    const matrix = svgPolygon.getCTM();
                    if (matrix === null) {
                        throw new SVGParseError("\"polygon\"要素の変換行列を取得できませんでした");
                    }
                    const polygon = [];
                    for (let j = 0; j < svgPolygon.points.length; j++) {
                        const point = svgPolygon.points[j];
                        const t = new DOMPoint(point.x, point.y).matrixTransform(matrix);
                        const v = Vector.construct(t.x, t.y);
                        polygon.push(v);
                    }
                    polygons.push({ polygon, text: getText(svgPolygon) });
                }
            }
            if (svgPaths instanceof HTMLCollection) {
                for (let i = 0; i < svgPaths.length; i++) {
                    const svgPath = svgPaths[i];
                    if (!(svgPath instanceof SVGPathElement)) {
                        continue;
                    }
                    const matrix = svgPath.getCTM();
                    if (matrix === null) {
                        throw new SVGParseError("\"path\"要素の変換行列を取得できませんでした");
                    }
                    //					console.log(SVG.getAttribute(svgPath, "transform"), matrix);
                    const polygonTmp = convertPathData(svgPath);
                    if (polygonTmp !== null) {
                        const polygon = [];
                        for (const p of polygonTmp) {
                            const t = new DOMPoint(p.x, p.y).matrixTransform(matrix);
                            polygon.push(Vector.construct(t.x, t.y));
                        }
                        polygons.push({ polygon, text: getText(svgPath) });
                    }
                }
            }
            for (const polygon of polygons) {
                if (!isClockwize(polygon.polygon)) {
                    polygon.polygon.reverse();
                }
            }
            return polygons;
        }
        catch (e) {
            return `SVGファイルのパースに失敗しました。${e.message}`;
        }
        finally {
            Dom.remove(dummy);
        }
    }
    UltimateSlide.parseSVG = parseSVG;
    function isIn(polygon, pos) {
        let prev = Vector.normalize(Vector.sub(polygon[polygon.length - 1], pos));
        if (prev === undefined) {
            return true;
        }
        let a = 0;
        for (const p of polygon) {
            const v = Vector.normalize(Vector.sub(p, pos));
            if (v === undefined) {
                return true;
            }
            const d = Vector.dot(prev, v);
            const t = d < 1 ? Math.acos(d) : 0;
            if (Vector.cross(prev, v) < 0) {
                a -= t;
            }
            else {
                a += t;
            }
            prev = v;
        }
        return Math.abs(a) > Math.PI;
    }
    UltimateSlide.isIn = isIn;
    function isClockwize(polygon) {
        let a = 0;
        for (let i = 0; i < polygon.length; i++) {
            const p1 = polygon[i];
            const p2 = polygon[(i + 1) % polygon.length];
            a += p1.x * p2.y - p2.x * p1.y;
        }
        return a > 0;
    }
    UltimateSlide.isClockwize = isClockwize;
    function getBoundingRect(polygon) {
        const min = Vector.copy(polygon[0]);
        const max = Vector.copy(polygon[0]);
        for (let i = 1; i < polygon.length; i++) {
            const p = polygon[i];
            Vector.applyTo(Math.min, min, p);
            Vector.applyTo(Math.max, max, p);
        }
        return [min, max];
    }
    UltimateSlide.getBoundingRect = getBoundingRect;
    function isInRect(polygon, topLeft, bottomRight) {
        for (const p of polygon) {
            if (p.x < topLeft.x || p.x > bottomRight.x || p.y < topLeft.y || p.y > bottomRight.y) {
                return false;
            }
        }
        return true;
    }
    UltimateSlide.isInRect = isInRect;
    let Matrix;
    (function (Matrix) {
        function identity() {
            return [1, 0, 0, 0, 1, 0];
        }
        Matrix.identity = identity;
        function construct(a, b, c, d, e, f) {
            return [a, b, c, d, e, f];
        }
        Matrix.construct = construct;
        function translate(v) {
            return [1, 0, v.x, 0, 1, v.y];
        }
        Matrix.translate = translate;
        function scale(v) {
            return [v.x, 0, 0, 0, v.y, 0];
            ;
        }
        Matrix.scale = scale;
        function rotate(t) {
            const cos = Math.cos(t);
            const sin = Math.sin(t);
            return [cos, -sin, 0, sin, cos, 0];
        }
        Matrix.rotate = rotate;
        function mul(m1, m2) {
            return [
                m1[0] * m2[0] + m1[1] * m2[3],
                m1[0] * m2[1] + m1[1] * m2[4],
                m1[0] * m2[2] + m1[1] * m2[5] + m1[2],
                m1[3] * m2[0] + m1[4] * m2[3],
                m1[3] * m2[1] + m1[4] * m2[4],
                m1[3] * m2[2] + m1[4] * m2[5] + m1[5],
            ];
        }
        Matrix.mul = mul;
        function mulAll(...m) {
            if (m.length > 0) {
                let result = m[0];
                for (let i = 1; i < m.length; i++) {
                    result = Matrix.mul(result, m[i]);
                }
                return result;
            }
            else {
                return Matrix.identity();
            }
        }
        Matrix.mulAll = mulAll;
        function transform(m, v) {
            return Vector.construct(m[0] * v.x + m[1] * v.y + m[2], m[3] * v.x + m[4] * v.y + m[5]);
        }
        Matrix.transform = transform;
        function inv(m) {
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
        Matrix.inv = inv;
        function toCSS(m) {
            return `matrix(${m[0]} ${m[3]} ${m[1]} ${m[4]} ${m[2]} ${m[5]})`;
        }
        Matrix.toCSS = toCSS;
        function getTranslate(m) {
            return Vector.construct(m[2], m[5]);
        }
        Matrix.getTranslate = getTranslate;
    })(Matrix = UltimateSlide.Matrix || (UltimateSlide.Matrix = {}));
    function shrinkPolygon(polygon, width) {
        const result = [];
        let lines = [];
        let p0 = polygon[polygon.length - 1];
        for (let i = 0; i < polygon.length; i++) {
            const p1 = polygon[i];
            const vx = p1.x - p0.x;
            const vy = p1.y - p0.y;
            const d = Math.sqrt(vx * vx + vy * vy);
            if (Math.abs(d) < 0.001) {
                continue;
            }
            const dx = -width * vy / d;
            const dy = width * vx / d;
            const x0 = p0.x + dx;
            const y0 = p0.y + dy;
            lines.push({ a: vy, b: vx, c: vx * y0 - vy * x0 });
            p0 = p1;
        }
        if (lines.length >= 2) {
            let l0 = lines[lines.length - 1];
            for (let i = 0; i < lines.length; i++) {
                const l1 = lines[i];
                const d = l1.a * l0.b - l0.a * l1.b;
                if (Math.abs(d) < 0.0001) {
                    continue;
                }
                const x = (l1.b * l0.c - l0.b * l1.c) / d;
                const y = (l1.a * l0.c - l0.a * l1.c) / d;
                result.push({ x, y });
                l0 = l1;
            }
        }
        return result;
    }
    UltimateSlide.shrinkPolygon = shrinkPolygon;
    function calcMinMax(iterator) {
        let minX;
        let minY;
        let maxX;
        let maxY;
        for (const v of iterator) {
            if (minX === undefined || minX > v.x) {
                minX = v.x;
            }
            if (maxX === undefined || maxX < v.x) {
                maxX = v.x;
            }
            if (minY === undefined || minY > v.y) {
                minY = v.y;
            }
            if (maxY === undefined || maxY < v.y) {
                maxY = v.y;
            }
        }
        if (minX !== undefined && minY !== undefined && maxX !== undefined && maxY !== undefined) {
            return [Vector.construct(minX, minY), Vector.construct(maxX, maxY)];
        }
        else {
            return [undefined, undefined];
        }
    }
    UltimateSlide.calcMinMax = calcMinMax;
    function sumVectors(iterator) {
        const sum = Vector.construct(0, 0);
        for (const v of iterator) {
            Vector.addTo(sum, v);
        }
        return sum;
    }
    UltimateSlide.sumVectors = sumVectors;
    function calcCenter(points) {
        return Vector.div(sumVectors(points), points.length);
    }
    UltimateSlide.calcCenter = calcCenter;
    // ポリゴンをモーフィングデータ作成用の中間データに変換
    function calculateMorphPolygonData(polygon) {
        // 結果を保持する配列
        const data = [];
        // 切片計算のために各頂点の角度を保存しておく配列
        const angles = [];
        // 処理中の頂点の角度と、始点からの辺の長さの合計を保持する関数
        let angle = Vector.atan(polygon[0]);
        let distance = 0;
        // 頂点までの辺の長さの合計を、総延長が1になるよう修正しつつ、切片の平均を求めるため、とりあえず合計を求める
        let sumAngles = 0;
        // 頂点を順に処理
        for (const [i, p0] of Lib.enumerate(polygon)) {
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
        for (const p of data) {
            p.distance /= distance;
        }
        // 切片の平均と、求めたデータを返す
        return { angle: sumAngles / distance, points: data };
    }
    UltimateSlide.calculateMorphPolygonData = calculateMorphPolygonData;
    // 中間データ2つから、モーフィング用のデータに変換
    function calculateMorphData(data1, data2) {
        const c1 = data1.points.length;
        const c2 = data2.points.length;
        // 2つのデータの切片の平均から、2つ目のデータをどれだけずらせば、平均のグラフが重なるか? をrに求める
        const a1 = data1.angle;
        const a2 = data2.angle;
        const shift = (a2 - a1) / (Math.PI * 2);
        const makeGetFunc = (data, shift) => {
            return (i) => {
                let v = shift;
                while (i >= data.length) {
                    v += 1;
                    i -= data.length;
                }
                const p = data[i];
                return { distance: p.distance + v, position: p.position };
            };
        };
        const get1 = makeGetFunc(data1.points, 0);
        const get2 = makeGetFunc(data2.points, shift);
        const forward = (get, o) => {
            let s = 0;
            let p = get(s);
            while (true) {
                const n = get(s + 1);
                if (n.distance < o.distance) {
                    p = n;
                    s++;
                }
                else {
                    return [s, p];
                }
            }
        };
        let [s1, p1] = forward(get1, get2(0));
        let [s2, p2] = forward(get2, p1);
        // 最終的なモーフィング用のデータを格納するための配列
        const result = [];
        let i1 = 0;
        let i2 = 0;
        while (i1 < c1 || i2 < c2) {
            if (p1.distance <= p2.distance) {
                i1++;
                const n1 = get1(s1 + i1);
                const v = (n1.distance - p1.distance);
                while (true) {
                    let r = v != 0 ? (p2.distance - p1.distance) / v : 0.5;
                    if (r < 0) {
                        r = 0;
                    }
                    else if (r > 1) {
                        r = 1;
                    }
                    //					r = 0.5;
                    result.push({ point1: Vector.add(Vector.mul(p1.position, 1 - r), Vector.mul(n1.position, r)), point2: p2.position });
                    const n2 = get2(s2 + i2 + 1);
                    if (n2.distance >= n1.distance) {
                        break;
                    }
                    p2 = n2;
                    i2++;
                }
                p1 = n1;
            }
            else {
                i2++;
                const n2 = get2(s2 + i2);
                const v = (n2.distance - p2.distance);
                while (p1.distance < n2.distance) {
                    let r = v != 0 ? (p1.distance - p2.distance) / v : 0.5;
                    if (r < 0) {
                        r = 0;
                    }
                    else if (r > 1) {
                        r = 1;
                    }
                    //					r = 0.5;
                    result.push({ point1: p1.position, point2: Vector.add(Vector.mul(p2.position, 1 - r), Vector.mul(n2.position, r)) });
                    const n1 = get1(s1 + i1 + 1);
                    if (n1.distance >= n2.distance) {
                        break;
                    }
                    p1 = n1;
                    i1++;
                }
                p2 = n2;
            }
        }
        return result;
    }
    UltimateSlide.calculateMorphData = calculateMorphData;
    function initializeErrorPanel() {
        const error_panel = Dom.get(HTMLElement, "error_panel");
        Dom.addEventListener(error_panel, "dblclick", () => {
            Dom.removeClass(error_panel, "show");
            Dom.clear(error_panel);
        });
        return (error) => {
            if (error_panel.firstChild === null) {
                Dom.append(error_panel, error);
            }
            else {
                Dom.append(error_panel, Dom.elem("br"), error);
            }
            Dom.appendClass(error_panel, "show");
        };
    }
    UltimateSlide.initializeErrorPanel = initializeErrorPanel;
    class DoubleMap {
        constructor() {
            this.table = new Map();
        }
        add(k1, k2, v) {
            const t = this.table.get(k1);
            if (t === undefined) {
                const t = new Map();
                t.set(k2, [v]);
                this.table.set(k1, t);
            }
            else {
                const l = t.get(k2);
                if (l === undefined) {
                    t.set(k2, [v]);
                }
                else {
                    l.push(v);
                }
            }
        }
        get(k1, k2) {
            const t = this.table.get(k1);
            if (t !== undefined) {
                const l = t.get(k2);
                if (l !== undefined) {
                    return l;
                }
            }
            return [];
        }
    }
    UltimateSlide.DoubleMap = DoubleMap;
    function readSVGData(svg) {
        const tilesRaw = parseSVG(svg);
        if (typeof (tilesRaw) === "string") {
            return `ファイルエラー: ${tilesRaw}`;
        }
        if (tilesRaw.length === 0) {
            return "pathやpolygonが含まれていないファイルです";
        }
        const [min, max] = calcMinMax((function* () {
            for (const tile of tilesRaw) {
                for (const p of tile.polygon) {
                    yield p;
                }
            }
        })());
        if (min === undefined || max === undefined) {
            return "有効なpathやpolygonが含まれていないファイルです";
        }
        const size = Vector.sub(max, min);
        const s = Math.min(size.x, size.y);
        const tiles = [];
        for (const tile of tilesRaw) {
            const polygon = [];
            const center = calcCenter(tile.polygon);
            for (const p of tile.polygon) {
                polygon.push(Vector.sub(p, center));
            }
            tiles.push({ polygon, text: tile.text, center });
        }
        const graph = createConnectionGraph(s * 0.001, tilesRaw, tiles);
        const colors = findColorSetting(graph);
        return { tiles, min, max, graph, colors };
    }
    UltimateSlide.readSVGData = readSVGData;
    function createConnectionGraph(margin, tilesRaw, tiles) {
        const table = new DoubleMap();
        const graph = [];
        for (const [i, tile] of Lib.enumerate(tilesRaw)) {
            for (const [j, p] of Lib.enumerate(tile.polygon)) {
                table.add(Math.floor(p.x / margin), Math.floor(p.y / margin), [i, j]);
            }
            graph.push([]);
        }
        for (const [i1, tile1] of Lib.enumerate(tilesRaw)) {
            for (const [j1, p11] of Lib.enumerate(tile1.polygon)) {
                const polygon1 = tile1.polygon;
                const p12 = polygon1[(j1 + 1) % polygon1.length];
                const x = Math.floor(p12.x / margin);
                const y = Math.floor(p12.y / margin);
                for (let ty = y - 1; ty <= y + 1; ty++) {
                    for (let tx = x - 1; tx <= x + 1; tx++) {
                        for (const [i2, j21] of table.get(tx, ty)) {
                            if (i1 >= i2) {
                                continue;
                            }
                            const polygon2 = tilesRaw[i2].polygon;
                            const j22 = (j21 + 1) % polygon2.length;
                            const p21 = polygon2[j21];
                            const d1 = Vector.distance(p12, p21);
                            if (d1 > margin) {
                                continue;
                            }
                            const p22 = polygon2[j22];
                            const d2 = Vector.distance(p11, p22);
                            if (d2 > margin) {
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
    UltimateSlide.createConnectionGraph = createConnectionGraph;
    const candsTable = [];
    {
        for (let i = 0; i < 16; i++) {
            const l = [];
            for (let j = 0; j < 4; j++) {
                const b = 1 << j;
                if ((i & b) !== 0) {
                    l.push(b);
                }
            }
            candsTable.push(l);
        }
    }
    function setColorTableValue(graph, v, b, table, queue) {
        for (const n of graph[v]) {
            let t = table[n.index];
            if ((t & b) !== 0) {
                t ^= b;
                if (t === 0) {
                    return false;
                }
                queue[candsTable[t].length].push(n.index);
                table[n.index] = t;
            }
        }
        table[v] = b;
        return true;
    }
    function findColorSetting(graph) {
        const n = graph.length;
        function fill(c) {
            const queue = [];
            for (let i = 0; i <= c; i++) {
                queue.push([]);
            }
            let table = [];
            const all = (1 << c) - 1;
            for (let i = 0; i < n; i++) {
                table.push(all);
                queue[c].push(i);
            }
            function calc(table, queue) {
                while (true) {
                    let ended = true;
                    for (let l = 1; l <= c; l++) {
                        const v = queue[l].pop();
                        if (v !== undefined) {
                            ended = false;
                            const cands = candsTable[table[v]];
                            if (cands.length !== l) {
                                continue;
                            }
                            if (cands.length === c) {
                                if (!setColorTableValue(graph, v, 1, table, queue)) {
                                    return false; // never happen
                                }
                                const neighbors = graph[v];
                                if (neighbors.length > 0) {
                                    if (!setColorTableValue(graph, neighbors[0].index, 2, table, queue)) {
                                        return false; // never happen
                                    }
                                }
                            }
                            else {
                                for (const [i, b] of Lib.enumerate(cands)) {
                                    if (i < cands.length - 1) {
                                        const tmpTable = [...table];
                                        const tmpQueue = [];
                                        for (const q of queue) {
                                            tmpQueue.push([...q]);
                                        }
                                        if (setColorTableValue(graph, v, b, tmpTable, tmpQueue)) {
                                            const result = calc(tmpTable, tmpQueue);
                                            if (result !== false) {
                                                return result;
                                            }
                                        }
                                    }
                                    else {
                                        if (!setColorTableValue(graph, v, b, table, queue)) {
                                            return false;
                                        }
                                    }
                                }
                            }
                            break;
                        }
                    }
                    if (ended) {
                        break;
                    }
                }
                return table;
            }
            return calc(table, queue);
        }
        for (let c = 2; c <= 4; c++) {
            const result = fill(c);
            if (result !== false) {
                const color = [];
                for (let b of result) {
                    let j = 0;
                    while (b !== 1) {
                        b >>= 1;
                        j++;
                    }
                    color.push(j);
                }
                return color;
            }
        }
        return null;
    }
    UltimateSlide.findColorSetting = findColorSetting;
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
    function readFile(input) {
        return __awaiter(this, void 0, void 0, function* () {
            if (input.files === null) {
                return Promise.reject("ファイルがありません");
            }
            const file = input.files[0];
            input.value = "";
            if (file === undefined) {
                return Promise.reject("ファイルがありません");
            }
            const filename = file.name;
            const reader = new FileReader();
            return new Promise((accept, reject) => {
                reader.addEventListener("loadend", () => {
                    if (reader.result !== null && typeof (reader.result) === "string") {
                        accept({ filename, content: reader.result });
                    }
                    else {
                        reject("ファイルを読み込みませんでした");
                    }
                });
                reader.readAsText(file);
            });
        });
    }
    UltimateSlide.readFile = readFile;
    function loadFile() {
        return __awaiter(this, void 0, void 0, function* () {
            return new Promise((accept, _) => {
                const input = Dom.elem("input", { type: "file", style: { display: "none", visibility: "hidden", position: "fixed", width: "1px", height: "1px", overflow: "hidden" } });
                Dom.addEventListener(input, "change", () => {
                    Dom.remove(input);
                    accept(readFile(input));
                });
                Dom.addEventListener(input, "cancel", () => {
                    Dom.remove(input);
                    accept(false);
                });
                Dom.append(document.body, input);
                input.click();
            });
        });
    }
    UltimateSlide.loadFile = loadFile;
    function random(n) {
        return Math.floor(Math.random() * n);
    }
    UltimateSlide.random = random;
    function randomPick(l) {
        return l[Math.floor(Math.random() * l.length)];
    }
    UltimateSlide.randomPick = randomPick;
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
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.svg.ts"/>
/// <reference path="./game_geometry.ts"/>
var UltimateSlide;
/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.svg.ts"/>
/// <reference path="./game_geometry.ts"/>
(function (UltimateSlide) {
    UltimateSlide.Dom = Lib.Dom;
    UltimateSlide.SVG = Lib.SVG;
    const TileSize = UltimateSlide.Vector.construct(100, 100);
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
    class IDTable {
        constructor() {
            this.id = 0;
            this.removed = [];
        }
        get() {
            const id = this.removed.pop();
            if (id !== undefined) {
                return id;
            }
            else {
                return this.id++;
            }
        }
        remove(id) {
            this.removed.push(id);
        }
    }
    class Tile {
        constructor(shape, text, textOffset, transform, polygon, border, edges, flipped) {
            this.shape = shape;
            this.textOffset = textOffset;
            this.transform = transform;
            this.polygon = polygon;
            this.border = border;
            this.edges = edges;
            this.flipped = flipped;
            this.selected = false;
            this.pointed = false;
            this.curPolygon = [];
            this.textNode = UltimateSlide.Dom.text("");
            this.textElem = UltimateSlide.SVG.elem("text", { className: "tile_text" }, this.textNode);
            this.id = Tile.idTable.get();
            this.setText(text);
            this.updatePos();
        }
        static fromShape(shape, polygon, pos) {
            const border = UltimateSlide.SVG.elem("g");
            polygon.setAttribute("class", "editor_tile");
            const edges = [];
            for (let i = 0; i < shape.polygon.length; i++) {
                const p1 = shape.polygon[i];
                const p2 = shape.polygon[(i + 1) % shape.polygon.length];
                const line = UltimateSlide.SVG.elem("line", { x1: p1.x.toString(), y1: p1.y.toString(), x2: p2.x.toString(), y2: p2.y.toString(), className: "edge" });
                UltimateSlide.Dom.append(border, line);
                edges.push({ line, mergedTile: null, mergedIndex: 0 });
            }
            return new Tile(shape, "", UltimateSlide.Vector.construct(0, 0), UltimateSlide.Matrix.translate(pos), polygon, border, edges, false);
        }
        static fromTile(tile) {
            var _a;
            const border = UltimateSlide.SVG.elem("g");
            const polygon = UltimateSlide.SVG.polygon((_a = tile.polygon.getAttribute("points")) !== null && _a !== void 0 ? _a : "", "", "");
            const edges = [];
            for (const edge of tile.edges) {
                const newLine = UltimateSlide.SVG.elem("line", { className: "edge" });
                for (const attr of ["x1", "y1", "x2", "y2"]) {
                    const value = UltimateSlide.SVG.getAttribute(edge.line, attr);
                    if (value !== null) {
                        UltimateSlide.SVG.setAttribute(newLine, attr, value);
                    }
                }
                UltimateSlide.Dom.append(border, newLine);
                edges.push({ line: newLine, mergedTile: null, mergedIndex: 0 });
            }
            return new Tile(tile.shape, tile.getText(), tile.textOffset, tile.transform, polygon, border, edges, tile.flipped);
        }
        setText(text) {
            this.textNode.nodeValue = text;
        }
        getText() {
            var _a;
            return (_a = this.textNode.nodeValue) !== null && _a !== void 0 ? _a : "";
        }
        center() {
            return UltimateSlide.Matrix.getTranslate(this.transform);
        }
        free() {
            Tile.idTable.remove(this.id);
        }
        updatePos() {
            UltimateSlide.SVG.setAttribute(this.polygon, "transform", `${UltimateSlide.Matrix.toCSS(this.transform)}`);
            UltimateSlide.SVG.setAttribute(this.border, "transform", `${UltimateSlide.Matrix.toCSS(this.transform)}`);
            const textCenter = UltimateSlide.Vector.add(UltimateSlide.Matrix.transform(this.transform, UltimateSlide.Vector.construct(0, 0)), this.textOffset);
            UltimateSlide.SVG.setAttribute(this.textElem, "transform", `translate(${textCenter.x} ${textCenter.y})`);
            for (let i = 0; i < this.shape.polygon.length; i++) {
                this.curPolygon[i] = UltimateSlide.Matrix.transform(this.transform, this.shape.polygon[i]);
            }
        }
    }
    Tile.idTable = new IDTable();
    ;
    class Summarizer {
        constructor(functions) {
            this.functions = functions;
            this.data = [];
            this.add = (...values) => {
                this.data.push(...values);
                this.add = (...values) => {
                    for (let i = 0; i < this.functions.length; i++) {
                        this.data[i] = this.functions[i](this.data[i], values[i]);
                    }
                };
            };
        }
        get() {
            return this.data;
        }
    }
    ;
    class ModeAdding {
        constructor(shape, svg, path, div, offset) {
            this.shape = shape;
            this.svg = svg;
            this.path = path;
            this.div = div;
            this.offset = offset;
        }
    }
    class ModeHolding {
        constructor(mode, target, startPos) {
            this.mode = mode;
            this.target = target;
            this.startPos = startPos;
        }
    }
    class ModeMoving {
        constructor(mode, frame, mousePos) {
            this.mode = mode;
            this.frame = frame;
            this.targets = [];
            //		public center: Vector;
            this.scale = UltimateSlide.Vector.construct(1, 1);
            this.tmpTransform = null;
            this.offset = UltimateSlide.Vector.rotate(UltimateSlide.Vector.sub(mousePos, frame.center), -frame.angle);
            this.updateMatrix();
        }
        updateMatrix(tmpParams = null) {
            if (tmpParams === null) {
                this.transform = UltimateSlide.Matrix.mul(UltimateSlide.Matrix.translate(this.frame.center), UltimateSlide.Matrix.mul(UltimateSlide.Matrix.rotate(this.frame.angle), UltimateSlide.Matrix.scale(this.scale)));
            }
            else {
                const [c, a, r] = tmpParams;
                this.transform = UltimateSlide.Matrix.mul(UltimateSlide.Matrix.translate(c), UltimateSlide.Matrix.mul(UltimateSlide.Matrix.rotate(a), UltimateSlide.Matrix.scale(r)));
            }
            this.transformInv = UltimateSlide.Matrix.inv(this.transform);
        }
        addTarget(tile) {
            this.targets.push({
                tile,
                transform: UltimateSlide.Matrix.mul(this.transformInv, tile.transform),
            });
        }
        updateTargets() {
            for (const target of this.targets) {
                target.tile.transform = UltimateSlide.Matrix.mul(this.transform, target.transform);
                target.tile.updatePos();
            }
        }
    }
    class ModeSelecting {
        constructor(startPos) {
            this.startPos = startPos;
        }
    }
    class SelectedFrame {
        constructor(center, size) {
            this.center = center;
            this.size = size;
            this.angle = 0;
        }
    }
    class Main {
        changeUsingFunctions() {
            if (this.elems.use_scalling_xy.checked) {
                UltimateSlide.SVG.removeClass(this.selectedIconResizeXGroup, "function_off");
                UltimateSlide.SVG.removeClass(this.selectedIconResizeYGroup, "function_off");
            }
            else {
                UltimateSlide.SVG.appendClass(this.selectedIconResizeXGroup, "function_off");
                UltimateSlide.SVG.appendClass(this.selectedIconResizeYGroup, "function_off");
            }
            if (this.elems.use_scalling.checked || this.elems.use_scalling_xy.checked) {
                UltimateSlide.SVG.removeClass(this.selectedIconResizeGroup, "function_off");
            }
            else {
                UltimateSlide.SVG.appendClass(this.selectedIconResizeGroup, "function_off");
            }
            if (this.elems.use_mirroring.checked) {
                UltimateSlide.SVG.removeClass(this.selectedIconMirrorGroup, "function_off");
            }
            else {
                UltimateSlide.SVG.appendClass(this.selectedIconMirrorGroup, "function_off");
            }
        }
        ;
        constructor() {
            this.mode = "loading";
            this.selectedFrame = null;
            this.changeUsingFunctionsHandler = (event) => {
                event.preventDefault();
                event.stopPropagation();
                this.changeUsingFunctions();
            };
            this.elems = UltimateSlide.Dom.
                collect(HTMLInputElement, "save", "file_name", "load_button", "open_new_tile", "editor_new_tile_make", "editor_new_tile_close", "use_mirroring", "use_scalling_off", "use_scalling", "use_scalling_xy", "button_clone", "button_delete", "tile_text", "tile_text_x", "tile_text_y", "set_tile_numbers", "delete_tile_texts").
                collect(HTMLTextAreaElement, "editor_new_tile_textarea").
                collect(HTMLElement, "editor", "editor_parts", "editor_editor", "editor_new_tile", "error_panel", "editor_arrow_up", "editor_arrow_down", "editor_parts_holder").table;
            this.svg = UltimateSlide.SVG.elem("svg");
            this.tilePane1 = UltimateSlide.SVG.elem("g", { className: "editor_tile_pane", id: "editor_tile_pane1" });
            this.tilePane2 = UltimateSlide.SVG.elem("g", { className: "editor_tile_pane", id: "editor_tile_pane2" });
            this.movingPane1 = UltimateSlide.SVG.elem("g", { className: "editor_moving_pane", id: "editor_moving_pane1" });
            this.movingPane2 = UltimateSlide.SVG.elem("g", { className: "editor_moving_pane", id: "editor_moving_pane2" });
            this.infoPane = UltimateSlide.SVG.elem("g", { id: "editor_info_pane" });
            this.selectingRect = UltimateSlide.SVG.elem("rect", { id: "editor_selecting_rect", visibility: "hidden" });
            this.selectedLines = [
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
            ];
            this.selectedGapLines = [
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
                UltimateSlide.SVG.elem("line"),
            ];
            this.selectedRects = [
                UltimateSlide.SVG.elem("rect", { className: "editor_move" }),
                UltimateSlide.SVG.elem("rect", { className: "editor_move" }),
                UltimateSlide.SVG.elem("rect", { className: "editor_move" }),
                UltimateSlide.SVG.elem("rect", { className: "editor_move" }),
            ];
            this.selectedIconResize = UltimateSlide.SVG.elem("text", { className: "editor_resize" }, "↔");
            this.selectedIconResizeX = UltimateSlide.SVG.elem("text", { className: "editor_resize_x" }, "↔");
            this.selectedIconResizeY = UltimateSlide.SVG.elem("text", { className: "editor_resize_y" }, "↔");
            this.selectedIconMirror = UltimateSlide.SVG.elem("text", { className: "editor_mirror" }, "⇄");
            this.selectedIconResizeGroup = UltimateSlide.SVG.elem("g", { className: "editor_functions" }, this.selectedIconResize, this.selectedGapLines[0], this.selectedGapLines[1]);
            this.selectedIconResizeXGroup = UltimateSlide.SVG.elem("g", { className: "editor_functions" }, this.selectedIconResizeX, this.selectedGapLines[2]);
            this.selectedIconResizeYGroup = UltimateSlide.SVG.elem("g", { className: "editor_functions" }, this.selectedIconResizeY, this.selectedGapLines[3]);
            this.selectedIconMirrorGroup = UltimateSlide.SVG.elem("g", { className: "editor_functions" }, this.selectedIconMirror);
            this.selectedIconRotate = UltimateSlide.SVG.elem("text", { className: "editor_rotate" }, "↻");
            this.selectedIcons = [...this.selectedRects, this.selectedIconResizeGroup, this.selectedIconResizeXGroup, this.selectedIconResizeYGroup, this.selectedIconRotate, this.selectedIconMirrorGroup];
            this.selectedRect = UltimateSlide.SVG.elem("g", { id: "editor_selected_rect", visibility: "hidden" }, ...this.selectedLines, ...this.selectedIcons);
            this.moveCursorText1 = UltimateSlide.Dom.text("");
            this.moveCursorText2 = UltimateSlide.Dom.text("");
            this.moveCursorFont1 = UltimateSlide.SVG.elem("text", {}, this.moveCursorText1);
            this.moveCursorFont2 = UltimateSlide.SVG.elem("text", {}, this.moveCursorText2);
            this.moveCursorLayer1 = UltimateSlide.SVG.elem("g", {}, this.moveCursorFont1, this.moveCursorFont2);
            this.moveCursorLayer2 = UltimateSlide.SVG.elem("g", {}, this.moveCursorLayer1);
            this.moveCursor = UltimateSlide.SVG.elem("g", { className: "move_cursor" }, this.moveCursorLayer2);
            this.setTileText = () => {
                if (this.singleSelectedTile !== null) {
                    this.singleSelectedTile.setText(this.elems.tile_text.value);
                }
            };
            this.setTileTextX = () => {
                if (this.singleSelectedTile !== null) {
                    this.singleSelectedTile.textOffset.x = parseFloat(this.elems.tile_text_x.value);
                    this.singleSelectedTile.updatePos();
                }
            };
            this.setTileTextY = () => {
                if (this.singleSelectedTile !== null) {
                    this.singleSelectedTile.textOffset.y = parseFloat(this.elems.tile_text_y.value);
                    this.singleSelectedTile.updatePos();
                }
            };
            this.setSVGSize = () => {
                UltimateSlide.Dom.remove(this.svg);
                UltimateSlide.SVG.setAttribute(this.svg, "width", (this.elems.editor_editor.clientWidth - 0).toString());
                UltimateSlide.SVG.setAttribute(this.svg, "height", (this.elems.editor_editor.clientHeight - 0).toString());
                UltimateSlide.Dom.append(this.elems.editor_editor, this.svg);
            };
            this.loadSVG = () => __awaiter(this, void 0, void 0, function* () {
                this.mode = "loading";
                try {
                    const svg = yield UltimateSlide.loadFile();
                    if (svg !== false) {
                        const polygons = UltimateSlide.parseSVG(svg.content);
                        if (typeof (polygons) !== "string") {
                            const data = this.addPolygons(polygons);
                            this.resetSelected();
                            for (const item of data) {
                                const points = [];
                                for (const p of item.shape.polygon) {
                                    points.push(`${p.x},${p.y}`);
                                }
                                const path = UltimateSlide.SVG.polygon(points.join(" "), "", "");
                                const tile = Tile.fromShape(item.shape, UltimateSlide.SVG.polygon(points.join(" "), "", ""), item.center);
                                if (item.text !== null) {
                                    tile.setText(item.text.value);
                                    tile.textOffset = UltimateSlide.Vector.sub(item.text.center, item.center);
                                }
                                tile.transform = UltimateSlide.Matrix.mulAll(tile.transform, UltimateSlide.Matrix.scale(item.scale), UltimateSlide.Matrix.rotate(-item.rotation));
                                if (item.scale.x < 0) {
                                    tile.flipped = true;
                                }
                                tile.updatePos();
                                this.addTile(tile);
                                this.setSelected(tile, true);
                            }
                            this.sepalateMergedLines();
                            this.updateLinesToMerge(true);
                            this.updateSelectedRect();
                        }
                        else {
                            this.showError(polygons);
                        }
                    }
                }
                catch (e) {
                    this.showError(e.toString());
                }
                finally {
                    this.mode = null;
                }
            });
            this.showError = UltimateSlide.initializeErrorPanel();
            this.setTileNumbers = () => {
                const numbersInUse = new Set();
                for (const tile of this.tiles) {
                    const text = tile.getText();
                    if (/^\d+$/.test(text)) {
                        numbersInUse.add(parseInt(text));
                    }
                }
                let i = 1;
                for (const tile of this.enumerateTilesInOrder()) {
                    if (tile.getText() == "") {
                        while (numbersInUse.has(i)) {
                            i++;
                        }
                        tile.setText(i.toString());
                        i++;
                    }
                }
            };
            this.cursorMode = null;
            this.save = () => {
                const summarizer = new Summarizer([Math.min, Math.min, Math.max, Math.max]);
                for (const tile of this.tiles) {
                    for (const point of tile.curPolygon) {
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
                if (xMin !== undefined && yMin !== undefined && xMax !== undefined && yMax !== undefined) {
                    const width = xMax + SVGMargin * 2;
                    const height = yMax + SVGMargin * 2;
                    const svg = [`<svg version="1.1" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">\n${SVGStyle}`];
                    for (const tile of this.enumerateTilesInOrder()) {
                        svg.push("<g>");
                        const points = [];
                        const center = UltimateSlide.Vector.construct(0, 0);
                        for (const p of tile.shape.polygon) {
                            const pos = UltimateSlide.Matrix.transform(tile.transform, p);
                            points.push(`${pos.x + SVGMargin},${pos.y + SVGMargin}`);
                            UltimateSlide.Vector.addTo(center, pos);
                        }
                        UltimateSlide.Vector.divFrom(center, tile.shape.polygon.length);
                        svg.push(`<path d="M ${points.join(" ")} Z"/>`);
                        const text = tile.getText();
                        if (text !== "") {
                            const textCenter = UltimateSlide.Vector.add(center, tile.textOffset);
                            svg.push(`\n<text x="${textCenter.x + SVGMargin}" y="${textCenter.y + SVGMargin}">${text}</text>`);
                        }
                        svg.push("</g>\n");
                    }
                    svg.push("</svg>");
                    const content = svg.join("");
                    const blob = new Blob([content], { type: "image/svg" });
                    const url = URL.createObjectURL(blob);
                    const a = UltimateSlide.Dom.elem("a", { href: url, download: this.elems.file_name.value !== "" ? this.elems.file_name.value : "untitled.svg" });
                    UltimateSlide.Dom.append(document.body, a);
                    a.click();
                    UltimateSlide.Dom.remove(a);
                }
                else {
                    this.showError("タイルがありません");
                }
            };
            this.cursorOn = (event) => {
                const className = this.getEditorClass(event.srcElement);
                if (className !== null) {
                    if (className === "editor_move" || className === "editor_rotate" || className === "editor_resize" || className === "editor_resize_x" || className === "editor_resize_y" || className === "editor_mirror") {
                        this.cursorMode = className;
                    }
                    else if (className === "editor_tile") {
                        this.cursorMode = "editor_move";
                    }
                    else {
                        this.cursorMode = null;
                    }
                    this.applyCursorMode();
                }
            };
            this.deleteTileTexts = () => {
                if (window.confirm("全てのタイルのテキストを消します。よろしいですか?")) {
                    for (const tile of this.tiles) {
                        tile.setText("");
                    }
                }
            };
            this.cursorOut = () => {
                this.cursorMode = null;
                this.applyCursorMode();
            };
            this.cursorMove = (event) => {
                const rect = this.svg.getBoundingClientRect();
                const pos = UltimateSlide.Vector.construct(event.pageX - rect.left, event.pageY - rect.top);
                UltimateSlide.SVG.setAttribute(this.moveCursor, "transform", `translate(${pos.x} ${pos.y})`);
            };
            this.removeSelected = () => {
                const tilesAlive = [];
                this.sepalateMergedLines();
                for (const tile of this.tiles) {
                    if (tile.selected) {
                        UltimateSlide.Dom.remove(tile.polygon);
                        UltimateSlide.Dom.remove(tile.textElem);
                        UltimateSlide.Dom.remove(tile.border);
                        tile.free();
                    }
                    else {
                        tilesAlive.push(tile);
                    }
                }
                this.tiles.length = 0;
                this.tiles.push(...tilesAlive);
                this.setSelectedFrame(null);
                this.cursorOut();
            };
            this.cloneSelected = () => {
                if (this.mode === null) {
                    const m = UltimateSlide.Matrix.translate(UltimateSlide.Vector.construct(20, 20));
                    for (const tile of this.cloneSelectedTiles()) {
                        tile.transform = UltimateSlide.Matrix.mul(m, tile.transform);
                        tile.updatePos();
                    }
                    this.updateSelectedRect();
                    //				this.setSelectedFrame(null);
                    //				this.cursorOut();
                }
            };
            this.singleSelectedTile = null;
            this.mouseMove = (event) => {
                for (const tile of this.tiles) {
                    this.setPointed(tile, false);
                }
                // マウスカーソルがウィンドウ外に行って戻ってきたときにクリックされ続けていなかった場合
                if (this.mode !== null && event.pointerType === "mouse" && (event.buttons & 1) === 0) {
                    this.mouseUp(event, false);
                    return;
                }
                event.preventDefault();
                event.stopPropagation();
                const rect = this.svg.getBoundingClientRect();
                const pos = UltimateSlide.Vector.construct(event.pageX - rect.left, event.pageY - rect.top);
                const onSVG = pos.x >= 0 && pos.x <= rect.width && pos.y >= 0 && pos.y <= rect.height;
                if (this.mode instanceof ModeAdding) {
                    if (onSVG) {
                        UltimateSlide.Dom.remove(this.mode.div);
                        this.mode.svg.removeChild(this.mode.path);
                        const tile = Tile.fromShape(this.mode.shape, this.mode.path, UltimateSlide.Vector.add(UltimateSlide.Vector.sub(pos, this.mode.offset), UltimateSlide.Vector.add(this.mode.shape.size, UltimateSlide.Vector.sub(UltimateSlide.Vector.construct(TileMargin * 2, TileMargin * 2), UltimateSlide.Vector.div(this.mode.shape.size, 2)))));
                        this.addTile(tile);
                        this.resetSelected();
                        this.setSelected(tile, true);
                        this.updateSelectedRect();
                        // always true
                        if (this.selectedFrame !== null) {
                            const newMode = new ModeMoving("editor_move", this.selectedFrame, pos);
                            newMode.addTarget(tile);
                            this.mode = newMode;
                        }
                    }
                    else {
                        this.mode.div.style.left = `${event.pageX - this.mode.offset.x}px`;
                        this.mode.div.style.top = `${event.pageY - this.mode.offset.y}px`;
                    }
                }
                else if (onSVG) {
                    if (this.mode instanceof ModeHolding) {
                        if (UltimateSlide.Vector.squaredDistance(pos, this.mode.startPos) >= MoveMargin * MoveMargin) {
                            if (this.mode.target !== null && !this.mode.target.selected) {
                                this.resetSelected();
                                this.setSelected(this.mode.target, true);
                                this.updateSelectedRect();
                            }
                            // always true
                            if (this.selectedFrame !== null) {
                                const newMode = new ModeMoving(this.mode.mode, this.selectedFrame, pos);
                                if (this.isCtrlDown(event)) {
                                    for (const newTile of this.cloneSelectedTiles()) {
                                        newMode.addTarget(newTile);
                                    }
                                }
                                else {
                                    for (const tile of this.tiles) {
                                        if (tile.selected) {
                                            newMode.addTarget(tile);
                                        }
                                    }
                                }
                                this.mode = newMode;
                            }
                        }
                    }
                    else if (this.mode instanceof ModeMoving) {
                        UltimateSlide.SVG.setAttribute(this.moveCursor, "transform", `translate(${pos.x} ${pos.y})`);
                        const half = UltimateSlide.Vector.div(this.mode.frame.size, 2);
                        const scale = UltimateSlide.Vector.construct(1.0, 1.0);
                        if (this.mode.mode === "editor_move") {
                            this.mode.frame.center = UltimateSlide.Vector.sub(pos, UltimateSlide.Vector.rotate(this.mode.offset, this.mode.frame.angle));
                        }
                        else if (this.mode.mode === "editor_rotate") {
                            const t1 = UltimateSlide.Vector.atan(this.mode.offset);
                            const t2 = UltimateSlide.Vector.atan(UltimateSlide.Vector.sub(pos, this.mode.frame.center));
                            this.mode.frame.angle = t2 - t1;
                            UltimateSlide.SVG.setAttribute(this.moveCursorLayer2, "transform", `rotate(${180 * this.mode.frame.angle / Math.PI})`);
                        }
                        else {
                            const grabPointCands = [
                                UltimateSlide.Vector.construct(Math.max(-half.x, Math.min(half.x, this.mode.offset.x)), -half.y),
                                UltimateSlide.Vector.construct(Math.max(-half.x, Math.min(half.x, this.mode.offset.x)), half.y),
                                UltimateSlide.Vector.construct(-half.x, Math.max(-half.y, Math.min(half.y, this.mode.offset.y))),
                                UltimateSlide.Vector.construct(half.x, Math.max(-half.y, Math.min(half.y, this.mode.offset.y))),
                                UltimateSlide.Vector.construct(half.x, -half.y),
                                UltimateSlide.Vector.construct(half.x, half.y),
                                UltimateSlide.Vector.construct(-half.x, -half.y),
                                UltimateSlide.Vector.construct(-half.x, half.y),
                            ];
                            let grabPoint = grabPointCands[0];
                            {
                                let m = null;
                                for (const g of grabPointCands) {
                                    const d = UltimateSlide.Vector.squaredDistance(this.mode.offset, g);
                                    if (m == null || d < m) {
                                        grabPoint = g;
                                        m = d;
                                    }
                                }
                            }
                            const mousePos = UltimateSlide.Vector.rotate(UltimateSlide.Vector.sub(pos, this.mode.frame.center), -this.mode.frame.angle);
                            const targetOffset = UltimateSlide.Vector.sub(mousePos, UltimateSlide.Vector.sub(this.mode.offset, grabPoint));
                            let sx = targetOffset.x / half.x;
                            let sy = targetOffset.y / half.y;
                            if (sx * this.mode.frame.size.x < ResizeMinSize) {
                                sx = ResizeMinSize / this.mode.frame.size.x;
                            }
                            if (sy * this.mode.frame.size.y < ResizeMinSize) {
                                sy = ResizeMinSize / this.mode.frame.size.y;
                            }
                            if (this.mode.mode === "editor_resize") {
                                if (Math.abs(sx) > Math.abs(sy)) {
                                    scale.x = scale.y = sx;
                                }
                                else {
                                    scale.x = scale.y = sy;
                                }
                            }
                            else if (this.mode.mode === "editor_resize_x") {
                                scale.x = sx;
                            }
                            else {
                                scale.y = sy;
                            }
                            const size = UltimateSlide.Vector.hadamard(this.mode.frame.size, scale);
                            this.setSelectedFrameGeometry(size);
                            this.mode.frame.size = size;
                            this.mode.offset = UltimateSlide.Vector.rotate(UltimateSlide.Vector.sub(pos, this.mode.frame.center), -this.mode.frame.angle);
                            this.mode.scale = UltimateSlide.Vector.hadamard(this.mode.scale, scale);
                        }
                        this.mode.updateMatrix();
                        this.mode.updateTargets();
                        // くっつける
                        this.sepalateMergedLines();
                        const merge = this.findLinesToMerge();
                        if (merge !== null) {
                            const [s0, e0, s1, e1] = merge;
                            const v0 = UltimateSlide.Vector.sub(e0, s0);
                            const v1 = UltimateSlide.Vector.sub(e1, s1);
                            const r = UltimateSlide.Vector.length(v1) / UltimateSlide.Vector.length(v0);
                            const a = UltimateSlide.Vector.atan(v1) - UltimateSlide.Vector.atan(v0);
                            const m = UltimateSlide.Matrix.mulAll(UltimateSlide.Matrix.translate(s1), UltimateSlide.Matrix.rotate(a), UltimateSlide.Matrix.scale(UltimateSlide.Vector.construct(r, r)), UltimateSlide.Matrix.translate(UltimateSlide.Vector.neg(s0)));
                            const center = UltimateSlide.Matrix.transform(m, this.mode.frame.center);
                            const angle = this.mode.frame.angle + a;
                            UltimateSlide.SVG.setAttribute(this.selectedRect, "transform", `translate(${center.x} ${center.y}) rotate(${180 * angle / Math.PI})`);
                            const scale = UltimateSlide.Vector.mul(this.mode.scale, r);
                            const size = UltimateSlide.Vector.mul(this.mode.frame.size, r);
                            this.setSelectedFrameGeometry(size);
                            this.mode.updateMatrix([center, angle, scale]);
                            this.mode.updateTargets();
                            this.mode.tmpTransform = { center, angle, size };
                        }
                        else {
                            UltimateSlide.SVG.setAttribute(this.selectedRect, "transform", `translate(${this.mode.frame.center.x} ${this.mode.frame.center.y}) rotate(${180 * this.mode.frame.angle / Math.PI})`);
                            this.mode.tmpTransform = null;
                        }
                        this.updateLinesToMerge();
                    }
                    else if (this.mode instanceof ModeSelecting) {
                        const [min, max] = UltimateSlide.getBoundingRect([pos, this.mode.startPos]);
                        const size = UltimateSlide.Vector.sub(max, min);
                        this.updateSelectingRect(min, size);
                        for (const tile of this.tiles) {
                            this.setPointed(tile, UltimateSlide.isInRect(tile.curPolygon, min, max));
                        }
                    }
                    else {
                        for (let i = this.tiles.length - 1; i >= 0; i--) {
                            const tile = this.tiles[i];
                            if (UltimateSlide.isIn(tile.curPolygon, pos)) {
                                this.setPointed(tile, true);
                                break;
                            }
                        }
                    }
                }
            };
            this.mouseDown = (event) => {
                event.preventDefault();
                event.stopPropagation();
                const { pos, onSVG } = this.calcMousePos(event);
                if (!onSVG && this.mode === null && this.pointedNewShape !== null) {
                    const { shape, pointsString } = this.pointedNewShape;
                    // touch-action: none;の代わりにしたいけど、効かなかった…
                    //				this.elems.editor.setPointerCapture(event.pointerId);
                    const pos = UltimateSlide.Vector.construct(event.offsetX, event.offsetY);
                    const path = UltimateSlide.SVG.polygon(pointsString, "", "");
                    UltimateSlide.SVG.setAttribute(path, "transform", `translate(${shape.center.x + TileMargin} ${shape.center.y + TileMargin})`);
                    const curPolygon = [];
                    for (const p of shape.polygon) {
                        curPolygon.push(UltimateSlide.Vector.copy(p));
                    }
                    const div = UltimateSlide.Dom.elem("div", { id: "editor_adding", style: {
                            position: "absolute",
                            zIndex: "3",
                            padding: "0",
                            border: "0 solid transparent",
                            margin: "0",
                            width: shape.size.x.toString() + "px",
                            height: shape.size.y.toString() + "px",
                        } });
                    const svg = UltimateSlide.SVG.elem("svg", { width: TileSize.x.toString(), height: TileSize.y.toString() });
                    UltimateSlide.Dom.append(svg, path);
                    UltimateSlide.Dom.append(div, svg);
                    UltimateSlide.Dom.append(this.elems.editor, div);
                    this.mode = new ModeAdding(shape, svg, path, div, pos);
                    this.mouseMove(event);
                }
                else if (onSVG && this.mode === null && (event.pointerType !== "mouse" || event.buttons === 1)) {
                    if (event.pointerType !== "mouse") {
                        this.mouseMove(event);
                    }
                    let mode = null;
                    const clicked = this.getEditorClass(event.srcElement);
                    let pointed = null;
                    if (clicked === "editor_mirror") {
                        return;
                    }
                    else if (clicked === "editor_move") {
                        mode = "editor_move";
                    }
                    else if (clicked === "editor_rotate") {
                        mode = "editor_rotate";
                    }
                    else if (clicked === "editor_resize") {
                        mode = "editor_resize";
                    }
                    else if (clicked === "editor_resize_x") {
                        mode = "editor_resize_x";
                    }
                    else if (clicked === "editor_resize_y") {
                        mode = "editor_resize_y";
                    }
                    else {
                        for (const tile of this.tiles) {
                            if (tile.pointed) {
                                pointed = tile;
                                mode = "editor_move";
                                break;
                            }
                        }
                    }
                    if (mode !== null) {
                        this.mode = new ModeHolding(mode, pointed, pos);
                    }
                    else {
                        this.mode = new ModeSelecting(pos);
                        UltimateSlide.SVG.setAttribute(this.selectingRect, "visibility", "visible");
                        this.updateSelectingRect(pos, UltimateSlide.Vector.construct(0, 0));
                    }
                }
            };
            this.mouseUp = (event, up) => {
                event.preventDefault();
                event.stopPropagation();
                if (this.mode instanceof ModeAdding) {
                    UltimateSlide.Dom.remove(this.mode.div);
                    this.mode = null;
                }
                else if (this.mode instanceof ModeMoving) {
                    if (this.mode.tmpTransform !== null) {
                        this.setSelectedFrameGeometry(this.mode.tmpTransform.size);
                        this.mode.frame.center = this.mode.tmpTransform.center;
                        this.mode.frame.angle = this.mode.tmpTransform.angle;
                    }
                    this.mode = null;
                }
                else if (this.mode instanceof ModeHolding) {
                    if (this.isCtrlDown(event) || this.isShiftDown(event)) {
                        if (this.mode.target !== null) {
                            this.setSelected(this.mode.target, !this.mode.target.selected);
                        }
                    }
                    else {
                        for (const tile of this.tiles) {
                            if (tile.selected) {
                                this.setSelected(tile, false);
                            }
                        }
                        if (this.mode.target !== null) {
                            this.setSelected(this.mode.target, true);
                        }
                    }
                    this.updateSelectedRect();
                    this.mode = null;
                }
                else if (this.mode instanceof ModeSelecting) {
                    if (up) {
                        if (this.isCtrlDown(event) || this.isShiftDown(event)) {
                            for (const tile of this.tiles) {
                                if (tile.pointed) {
                                    this.setSelected(tile, !tile.selected);
                                    this.setPointed(tile, false);
                                }
                            }
                        }
                        else {
                            for (const tile of this.tiles) {
                                this.setSelected(tile, tile.pointed);
                                this.setPointed(tile, false);
                            }
                        }
                        this.updateSelectedRect();
                    }
                    UltimateSlide.SVG.setAttribute(this.selectingRect, "visibility", "hidden");
                    this.mode = null;
                }
                this.applyCursorMode();
            };
            this.shapes = [];
            this.tiles = [];
            this.loading = false;
            this.pointedNewShape = null;
            UltimateSlide.Dom.addEventListener(this.elems.use_mirroring, "change", this.changeUsingFunctionsHandler);
            UltimateSlide.Dom.addEventListener(this.elems.use_scalling_off, "change", this.changeUsingFunctionsHandler);
            UltimateSlide.Dom.addEventListener(this.elems.use_scalling, "change", this.changeUsingFunctionsHandler);
            UltimateSlide.Dom.addEventListener(this.elems.use_scalling_xy, "change", this.changeUsingFunctionsHandler);
            this.changeUsingFunctions();
            this.elems.button_delete.disabled = true;
            UltimateSlide.Dom.addEventListener(this.elems.button_delete, "click", this.removeSelected);
            UltimateSlide.Dom.addEventListener(this.elems.editor, "keydown", (event) => {
                if ((!(event.target instanceof HTMLInputElement) || (event.target.type !== "text" && event.target.type !== "number")) && !(event.target instanceof HTMLTextAreaElement)) {
                    if (event.key === "Delete" || event.key === "Backspace") {
                        event.preventDefault();
                        event.stopPropagation();
                        this.removeSelected();
                    }
                    else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
                        event.preventDefault();
                        event.stopPropagation();
                        for (const tile of this.tiles) {
                            this.setSelected(tile, true);
                        }
                        this.updateSelectedRect();
                    }
                }
            });
            this.elems.button_clone.disabled = true;
            UltimateSlide.Dom.addEventListener(this.elems.button_clone, "click", this.cloneSelected);
            UltimateSlide.Dom.addEventListener(this.elems.save, "click", this.save);
            UltimateSlide.Dom.addEventListener(this.elems.load_button, "click", this.loadSVG);
            UltimateSlide.Dom.addEventListener(this.elems.tile_text, "input", this.setTileText);
            UltimateSlide.Dom.addEventListener(this.elems.tile_text_x, "input", this.setTileTextX);
            UltimateSlide.Dom.addEventListener(this.elems.tile_text_y, "input", this.setTileTextY);
            UltimateSlide.Dom.addEventListener(this.elems.set_tile_numbers, "click", this.setTileNumbers);
            UltimateSlide.Dom.append(this.svg, this.tilePane1);
            UltimateSlide.Dom.append(this.svg, this.tilePane2);
            UltimateSlide.Dom.append(this.svg, this.movingPane1);
            UltimateSlide.Dom.append(this.svg, this.movingPane2);
            UltimateSlide.Dom.append(this.svg, this.infoPane);
            UltimateSlide.Dom.append(this.infoPane, this.selectingRect);
            UltimateSlide.Dom.append(this.infoPane, this.selectedRect);
            UltimateSlide.Dom.append(this.infoPane, this.moveCursor);
            UltimateSlide.Dom.append(this.elems.editor_editor, this.svg);
            UltimateSlide.Dom.addEventListener(window, "resize", this.setSVGSize);
            this.setSVGSize();
            UltimateSlide.Dom.addEventListener(this.elems.editor, "dragover", (event) => {
                event.preventDefault();
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor, "drop", (event) => {
                event.preventDefault();
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_parts, "dragover", (event) => {
                event.preventDefault();
                if (this.loading) {
                    return;
                }
                UltimateSlide.Dom.appendClass(this.elems.editor_parts, "dragged");
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_parts, "dragleave", (event) => {
                event.preventDefault();
                UltimateSlide.Dom.removeClass(this.elems.editor_parts, "dragged");
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_parts, "drop", (event) => {
                UltimateSlide.Dom.removeClass(this.elems.editor_parts, "dragged");
                if (this.loading) {
                    return;
                }
                event.preventDefault();
                if (event.dataTransfer !== null) {
                    if (event.dataTransfer.items !== null && event.dataTransfer.items !== undefined) {
                        for (let i = 0; i < event.dataTransfer.items.length; i++) {
                            const item = event.dataTransfer.items[i].getAsFile();
                            if (item !== null) {
                                this.loadFile(item);
                                return;
                            }
                        }
                    }
                    if (event.dataTransfer.files !== null && event.dataTransfer.files !== undefined) {
                        for (let i = 0; i < event.dataTransfer.files.length; i++) {
                            const item = event.dataTransfer.files[i];
                            if (item !== null) {
                                this.loadFile(item);
                                return;
                            }
                        }
                    }
                }
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_arrow_up, "click", () => {
                this.elems.editor_parts_holder.scrollBy({ top: -100, behavior: 'smooth' });
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_arrow_down, "click", () => {
                this.elems.editor_parts_holder.scrollBy({ top: 100, behavior: 'smooth' });
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor, "pointermove", this.mouseMove);
            UltimateSlide.Dom.addEventListener(this.elems.editor, "pointerdown", this.mouseDown);
            UltimateSlide.Dom.addEventListener(this.elems.editor, "pointercancel", (event) => { Lib.debugOutput("キャンセル", event.target); });
            UltimateSlide.Dom.addEventListener(this.elems.editor, "pointerup", (event) => {
                event.preventDefault();
                event.stopPropagation();
                this.mouseUp(event, true);
            });
            UltimateSlide.Dom.addEventListener(this.elems.open_new_tile, "click", () => {
                if (this.mode === null) {
                    this.elems.editor_new_tile.style.display = "block";
                    this.mode = "newtile";
                }
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_new_tile_make, "click", () => {
                if (this.mode === "newtile") {
                    this.elems.editor_new_tile.style.display = "none";
                    this.importParts([this.elems.editor_new_tile_textarea.value]);
                    this.mode = null;
                }
            });
            UltimateSlide.Dom.addEventListener(this.elems.editor_new_tile_close, "click", () => {
                if (this.mode === "newtile") {
                    this.elems.editor_new_tile.style.display = "none";
                    this.mode = null;
                }
            });
            UltimateSlide.Dom.addEventListener(this.elems.delete_tile_texts, "click", this.deleteTileTexts);
            UltimateSlide.Dom.addEventListener(this.selectedIconMirror, "click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                if (this.selectedFrame !== null) {
                    const m = UltimateSlide.Matrix.mulAll(UltimateSlide.Matrix.translate(this.selectedFrame.center), UltimateSlide.Matrix.rotate(this.selectedFrame.angle), UltimateSlide.Matrix.scale(UltimateSlide.Vector.construct(-1, 1)), UltimateSlide.Matrix.rotate(-this.selectedFrame.angle), UltimateSlide.Matrix.translate(UltimateSlide.Vector.neg(this.selectedFrame.center)));
                    for (const tile of this.tiles) {
                        if (tile.selected) {
                            tile.transform = UltimateSlide.Matrix.mul(m, tile.transform);
                            tile.flipped = !tile.flipped;
                            tile.updatePos();
                        }
                    }
                    this.sepalateMergedLines();
                    this.updateLinesToMerge();
                }
            });
            for (const icon of this.selectedIcons) {
                this.addCursorEventListeners(icon);
            }
            this.asyncInitialize();
        }
        asyncInitialize() {
            return __awaiter(this, void 0, void 0, function* () {
                yield this.loadParts();
                this.mode = null;
            });
        }
        getEditorClass(elem) {
            if (elem instanceof SVGElement) {
                const classNames = UltimateSlide.SVG.getAttribute(elem, "class");
                let className = null;
                if (classNames !== null) {
                    for (const c of classNames.split(" ")) {
                        if (c.startsWith("editor_")) {
                            return c;
                        }
                    }
                }
            }
            return null;
        }
        *enumerateTilesInOrder() {
            const summarizer = new Summarizer([Math.min, Math.min, Math.max, Math.max]);
            for (const tile of this.tiles) {
                const center = tile.center();
                summarizer.add(center.x, center.y, center.x, center.y);
            }
            const [xMin, yMin, xMax, yMax] = summarizer.get();
            if (xMin !== undefined && yMin !== undefined && xMax !== undefined && yMax !== undefined) {
                const count = Math.sqrt(this.tiles.length);
                const xD = (xMax - xMin) / count;
                const yD = (yMax - yMin) / count;
                const table = new UltimateSlide.DoubleMap();
                const xSet = new Set();
                const ySet = new Set();
                for (const tile of this.tiles) {
                    const center = UltimateSlide.Matrix.transform(tile.transform, UltimateSlide.Vector.construct(0, 0));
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
                for (const y of yList) {
                    for (const x of xList) {
                        const l = table.get(x, y);
                        l.sort((t1, t2) => t1[0] - t2[0]);
                        for (const [x, tile] of l) {
                            yield tile;
                        }
                    }
                }
            }
        }
        applyCursorMode() {
            if (this.mode instanceof ModeMoving) {
                return;
            }
            if (this.cursorMode !== null) {
                if (this.cursorMode === "editor_move") {
                    this.moveCursorText1.nodeValue = "↔";
                    this.moveCursorText2.nodeValue = "↕";
                }
                else {
                    this.moveCursorText2.nodeValue = "";
                    if (this.cursorMode === "editor_rotate") {
                        this.moveCursorText1.nodeValue = "↻";
                    }
                    else if (this.cursorMode === "editor_resize" || this.cursorMode === "editor_resize_x" || this.cursorMode === "editor_resize_y") {
                        this.moveCursorText1.nodeValue = "↔";
                    }
                    else {
                        this.moveCursorText1.nodeValue = "⇄";
                    }
                }
                if (this.cursorMode === "editor_resize") {
                    UltimateSlide.SVG.setAttribute(this.moveCursorLayer1, "transform", "rotate(45)");
                }
                else if (this.cursorMode === "editor_resize_y") {
                    UltimateSlide.SVG.setAttribute(this.moveCursorLayer1, "transform", "rotate(90)");
                }
                else {
                    UltimateSlide.SVG.setAttribute(this.moveCursorLayer1, "transform", "");
                }
                UltimateSlide.SVG.appendClass(this.svg, "no_cursor");
            }
            else {
                UltimateSlide.SVG.removeClass(this.svg, "no_cursor");
            }
        }
        addCursorEventListeners(elem) {
            UltimateSlide.SVG.appendClass(elem, "editor_tile");
            UltimateSlide.Dom.addEventListener(elem, "pointerover", this.cursorOn);
            UltimateSlide.Dom.addEventListener(elem, "pointermove", this.cursorMove);
            UltimateSlide.Dom.addEventListener(elem, "pointerout", this.cursorOut);
        }
        importParts(parts) {
            const polygons = [];
            for (const item of parts) {
                const edges = item.trim().split("\n");
                let p = UltimateSlide.Vector.construct(0, 0);
                const polygon = [p];
                let v = UltimateSlide.Vector.construct(1, 0);
                for (const edge of edges) {
                    try {
                        const vs = edge.trim().split(" ");
                        if (vs.length === 2) {
                            const a = parseFloat(vs[0]);
                            const l = parseFloat(vs[1]);
                            if (isNaN(a) || isNaN(l)) {
                                this.showError(`スペースで区切られた2つの数値になっていない行があります: ${edge}`);
                                return;
                            }
                            const r = Math.PI * a / 180;
                            v = UltimateSlide.Vector.rotate(v, r);
                            p = UltimateSlide.Vector.add(p, UltimateSlide.Vector.mul(v, l));
                            polygon.push(p);
                        }
                        else {
                            this.showError(`スペースで区切られた2つの数値になっていない行があります: ${edge}`);
                            return;
                        }
                    }
                    catch (e) {
                        this.showError(`解析中にエラーが生じました: ${e.toString()}`);
                        return;
                    }
                }
                if (UltimateSlide.Vector.length(p) < 1.0) {
                    polygon.pop();
                }
                polygons.push({ center: UltimateSlide.Vector.construct(0, 0), polygon, text: null });
            }
            const count = this.shapes.length;
            this.addPolygons(polygons);
            if (count === this.shapes.length) {
                this.showError("すでに同じ形のパーツがあるので追加しませんでした");
            }
        }
        setSelected(tile, flag) {
            if (tile.selected !== flag) {
                tile.selected = flag;
                UltimateSlide.Dom.remove(tile.polygon);
                UltimateSlide.Dom.remove(tile.border);
                UltimateSlide.Dom.remove(tile.textElem);
                if (flag) {
                    UltimateSlide.Dom.append(this.movingPane1, tile.polygon);
                    UltimateSlide.Dom.append(this.movingPane1, tile.textElem);
                    UltimateSlide.Dom.append(this.movingPane2, tile.border);
                }
                else {
                    UltimateSlide.Dom.append(this.tilePane1, tile.polygon);
                    UltimateSlide.Dom.append(this.tilePane1, tile.textElem);
                    UltimateSlide.Dom.append(this.tilePane2, tile.border);
                }
            }
        }
        setSelectedFrame(frame) {
            if (frame === null) {
                this.selectedRect.setAttribute("visibility", "hidden");
                this.elems.button_delete.disabled = true;
                this.elems.button_clone.disabled = true;
            }
            else {
                this.selectedRect.setAttribute("visibility", "visible");
                this.elems.button_delete.disabled = false;
                this.elems.button_clone.disabled = false;
            }
            this.selectedFrame = frame;
        }
        setPointed(tile, flag) {
            if (tile.pointed !== flag) {
                tile.pointed = flag;
                if (flag) {
                    UltimateSlide.SVG.appendClass(tile.polygon, "pointed");
                }
                else {
                    UltimateSlide.SVG.removeClass(tile.polygon, "pointed");
                }
            }
        }
        resetSelected() {
            for (const tile of this.tiles) {
                this.setSelected(tile, false);
            }
            this.updateSelectedRect();
        }
        isCtrlDown(event) {
            return event.getModifierState("Control");
        }
        isShiftDown(event) {
            return event.getModifierState("Shift");
        }
        setLineGeometry(line, x1, y1, x2, y2) {
            UltimateSlide.SVG.setAttribute(line, "x1", x1.toString());
            UltimateSlide.SVG.setAttribute(line, "y1", y1.toString());
            UltimateSlide.SVG.setAttribute(line, "x2", x2.toString());
            UltimateSlide.SVG.setAttribute(line, "y2", y2.toString());
        }
        updateSelectedRect() {
            let min = null;
            let max = null;
            let count = 0;
            this.singleSelectedTile = null;
            for (const tile of this.tiles) {
                if (tile.selected) {
                    const [tileMin, tileMax] = UltimateSlide.getBoundingRect(tile.curPolygon);
                    if (min === null) {
                        min = tileMin;
                    }
                    else {
                        min.x = Math.min(min.x, tileMin.x);
                        min.y = Math.min(min.y, tileMin.y);
                    }
                    if (max === null) {
                        max = tileMax;
                    }
                    else {
                        max.x = Math.max(max.x, tileMax.x);
                        max.y = Math.max(max.y, tileMax.y);
                    }
                    if (count === 0) {
                        this.singleSelectedTile = tile;
                    }
                    else {
                        this.singleSelectedTile = null;
                    }
                    count++;
                }
            }
            if (min !== null && max !== null) {
                const size = UltimateSlide.Vector.sub(max, min);
                const half = UltimateSlide.Vector.div(size, 2);
                const center = UltimateSlide.Vector.add(min, half);
                this.setSelectedFrameGeometry(size);
                UltimateSlide.SVG.setAttribute(this.selectedRect, "transform", `translate(${center.x} ${center.y})`);
                UltimateSlide.SVG.setAttribute(this.moveCursorLayer2, "transform", "");
                this.setSelectedFrame(new SelectedFrame(center, size));
            }
            else {
                this.setSelectedFrame(null);
            }
            if (this.singleSelectedTile !== null) {
                this.elems.tile_text.value = this.singleSelectedTile.getText();
                this.elems.tile_text_x.value = this.singleSelectedTile.textOffset.x.toFixed(2);
                this.elems.tile_text_y.value = this.singleSelectedTile.textOffset.y.toFixed(2);
                this.elems.tile_text.disabled = false;
                this.elems.tile_text_x.disabled = false;
                this.elems.tile_text_y.disabled = false;
            }
            else {
                this.elems.tile_text.value = "";
                this.elems.tile_text_x.value = "";
                this.elems.tile_text_y.value = "";
                this.elems.tile_text.disabled = true;
                this.elems.tile_text_x.disabled = true;
                this.elems.tile_text_y.disabled = true;
            }
        }
        setSelectedFrameGeometry(size) {
            const half = UltimateSlide.Vector.div(size, 2);
            const border = UltimateSlide.Vector.construct(SelectedRectMargin, SelectedRectMargin);
            const borderInMin = UltimateSlide.Vector.sub(UltimateSlide.Vector.neg(half), border);
            const borderOutMin = UltimateSlide.Vector.sub(borderInMin, border);
            const borderInMax = UltimateSlide.Vector.add(half, border);
            const borderOutMax = UltimateSlide.Vector.add(borderInMax, border);
            {
                const sh = UltimateSlide.Vector.construct(size.x + SelectedRectMargin * 4, SelectedRectMargin * 2);
                const sv = UltimateSlide.Vector.construct(SelectedRectMargin * 2, size.y + SelectedRectMargin * 4);
                this.setRectGeometry(this.selectedRects[0], borderOutMin, sh);
                this.setRectGeometry(this.selectedRects[1], borderOutMin, sv);
                this.setRectGeometry(this.selectedRects[2], UltimateSlide.Vector.construct(borderOutMin.x, half.y), sh);
                this.setRectGeometry(this.selectedRects[3], UltimateSlide.Vector.construct(half.x, borderOutMin.y), sv);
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
            UltimateSlide.SVG.setAttribute(this.selectedIconResize, "transform", `translate(${borderInMax.x} ${borderInMax.y}) rotate(45)`);
            UltimateSlide.SVG.setAttribute(this.selectedIconResizeX, "transform", `translate(${borderInMax.x} ${0})`);
            UltimateSlide.SVG.setAttribute(this.selectedIconResizeY, "transform", `translate(${0} ${borderInMax.y}) rotate(90)`);
            UltimateSlide.SVG.setAttribute(this.selectedIconRotate, "transform", `translate(${borderInMin.x} ${borderInMin.y})`);
        }
        addTile(tile) {
            this.tiles.push(tile);
            this.addCursorEventListeners(tile.polygon);
            UltimateSlide.Dom.append(this.movingPane1, tile.polygon);
            UltimateSlide.Dom.append(this.movingPane2, tile.border);
        }
        checkLinesToMerge(margin, func, withinSelected = false) {
            const table = new UltimateSlide.DoubleMap();
            for (const tile of this.tiles) {
                if (tile.selected !== withinSelected) {
                    continue;
                }
                for (let i = 0; i < tile.curPolygon.length; i++) {
                    const p = tile.curPolygon[i];
                    const x = Math.floor(p.x / margin);
                    const y = Math.floor(p.y / margin);
                    table.add(x, y, [tile, i]);
                }
            }
            for (const tile1 of this.tiles) {
                if (tile1.selected === false) {
                    continue;
                }
                for (let i1 = 0; i1 < tile1.curPolygon.length; i1++) {
                    if (tile1.edges[i1].mergedTile !== null) {
                        continue;
                    }
                    const p11 = tile1.curPolygon[i1];
                    const p12 = tile1.curPolygon[(i1 + 1) % tile1.curPolygon.length];
                    const x = Math.floor(p12.x / margin);
                    const y = Math.floor(p12.y / margin);
                    for (let ty = y - 1; ty <= y + 1; ty++) {
                        for (let tx = x - 1; tx <= x + 1; tx++) {
                            for (const [tile2, i21] of table.get(tx, ty)) {
                                const i22 = (i21 + tile2.curPolygon.length + (tile1.flipped === tile2.flipped ? 1 : -1)) % tile2.curPolygon.length;
                                const i20 = tile1.flipped === tile2.flipped ? i21 : i22;
                                if (tile2.edges[i20].mergedTile !== null) {
                                    continue;
                                }
                                const p21 = tile2.curPolygon[i21];
                                const d1 = UltimateSlide.Vector.distance(p12, p21);
                                if (d1 > margin) {
                                    continue;
                                }
                                const p22 = tile2.curPolygon[i22];
                                const d2 = UltimateSlide.Vector.distance(p11, p22);
                                if (d2 > margin) {
                                    continue;
                                }
                                const l1 = UltimateSlide.Vector.distance(p11, p12);
                                const l2 = UltimateSlide.Vector.distance(p21, p22);
                                if (this.elems.use_scalling_off.checked && Math.abs((l1 - l2) / (l1 + l2)) > 0.001) {
                                    continue;
                                }
                                func((d1 + d2) / Math.max(0.01, l1 + l2), tile1, i1, p11, p12, tile2, i20, p22, p21);
                            }
                        }
                    }
                }
            }
        }
        sepalateMergedLines() {
            for (const tile of this.tiles) {
                for (const edge of tile.edges) {
                    if (edge.mergedTile !== null && edge.mergedTile.selected != tile.selected) {
                        UltimateSlide.SVG.removeClass(edge.line, "merged");
                        edge.mergedTile = null;
                    }
                }
            }
        }
        findLinesToMerge() {
            let min = null;
            this.checkLinesToMerge(MagnetMargin, (d, tile1, i1, p11, p12, tile2, i2, p21, p22) => {
                if (d < 1 && (min === null || min[0] > d)) {
                    min = [d, p11, p12, p21, p22];
                }
            });
            if (min === null) {
                return null;
            }
            else {
                return [min[1], min[2], min[3], min[4]];
            }
        }
        updateLinesToMerge(withinSelected = false) {
            const data = [];
            this.checkLinesToMerge(MergeMargin, (d, tile1, i1, p11, p12, tile2, i2, p21, p22) => {
                if (d < 0.01) {
                    data.push({ d, tile1, i1, tile2, i2 });
                }
            }, withinSelected);
            data.sort((a, b) => a.d - b.d);
            for (const entry of data) {
                const edge1 = entry.tile1.edges[entry.i1];
                const edge2 = entry.tile2.edges[entry.i2];
                if (edge1.mergedTile === null && edge2.mergedTile === null) {
                    UltimateSlide.SVG.appendClass(edge1.line, "merged");
                    UltimateSlide.SVG.appendClass(edge2.line, "merged");
                    edge1.mergedTile = entry.tile2;
                    edge2.mergedTile = entry.tile1;
                    edge1.mergedIndex = entry.i2;
                    edge2.mergedIndex = entry.i1;
                }
            }
        }
        cloneSelectedTiles() {
            const newTiles = [];
            const table = new Map();
            for (const tile of this.tiles) {
                if (!tile.selected) {
                    continue;
                }
                const newTile = Tile.fromTile(tile);
                table.set(tile.id, newTile);
                table.set(newTile.id, tile);
                newTiles.push(newTile);
                this.setSelected(tile, false);
            }
            for (const newTile of newTiles) {
                const tile = table.get(newTile.id);
                if (tile === undefined) {
                    continue;
                }
                for (let i = 0; i < newTile.edges.length; i++) {
                    const edge = tile.edges[i];
                    if (edge.mergedTile !== null) {
                        const newEdge = newTile.edges[i];
                        const mergedTile = table.get(edge.mergedTile.id);
                        if (mergedTile !== undefined) { // always true
                            newEdge.mergedTile = mergedTile;
                            newEdge.mergedIndex = edge.mergedIndex;
                            UltimateSlide.SVG.appendClass(newEdge.line, "merged");
                        }
                    }
                }
                this.addTile(newTile);
                this.setSelected(newTile, true);
            }
            return newTiles;
        }
        calcMousePos(event) {
            const rect = this.svg.getBoundingClientRect();
            const pos = UltimateSlide.Vector.construct(event.pageX - rect.left, event.pageY - rect.top);
            const onSVG = pos.x >= 0 && pos.x <= rect.width && pos.y >= 0 && pos.y <= rect.height;
            return { pos, onSVG };
        }
        setRectGeometry(rect, pos, size) {
            UltimateSlide.SVG.setAttribute(rect, "x", pos.x.toString());
            UltimateSlide.SVG.setAttribute(rect, "y", pos.y.toString());
            UltimateSlide.SVG.setAttribute(rect, "width", size.x.toString());
            UltimateSlide.SVG.setAttribute(rect, "height", size.y.toString());
        }
        updateSelectingRect(pos, size) {
            this.setRectGeometry(this.selectingRect, pos, size);
        }
        loadParts() {
            return __awaiter(this, void 0, void 0, function* () {
                const request = new Request("parts.json");
                const json = yield (yield fetch(request)).json();
                const parts = [];
                for (const name in json) {
                    console.log(name);
                    parts.push(json[name]);
                }
                this.importParts(parts);
            });
        }
        loadFile(file) {
            return __awaiter(this, void 0, void 0, function* () {
                this.loading = true;
                try {
                    const polygons = UltimateSlide.parseSVG(yield file.text());
                    if (typeof (polygons) !== "string") {
                        this.addPolygons(polygons);
                    }
                    else {
                        this.showError(polygons);
                    }
                }
                finally {
                    this.loading = false;
                }
            });
        }
        findMatchedShape(polygon) {
            for (const shape of this.shapes) {
                const fr = UltimateSlide.checkFlipRotation(shape.polygon, polygon);
                if (fr !== null) {
                    return { shape: shape, fr: fr };
                }
            }
            return null;
        }
        addPolygons(polygons) {
            const result = [];
            const max = UltimateSlide.Vector.construct(0, 0);
            const newShapes = [];
            for (const polygon of polygons) {
                const shape = UltimateSlide.convertPolygonToShape(polygon.polygon);
                UltimateSlide.Vector.applyTo(Math.max, max, shape.shape.size);
                newShapes.push({ shape: shape.shape, center: shape.center, text: polygon.text });
            }
            const r = Math.min((TileSize.x - TileMargin * 2) / max.x, (TileSize.y - TileMargin * 2) / max.y);
            for (const newShapeData of newShapes) {
                const newShape = newShapeData.shape;
                const match = this.findMatchedShape(newShape.polygon);
                if (match !== null) {
                    result.push({ shape: match.shape, center: newShapeData.center, text: newShapeData.text, scale: UltimateSlide.Vector.construct(1 / match.fr.scale.x, 1 / match.fr.scale.y), rotation: match.fr.rotation });
                }
                else {
                    const points = [];
                    UltimateSlide.Vector.mulTo(newShape.center, r);
                    UltimateSlide.Vector.mulTo(newShape.size, r);
                    newShape.radius *= r;
                    for (const p of newShape.polygon) {
                        UltimateSlide.Vector.mulTo(p, r);
                        points.push(`${p.x},${p.y}`);
                    }
                    const div = UltimateSlide.Dom.elem("div", { style: { width: (TileSize.x + TileMargin * 2).toString() + "px", height: (TileSize.y + TileMargin * 2).toString() + "px" } });
                    const path = UltimateSlide.SVG.polygon(points.join(" "), "", "");
                    const svg = UltimateSlide.SVG.elem("svg", { width: (newShape.size.x + TileMargin * 2).toString(), height: (newShape.size.y + TileMargin * 2).toString() });
                    const g = UltimateSlide.SVG.elem("g", { transform: `translate(${newShape.center.x + TileMargin} ${newShape.center.y + TileMargin})` });
                    UltimateSlide.Dom.append(g, path);
                    UltimateSlide.Dom.append(g, UltimateSlide.SVG.elem("line", { stroke: "white", x1: "-5", y1: "0", x2: "5", y2: "0" }));
                    UltimateSlide.Dom.append(g, UltimateSlide.SVG.elem("line", { stroke: "white", x1: "0", y1: "-5", x2: "0", y2: "5" }));
                    UltimateSlide.Dom.append(svg, g);
                    UltimateSlide.Dom.append(div, svg);
                    UltimateSlide.Dom.append(this.elems.editor_parts, div);
                    const pointsString = points.join(" ");
                    UltimateSlide.Dom.addEventListener(svg, "pointerover", (event) => {
                        UltimateSlide.SVG.setAttribute(svg, "class", "cursor");
                        //						event.preventDefault();
                        //						event.stopPropagation();
                        this.pointedNewShape = { shape: newShape, pointsString };
                    });
                    UltimateSlide.Dom.addEventListener(svg, "pointerout", (event) => {
                        UltimateSlide.SVG.setAttribute(svg, "class", "");
                        //						event.preventDefault();
                        //						event.stopPropagation();
                        this.pointedNewShape = null;
                    });
                    this.shapes.push(newShape);
                    result.push({ shape: newShape, center: newShapeData.center, text: newShapeData.text, scale: UltimateSlide.Vector.construct(1 / r, 1 / r), rotation: 0 });
                }
            }
            return result;
        }
        static initialize() {
            new Main();
        }
    }
    Lib.executeOnDomLoad(Main.initialize);
})(UltimateSlide || (UltimateSlide = {}));
