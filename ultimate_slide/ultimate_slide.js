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
/// <reference path="mylib.ts"/>
var Lib;
/// <reference path="mylib.ts"/>
(function (Lib) {
    let XMLHttpRequests = [];
    function download(url, param = {}) {
        if (param == undefined) {
            param = {};
        }
        let method = param.method || "GET";
        let onsuccess = param.onsuccess || Lib.doNothing;
        let onerror = param.onerror || Lib.doNothing;
        let onrequest = param.onrequest || Lib.doNothing;
        let onprogress = param.onprogress || Lib.doNothing;
        let asynchronous = param.synchronous === undefined ? false : !param.synchronous;
        let postdata;
        if (param.postdata !== undefined) {
            method = "POST";
            postdata = param.postdata;
        }
        else {
            postdata = "";
        }
        if (param.includeFilter === undefined) {
            return asynchronousGet(method, url, onsuccess, onerror, onrequest, onprogress, asynchronous, postdata);
        }
        else {
            asynchronousGetWithInclude(method, url, onsuccess, onerror, onrequest, onprogress, asynchronous, param.includeFilter);
            return null; //to be corrected
        }
    }
    Lib.download = download;
    function asynchronousGet(method, url, onsuccess, onerror, onrequest, onprogress, asynchronous, postdata) {
        let requestCheck = createHttpRequest();
        if (!requestCheck) {
            onerror("Ajax not available");
            return null;
        }
        try {
            const request = requestCheck;
            request.open(method.toString(), url, asynchronous);
            let result = null;
            request.onreadystatechange = () => {
                if (request.readyState != 4) {
                    onprogress(request);
                    return;
                }
                if (request.status == 200) {
                    result = request.responseText;
                    onsuccess(request.responseText);
                }
                else {
                    onerror("onerror(" + request.status + ") : " + request.statusText, request.status);
                }
                //				request.abort();
                XMLHttpRequests.push(request);
            };
            onrequest(request);
            request.send(postdata);
            if (asynchronous) {
                return null;
            }
            else {
                return result;
            }
        }
        catch (e) {
            onerror(e);
            return null;
        }
    }
    Lib.asynchronousGet = asynchronousGet;
    function joinIncludingFiles(includingData, filename) {
        let filedata = includingData.files[filename];
        let ret = "";
        for (const item of filedata) {
            ret += item.text + joinIncludingFiles(includingData, item.filename);
        }
        ret += filedata[filedata.length - 1].text;
        return ret;
    }
    function simpleIncludeFilter(text, regexp) {
        let match = regexp.exec(text);
        if (match) {
            return [
                text.substring(0, match.index > 0 ? match.index : 0),
                match[1],
                text.substring(regexp.lastIndex),
            ];
        }
        else {
            return null;
        }
    }
    function asynchronousGetWithIncludeRecursive(method, url, onsuccess, onerror, onrequest, onprogress, asynchronous, includeFilter, includingData, includedFrom) {
        includedFrom = Lib.cloneHash(includedFrom);
        includedFrom[url] = true;
        asynchronousGet(method, url, (text) => {
            includingData.waitingCount--;
            let fileData = [];
            includingData.files[url] = fileData;
            let match;
            while (match = includeFilter(text)) {
                let includingFile = match[1];
                if (includedFrom[includingFile]) {
                    alert("looped including");
                }
                fileData.push(new FileData(text, includingFile));
                text = match[2];
                if (!includingData.files[includingFile]) {
                    asynchronousGetWithIncludeRecursive(method, includingFile, onsuccess, onerror, onrequest, onprogress, asynchronous, includeFilter, includingData, includedFrom);
                }
            }
            fileData.push(new FileData(text));
            if (includingData.waitingCount == 0) {
                onsuccess(joinIncludingFiles(includingData, includingData.main));
            }
        }, onerror, onrequest, onprogress, asynchronous);
        includingData.waitingCount++;
    }
    class FileData {
        constructor(filename, text) {
            this.filename = filename;
            this.text = text;
        }
    }
    class IncludingData {
        constructor(main, waitingCount, files) {
            this.main = main;
            this.waitingCount = waitingCount || 0;
            this.files = files || {};
        }
        clone() {
            return new IncludingData(this.main, this.waitingCount, this.files);
        }
    }
    function asynchronousGetWithInclude(method, url, onsuccess, onerror, onrequest, onprogress, asynchronous, includeFilter) {
        let filter;
        if (typeof (includeFilter) === "string" || includeFilter instanceof RegExp) {
            const regexp = (includeFilter instanceof RegExp ? includeFilter : new RegExp(includeFilter));
            filter = (text) => {
                return simpleIncludeFilter(text, regexp);
            };
        }
        else {
            filter = includeFilter;
        }
        asynchronousGetWithIncludeRecursive(method, url, onsuccess, onerror, onrequest, onprogress, asynchronous, filter, new IncludingData(url), {});
    }
    function createHttpRequest() {
        if (XMLHttpRequests.length > 0) {
            return XMLHttpRequests.pop() || null;
        }
        try {
            return new XMLHttpRequest();
        }
        catch (e) {
            return null;
        }
    }
})(Lib || (Lib = {}));
var Lib;
(function (Lib) {
    function replaceEntities(str) {
        let ret = "";
        const regexp = /&.+?;/mg;
        let match;
        let lastIndex = 0;
        while (match = regexp.exec(str)) {
            ret += str.substring(lastIndex, match.index);
            const reference = match[0];
            const replace = Lib.ENTITY_LIST[reference];
            if (replace) {
                ret += replace;
            }
            else {
                ret += reference;
            }
            lastIndex = regexp.lastIndex;
        }
        return ret + str.substr(lastIndex);
    }
    Lib.replaceEntities = replaceEntities;
    function unescapeEntities(str) {
        let ret = "";
        const regexp = /&.+?;/mg;
        let match;
        let lastIndex = 0;
        while (match = regexp.exec(str)) {
            ret += str.substring(lastIndex, match.index);
            const reference = match[0];
            const replace = Lib.ENTITY_LIST[reference] || reference;
            if (match = replace.match(/^&#x(.+);/)) {
                ret += String.fromCharCode(parseInt(match[1], 16));
            }
            else if (match = replace.match(/^&#(.+);/)) {
                ret += String.fromCharCode(parseInt(match[1], 10));
            }
            lastIndex = regexp.lastIndex;
        }
        return ret + str.substr(lastIndex);
    }
    Lib.unescapeEntities = unescapeEntities;
    Lib.ENTITY_LIST = {
        "&fnof;": "&#x192;",
        "&Alpha;": "&#x391;",
        "&Beta;": "&#x392;",
        "&Gamma;": "&#x393;",
        "&Delta;": "&#x394;",
        "&Epsilon;": "&#x395;",
        "&Zeta;": "&#x396;",
        "&Eta;": "&#x397;",
        "&Theta;": "&#x398;",
        "&Iota;": "&#x399;",
        "&Kappa;": "&#x39A;",
        "&Lambda;": "&#x39B;",
        "&Mu;": "&#x39C;",
        "&Nu;": "&#x39D;",
        "&Xi;": "&#x39E;",
        "&Omicron;": "&#x39F;",
        "&Pi;": "&#x3A0;",
        "&Rho;": "&#x3A1;",
        "&Sigma;": "&#x3A3;",
        "&Tau;": "&#x3A4;",
        "&Upsilon;": "&#x3A5;",
        "&Phi;": "&#x3A6;",
        "&Chi;": "&#x3A7;",
        "&Psi;": "&#x3A8;",
        "&Omega;": "&#x3A9;",
        "&alpha;": "&#x3B1;",
        "&beta;": "&#x3B2;",
        "&gamma;": "&#x3B3;",
        "&delta;": "&#x3B4;",
        "&epsilon;": "&#x3B5;",
        "&zeta;": "&#x3B6;",
        "&eta;": "&#x3B7;",
        "&theta;": "&#x3B8;",
        "&iota;": "&#x3B9;",
        "&kappa;": "&#x3BA;",
        "&lambda;": "&#x3BB;",
        "&mu;": "&#x3BC;",
        "&nu;": "&#x3BD;",
        "&xi;": "&#x3BE;",
        "&omicron;": "&#x3BF;",
        "&pi;": "&#x3C0;",
        "&rho;": "&#x3C1;",
        "&sigmaf;": "&#x3C2;",
        "&sigma;": "&#x3C3;",
        "&tau;": "&#x3C4;",
        "&upsilon;": "&#x3C5;",
        "&phi;": "&#x3C6;",
        "&chi;": "&#x3C7;",
        "&psi;": "&#x3C8;",
        "&omega;": "&#x3C9;",
        "&thetasym;": "&#x3D1;",
        "&upsih;": "&#x3D2;",
        "&piv;": "&#x3D6;",
        "&bull;": "&#x2022;",
        "&hellip;": "&#x2026;",
        "&prime;": "&#x2032;",
        "&Prime;": "&#x2033;",
        "&oline;": "&#x203E;",
        "&frasl;": "&#x2044;",
        "&weierp;": "&#x2118;",
        "&image;": "&#x2111;",
        "&real;": "&#x211C;",
        "&trade;": "&#x2122;",
        "&alefsym;": "&#x2135;",
        "&larr;": "&#x2190;",
        "&rarr;": "&#x2192;",
        "&darr;": "&#x2193;",
        "&harr;": "&#x2194;",
        "&crarr;": "&#x21B5;",
        "&lArr;": "&#x21D0;",
        "&uArr;": "&#x21D1;",
        "&rArr;": "&#x21D2;",
        "&dArr;": "&#x21D3;",
        "&hArr;": "&#x21D4;",
        "&forall;": "&#x2200;",
        "&part;": "&#x2202;",
        "&exist;": "&#x2203;",
        "&empty;": "&#x2205;",
        "&nabla;": "&#x2207;",
        "&isin;": "&#x2208;",
        "&notin;": "&#x2209;",
        "&ni;": "&#x220B;",
        "&prod;": "&#x220F;",
        "&sum;": "&#x2211;",
        "&minus;": "&#x2212;",
        "&lowast;": "&#x2217;",
        "&radic;": "&#x221A;",
        "&prop;": "&#x221D;",
        "&infin;": "&#x221E;",
        "&ang;": "&#x2220;",
        "&and;": "&#x2227;",
        "&or;": "&#x2228;",
        "&cap;": "&#x2229;",
        "&cup;": "&#x222A;",
        "&int;": "&#x222B;",
        "&there4;": "&#x2234;",
        "&sim;": "&#x223C;",
        "&cong;": "&#x2245;",
        "&asymp;": "&#x2248;",
        "&ne;": "&#x2260;",
        "&equiv;": "&#x2261;",
        "&le;": "&#x2264;",
        "&ge;": "&#x2265;",
        "&sub;": "&#x2282;",
        "&sup;": "&#x2283;",
        "&nsub;": "&#x2284;",
        "&sube;": "&#x2286;",
        "&supe;": "&#x2287;",
        "&oplus;": "&#x2295;",
        "&otimes;": "&#x2297;",
        "&perp;": "&#x22A5;",
        "&sdot;": "&#x22C5;",
        "&lceil;": "&#x2308;",
        "&rceil;": "&#x2309;",
        "&lfloor;": "&#x230A;",
        "&rfloor;": "&#x230B;",
        "&lang;": "&#x2329;",
        "&rang;": "&#x232A;",
        "&loz;": "&#x25CA;",
        "&spades;": "&#x2660;",
        "&clubs;": "&#x2663;",
        "&hearts;": "&#x2665;",
        "&diams;": "&#x2666;",
        "&quot;": "&#x22;",
        "&amp;": "&#x26;",
        "&lt;": "&#x3C;",
        "&gt;": "&#x3E;",
        "&apos;": "&#x27;",
        "&OElig;": "&#x152;",
        "&oelig;": "&#x153;",
        "&Scaron;": "&#x160;",
        "&scaron;": "&#x161;",
        "&Yuml;": "&#x178;",
        "&circ;": "&#x2C6;",
        "&tilde;": "&#x2DC;",
        "&ensp;": "&#x2002;",
        "&emsp;": "&#x2003;",
        "&thinsp;": "&#x2009;",
        "&zwnj;": "&#x200C;",
        "&zwj;": "&#x200D;",
        "&lrm;": "&#x200E;",
        "&rlm;": "&#x200F;",
        "&ndash;": "&#x2013;",
        "&mdash;": "&#x2014;",
        "&lsquo;": "&#x2018;",
        "&rsquo;": "&#x2019;",
        "&sbquo;": "&#x201A;",
        "&ldquo;": "&#x201C;",
        "&rdquo;": "&#x201D;",
        "&bdquo;": "&#x201E;",
        "&dagger;": "&#x2020;",
        "&Dagger;": "&#x2021;",
        "&permil;": "&#x2030;",
        "&lsaquo;": "&#x2039;",
        "&rsaquo;": "&#x203A;",
        "&euro;": "&#x20AC;",
        "&nbsp;": "&#xA0;",
        "&iexcl;": "&#xA1;",
        "&cent;": "&#xA2;",
        "&pound;": "&#xA3;",
        "&curren;": "&#xA4;",
        "&yen;": "&#xA5;",
        "&brvbar;": "&#xA6;",
        "&sect;": "&#xA7;",
        "&uml;": "&#xA8;",
        "&copy;": "&#xA9;",
        "&ordf;": "&#xAA;",
        "&laquo;": "&#xAB;",
        "&not;": "&#xAC;",
        "&shy;": "&#xAD;",
        "&reg;": "&#xAE;",
        "&macr;": "&#xAF;",
        "&deg;": "&#xB0;",
        "&plusmn;": "&#xB1;",
        "&sup2;": "&#xB2;",
        "&sup3;": "&#xB3;",
        "&acute;": "&#xB4;",
        "&micro;": "&#xB5;",
        "&para;": "&#xB6;",
        "&middot;": "&#xB7;",
        "&cedil;": "&#xB8;",
        "&sup1;": "&#xB9;",
        "&ordm;": "&#xBA;",
        "&raquo;": "&#xBB;",
        "&frac14;": "&#xBC;",
        "&frac12;": "&#xBD;",
        "&frac34;": "&#xBE;",
        "&iquest;": "&#xBF;",
        "&Agrave;": "&#xC0;",
        "&Aacute;": "&#xC1;",
        "&Acirc;": "&#xC2;",
        "&Atilde;": "&#xC3;",
        "&Auml;": "&#xC4;",
        "&Aring;": "&#xC5;",
        "&AElig;": "&#xC6;",
        "&Ccedil;": "&#xC7;",
        "&Egrave;": "&#xC8;",
        "&Eacute;": "&#xC9;",
        "&Ecirc;": "&#xCA;",
        "&Euml;": "&#xCB;",
        "&Igrave;": "&#xCC;",
        "&Iacute;": "&#xCD;",
        "&Icirc;": "&#xCE;",
        "&Iuml;": "&#xCF;",
        "&ETH;": "&#xD0;",
        "&Ntilde;": "&#xD1;",
        "&Ograve;": "&#xD2;",
        "&Oacute;": "&#xD3;",
        "&Ocirc;": "&#xD4;",
        "&Otilde;": "&#xD5;",
        "&Ouml;": "&#xD6;",
        "&times;": "&#xD7;",
        "&Oslash;": "&#xD8;",
        "&Ugrave;": "&#xD9;",
        "&Uacute;": "&#xDA;",
        "&Ucirc;": "&#xDB;",
        "&Uuml;": "&#xDC;",
        "&Yacute;": "&#xDD;",
        "&THORN;": "&#xDE;",
        "&szlig;": "&#xDF;",
        "&agrave;": "&#xE0;",
        "&aacute;": "&#xE1;",
        "&acirc;": "&#xE2;",
        "&atilde;": "&#xE3;",
        "&auml;": "&#xE4;",
        "&aring;": "&#xE5;",
        "&aelig;": "&#xE6;",
        "&ccedil;": "&#xE7;",
        "&egrave;": "&#xE8;",
        "&eacute;": "&#xE9;",
        "&ecirc;": "&#xEA;",
        "&euml;": "&#xEB;",
        "&igrave;": "&#xEC;",
        "&iacute;": "&#xED;",
        "&icirc;": "&#xEE;",
        "&iuml;": "&#xEF;",
        "&eth;": "&#xF0;",
        "&ntilde;": "&#xF1;",
        "&ograve;": "&#xF2;",
        "&oacute;": "&#xF3;",
        "&ocirc;": "&#xF4;",
        "&otilde;": "&#xF5;",
        "&ouml;": "&#xF6;",
        "&divide;": "&#xF7;",
        "&oslash;": "&#xF8;",
        "&ugrave;": "&#xF9;",
        "&uacute;": "&#xFA;",
        "&ucirc;": "&#xFB;",
        "&uuml;": "&#xFC;",
        "&yacute;": "&#xFD;",
        "&thorn;": "&#xFE;",
        "&yuml;": "&#xFF;",
    };
})(Lib || (Lib = {}));
/// <reference path="./mylib.entity.ts"/>
var Lib;
/// <reference path="./mylib.entity.ts"/>
(function (Lib) {
    let DomParser = null;
    function clearDomParser() {
        DomParser = null;
    }
    Lib.clearDomParser = clearDomParser;
    function parseXml(text) {
        text = Lib.replaceEntities(text);
        if (DomParser === null) {
            DomParser = new DOMParser();
        }
        return DomParser.parseFromString(text, "text/xml");
    }
    Lib.parseXml = parseXml;
    /*
    function get_element_by_id(element, id){
        if(element.getElementById){
            return element.getElementById(id);
        }else{
            return get_element_by_id_recursive(element, id);
        }
    }
    function get_element_by_id_recursive(element, id){
        if(element && element.nodeName != "#text"){
            if(element.nodeName[0] != "#" && element.nodeName != "html" && element.getAttribute("id") == id){
                return element
            }
            var child = element.firstChild;
            while(child){
                var ret = get_element_by_id_recursive(child, id);
                if(ret){
                    return ret;
                }
                child = child.nextSibling;
            }
        }
        return null;
    }
    */
    const ATTRIBUTES_TO_COPY = ["id", "src", "href", "alt", "title", "data-popup"];
    const ATTRIBUTES_TO_COPY_LENGTH = ATTRIBUTES_TO_COPY.length;
    function copyText(src) {
        return document.createTextNode(src.nodeValue || "");
    }
    Lib.copyText = copyText;
    function copyElement(src, base_uri) {
        const dst = Lib.Dom.elem(src.nodeName);
        const className = src.getAttribute("class");
        if (className) {
            dst.className = className;
        }
        const style = src.getAttribute("style");
        if (style) {
            dst.style.cssText = style;
        }
        for (const name of ATTRIBUTES_TO_COPY) {
            let value = src.getAttribute(name);
            if (value) {
                if (dst instanceof HTMLAnchorElement && base_uri !== undefined && name == "href" && value[0] == "#") {
                    dst.href = base_uri + value;
                }
                else {
                    dst.setAttribute(name, value);
                }
            }
        }
        let child = src.firstChild;
        if (dst instanceof Element) {
            while (child) {
                if (child instanceof Text) {
                    Lib.Dom.append(dst, copyText(child));
                }
                else if (child instanceof Element) {
                    Lib.Dom.append(dst, copyElement(child, base_uri));
                }
                child = child.nextSibling;
            }
        }
        return dst;
    }
    Lib.copyElement = copyElement;
})(Lib || (Lib = {}));
/// <reference path="./mylib.ts" />
/// <reference path="./mylib.dom.ts" />
/// <reference path="./mylib.ajax.ts" />
/// <reference path="./mylib.xml.ts" />
/*
namespace Lib{
    if((window as any)["Promise"] === undefined){
        
        type Callback<T, R> = (result: T)=> R;
        
        class ResultHolder<T>{
            public constructor(public readonly value: T){
            }
        }
        
        class MyPromise<T>{
            readonly [Symbol.toStringTag]: "Promise";
            
            private result: ResultHolder<T> | undefined = undefined;
            private reason: any | undefined = undefined;
            private callbacks: [Callback<T, void>, Callback<any, void>][] | null = [];
            
            private static apply_then<T>(value: T | Promise<T>, resolve: Callback<T, void>, reject: Callback<any, void>): void{
                if(value instanceof Promise){
                    value.then(resolve, reject);
                }else{
                    resolve(value);
                }
            }
            
            public constructor(executor: (resolve: (value?: T | PromiseLike<T>) => void, reject: (reason?: any) => void) => void){
                const setResolveValue = (value: T)=> {
                    if(this.callbacks){
                        this.result = new ResultHolder(value);
                        for(const callback of this.callbacks){
                            callback[0](value);
                        }
                        this.callbacks = null;
                    }
                };
                const setRejectValue = (value: any)=> {
                    if(this.callbacks){
                        this.reason = value;
                        for(const callback of this.callbacks){
                            callback[1](value);
                        }
                        this.callbacks = null;
                    }
                };
                try{
                    executor((value)=> MyPromise.apply_then(value as any, setResolveValue, setRejectValue), setRejectValue); // value could be undefined
                }catch(error){
                    setRejectValue(error);
                }
            
            }
            private add_callbacks(resolve: Callback<T, void>, reject: Callback<any, void>){
                if(this.callbacks){
                    this.callbacks.push([resolve, reject]);
                }else{
                    if(this.result){
                        resolve(this.result.value);
                    }else{
                        reject(this.reason);
                    }
                }
            }
            
            public then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): Promise<TResult1 | TResult2>{
                if(this.callbacks){
                    const _onfulfilled = onfulfilled || ((value)=> value as any);   // T == TResult1
                    const _onrejected = onrejected || ((value)=> value);
                    const prev = this;
                    return new MyPromise((resolve: (value?: TResult1 | PromiseLike<TResult1>)=> void, reject: (value?: any)=> void)=> {
                        prev.add_callbacks(
                            value=> {
                                try{
                                    MyPromise.apply_then(_onfulfilled(value), resolve, reject);
                                }catch(error){
                                    reject(error);
                                }
                            },
                            value=> {
                                try{
                                    MyPromise.apply_then(_onrejected(value), resolve, reject)
                                }catch(error){
                                    reject(error);
                                }
                            }
                        );
                    });
                }else{
                    try{
                        if(this.result){
                            if(onfulfilled){
                                const result = onfulfilled(this.result.value);
                                if(result instanceof Promise){
                                    return result;
                                }else{
                                    return Promise.resolve(result);
                                }
                            }else{
                                return Promise.resolve(this.result.value as any); // T == TResult1
                            }
                        }else{
                            if(onrejected){
                                const result = onrejected(this.reason);
                                if(result instanceof Promise){
                                    return result;
                                }else{
                                    return Promise.reject(result);
                                }
                            }else{
                                return Promise.reject(this.reason);
                            }
                        }
                    }catch(error){
                        return Promise.reject(error);
                    }
                }
            }
            
            public catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): Promise<T | TResult>{
                return this.then(undefined, onrejected);
            }
            
            public static all<T = any>(promises: Promise<T>[]): Promise<T[]>{
                let pending = true;
                let count = promises.length;
                let next_resolve: ((results: T[])=> void) | undefined = undefined;
                let next_reject: Callback<any, void> | undefined = undefined;
                let rejected = false;
                let results: T[] = [];
                let reason: any = undefined;
                function make_resolve(index: number){
                    return (value: T)=> {
                        if(pending){
                            results[index] = value;
                            count --;
                            if(count == 0){
                                if(next_resolve){
                                    next_resolve(results);
                                }
                                pending = false;
                            }
                        }
                    };
                }
                const reject = (value: any)=> {
                    if(pending){
                        if(next_reject){
                            next_reject(value);
                        }else{
                            rejected = true;
                            reason = value;
                        }
                        pending = false;
                    }
                };
                for(const [i, promise] of enumerate(promises)){
                    promise.then(make_resolve(i), reject);
                }
                return new Promise((resolve, reject)=> {
                    if(pending){
                        next_resolve = resolve;
                        next_reject = reject;
                    }else{
                        if(rejected){
                            reject(reason);
                        }else{
                            resolve(results);
                        }
                    }
                });
            }
            public static resolve<T>(value : T): Promise<T>{
                return new Promise((resolve, _)=> {
                    resolve(value);
                });
            }
            public static reject<T>(value : T): Promise<T>{
                return new Promise((_, reject)=> {
                    reject(value);
                });
            }
        }
        (window as any)["Promise"] = MyPromise;
    }
}
*/
var Lib;
/// <reference path="./mylib.ts" />
/// <reference path="./mylib.dom.ts" />
/// <reference path="./mylib.ajax.ts" />
/// <reference path="./mylib.xml.ts" />
/*
namespace Lib{
    if((window as any)["Promise"] === undefined){
        
        type Callback<T, R> = (result: T)=> R;
        
        class ResultHolder<T>{
            public constructor(public readonly value: T){
            }
        }
        
        class MyPromise<T>{
            readonly [Symbol.toStringTag]: "Promise";
            
            private result: ResultHolder<T> | undefined = undefined;
            private reason: any | undefined = undefined;
            private callbacks: [Callback<T, void>, Callback<any, void>][] | null = [];
            
            private static apply_then<T>(value: T | Promise<T>, resolve: Callback<T, void>, reject: Callback<any, void>): void{
                if(value instanceof Promise){
                    value.then(resolve, reject);
                }else{
                    resolve(value);
                }
            }
            
            public constructor(executor: (resolve: (value?: T | PromiseLike<T>) => void, reject: (reason?: any) => void) => void){
                const setResolveValue = (value: T)=> {
                    if(this.callbacks){
                        this.result = new ResultHolder(value);
                        for(const callback of this.callbacks){
                            callback[0](value);
                        }
                        this.callbacks = null;
                    }
                };
                const setRejectValue = (value: any)=> {
                    if(this.callbacks){
                        this.reason = value;
                        for(const callback of this.callbacks){
                            callback[1](value);
                        }
                        this.callbacks = null;
                    }
                };
                try{
                    executor((value)=> MyPromise.apply_then(value as any, setResolveValue, setRejectValue), setRejectValue); // value could be undefined
                }catch(error){
                    setRejectValue(error);
                }
            
            }
            private add_callbacks(resolve: Callback<T, void>, reject: Callback<any, void>){
                if(this.callbacks){
                    this.callbacks.push([resolve, reject]);
                }else{
                    if(this.result){
                        resolve(this.result.value);
                    }else{
                        reject(this.reason);
                    }
                }
            }
            
            public then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): Promise<TResult1 | TResult2>{
                if(this.callbacks){
                    const _onfulfilled = onfulfilled || ((value)=> value as any);   // T == TResult1
                    const _onrejected = onrejected || ((value)=> value);
                    const prev = this;
                    return new MyPromise((resolve: (value?: TResult1 | PromiseLike<TResult1>)=> void, reject: (value?: any)=> void)=> {
                        prev.add_callbacks(
                            value=> {
                                try{
                                    MyPromise.apply_then(_onfulfilled(value), resolve, reject);
                                }catch(error){
                                    reject(error);
                                }
                            },
                            value=> {
                                try{
                                    MyPromise.apply_then(_onrejected(value), resolve, reject)
                                }catch(error){
                                    reject(error);
                                }
                            }
                        );
                    });
                }else{
                    try{
                        if(this.result){
                            if(onfulfilled){
                                const result = onfulfilled(this.result.value);
                                if(result instanceof Promise){
                                    return result;
                                }else{
                                    return Promise.resolve(result);
                                }
                            }else{
                                return Promise.resolve(this.result.value as any); // T == TResult1
                            }
                        }else{
                            if(onrejected){
                                const result = onrejected(this.reason);
                                if(result instanceof Promise){
                                    return result;
                                }else{
                                    return Promise.reject(result);
                                }
                            }else{
                                return Promise.reject(this.reason);
                            }
                        }
                    }catch(error){
                        return Promise.reject(error);
                    }
                }
            }
            
            public catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): Promise<T | TResult>{
                return this.then(undefined, onrejected);
            }
            
            public static all<T = any>(promises: Promise<T>[]): Promise<T[]>{
                let pending = true;
                let count = promises.length;
                let next_resolve: ((results: T[])=> void) | undefined = undefined;
                let next_reject: Callback<any, void> | undefined = undefined;
                let rejected = false;
                let results: T[] = [];
                let reason: any = undefined;
                function make_resolve(index: number){
                    return (value: T)=> {
                        if(pending){
                            results[index] = value;
                            count --;
                            if(count == 0){
                                if(next_resolve){
                                    next_resolve(results);
                                }
                                pending = false;
                            }
                        }
                    };
                }
                const reject = (value: any)=> {
                    if(pending){
                        if(next_reject){
                            next_reject(value);
                        }else{
                            rejected = true;
                            reason = value;
                        }
                        pending = false;
                    }
                };
                for(const [i, promise] of enumerate(promises)){
                    promise.then(make_resolve(i), reject);
                }
                return new Promise((resolve, reject)=> {
                    if(pending){
                        next_resolve = resolve;
                        next_reject = reject;
                    }else{
                        if(rejected){
                            reject(reason);
                        }else{
                            resolve(results);
                        }
                    }
                });
            }
            public static resolve<T>(value : T): Promise<T>{
                return new Promise((resolve, _)=> {
                    resolve(value);
                });
            }
            public static reject<T>(value : T): Promise<T>{
                return new Promise((_, reject)=> {
                    reject(value);
                });
            }
        }
        (window as any)["Promise"] = MyPromise;
    }
}
*/
(function (Lib) {
    function waitForOneByOne(promises, resolve, reject) {
        function call_then(prev, next) {
            const execute = () => next.then(resolve, reject);
            return prev.then(execute, execute);
        }
        let prev = promises[0].then(resolve, reject);
        const next_promises = [prev];
        for (const promise of Lib.iterate(promises, 1, promises.length)) {
            prev = call_then(prev, promise);
            next_promises.push(prev);
        }
        return Promise.all(next_promises);
    }
    Lib.waitForOneByOne = waitForOneByOne;
    function waitForGet(url, options) {
        const onrequest = (options && options.onrequest) || Lib.doNothing;
        const onprogress = (options && options.onprogress) || Lib.doNothing;
        return new Promise((resolve, reject) => {
            Lib.asynchronousGet("GET", url, resolve, (result, status) => reject({ result, status }), onrequest, onprogress, true);
            //			asynchronousGet("GET", url, (value)=> setTimeout(()=> resolve(value), 10000 * Math.random()), (result: string, status: number)=> reject({result, status}), onrequest, onprogress, true)
        });
    }
    Lib.waitForGet = waitForGet;
    function postDataToString(postData) {
        if (typeof (postData) === "string") {
            return postData;
        }
        else {
            let list = [];
            for (const key in postData) {
                list.push(key + "=" + encodeURI(postData[key].toString()));
            }
            return list.join("&");
        }
    }
    function waitForPost(url, postData, options) {
        const onrequest = (options && options.onrequest) || Lib.doNothing;
        const onprogress = (options && options.onprogress) || Lib.doNothing;
        return new Promise((resolve, reject) => {
            Lib.asynchronousGet("POST", url, resolve, (result, status) => reject({ result, status }), onrequest, onprogress, true, postDataToString(postData));
        });
    }
    Lib.waitForPost = waitForPost;
    function waitForSubmit(target) {
        return new Promise((resolve, reject) => __awaiter(this, void 0, void 0, function* () {
            try {
                const form = typeof (target) === "string" ? Lib.Dom.get(HTMLFormElement, target) : target;
                const postData = {};
                const formID = form.id;
                for (const input of Lib.iterate(form.elements)) {
                    if ((input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && input.name != "") {
                        postData[input.name] = input.value;
                    }
                }
                Lib.Dom.disableForm(form);
                try {
                    const result = yield (form.method === "post" ? waitForPost(form.action, postData) : waitForGet(form.action + "?" + postDataToString(postData)));
                    resolve({ result, postData });
                }
                finally {
                    Lib.Dom.enableForm(form);
                }
            }
            catch (e) {
                reject(e);
            }
        }));
    }
    Lib.waitForSubmit = waitForSubmit;
    function waitForDomLoad() {
        return new Promise(resolve => {
            if (document.readyState === "loading") {
                const func = () => {
                    resolve();
                    document.removeEventListener("DOMContentLoaded", func, false);
                };
                document.addEventListener("DOMContentLoaded", func, false);
            }
            else {
                resolve();
            }
        });
    }
    Lib.waitForDomLoad = waitForDomLoad;
    function waitFor(count = 0) {
        return new Promise(resolve => {
            setTimeout(resolve, count);
        });
    }
    Lib.waitFor = waitFor;
    function waitForParseXml(text) {
        return new Promise((resolve, reject) => {
            let result;
            try {
                result = Lib.parseXml(text);
            }
            catch (e) {
                reject(e);
                return;
            }
            if (result instanceof XMLDocument) {
                resolve(result);
            }
            else {
                reject(result);
            }
        });
    }
    Lib.waitForParseXml = waitForParseXml;
    function waitForLoad(elem) {
        return new Promise((resolve, reject) => {
            elem.onload = () => resolve();
            elem.onerror = () => reject();
        });
    }
    Lib.waitForLoad = waitForLoad;
    class ParallelCountLimit {
        constructor(max) {
            this.max = max;
            this.executing = 0;
            this.tasks = [];
            this.ended = () => {
                const task = this.tasks.shift();
                if (task) {
                    task();
                }
                else {
                    this.executing--;
                }
            };
        }
        register(task) {
            if (this.executing < this.max) {
                this.executing += 1;
                task();
            }
            else {
                this.tasks.push(task);
            }
        }
        execute(task) {
            const guard = this;
            return new Promise((resolve, reject) => {
                const executor = () => {
                    try {
                        const result = task();
                        if (result instanceof Promise) {
                            result.then(guard.ended, guard.ended);
                            result.then(resolve, reject);
                        }
                        else {
                            resolve(result);
                            guard.ended();
                        }
                    }
                    catch (e) {
                        reject(e);
                        guard.ended();
                    }
                };
                guard.register(executor);
            });
        }
    }
    Lib.ParallelCountLimit = ParallelCountLimit;
    class TriggerPromise {
        constructor() {
            this.promise = new Promise((resolve, reject) => {
                this.reject = reject;
                this.resolve = resolve;
            });
        }
    }
    Lib.TriggerPromise = TriggerPromise;
})(Lib || (Lib = {}));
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
/// <reference path="../mylib/mylib.ajax.ts"/>
var UltimateSlide;
/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.ajax.ts"/>
(function (UltimateSlide) {
    UltimateSlide.Dom = Lib.Dom;
    UltimateSlide.SVG = Lib.SVG;
    //	const margin = 6;
    const SCALE_FRAME = 1;
    const SCALE_TILE = 0.9;
    UltimateSlide.SHRINK_WIDTH = 2;
    const SPEED = (1 / 30) / 0.3 / 33;
    function getStyleTable(...colors) {
        const root = window.getComputedStyle(document.documentElement);
        return Lib.constructTable(colors, (name) => {
            return root.getPropertyValue("--" + name);
        });
    }
    UltimateSlide.getStyleTable = getStyleTable;
    class Game {
        moving() {
            return this.t !== 0;
        }
        ;
        constructor(main, double, hash) {
            this.main = main;
            this.double = double;
            this.hash = hash;
            this.allSquares = [];
            this.fieldSquares = [];
            this.lines = [];
            this.table = [];
            this.tableHeadsV = [];
            this.tableHeadsH = [];
            this.cursor = null;
            this.clip = new Path2D();
            this.setCanvasSize = () => {
                this.draw();
            };
            this.vacantTileNumber = 0;
            this.vacantTileText = "";
            this.fontStyle = "bold 10pt sans-serif";
            this.t = 0.0;
            this.torusMoving = false;
            this.prevTime = performance.now();
            this.drawScale = 1.0;
            this.drawMin = UltimateSlide.Vector.construct(0, 0);
            this.lineWidth = 1.0;
            this.swapQueue = [];
            this.selectedForSwap = null;
            this.swapping = null;
            this.click = () => {
                if (this.cursor === null || this.moving()) {
                    return;
                }
                let swapData = null;
                if (this.main.elems.swap.checked) {
                    if (this.selectedForSwap === null) {
                        this.selectedForSwap = this.cursor;
                    }
                    else {
                        if (this.selectedForSwap !== this.cursor) {
                            this.swapSingle({ i: this.selectedForSwap, j: this.cursor, mode: "swap" });
                            this.swapping = this.selectedForSwap;
                            this.selectedForSwap = this.cursor;
                        }
                        else {
                            this.selectedForSwap = null;
                        }
                    }
                }
                else {
                    const vacant = this.getVacantIndex();
                    if (vacant >= 0) {
                        for (const line of this.lines) {
                            const indexV = line.indexOf(vacant);
                            const indexC = line.indexOf(this.cursor);
                            if (indexV === -1 || indexC === -1 || indexC == indexV) {
                                continue;
                            }
                            if (this.move(line, indexC, indexV, this.main.elems.torus.checked)) {
                                this.updateTable();
                                break;
                            }
                        }
                    }
                }
            };
            this.pointerout = () => {
                this.cursor = null;
            };
            this.mousePos = UltimateSlide.Vector.construct(0, 0);
            this.pointermove = (event) => {
                this.mousePos = UltimateSlide.Vector.add(UltimateSlide.Vector.div(UltimateSlide.Vector.sub(UltimateSlide.Vector.fromEvent(event), this.drawMin), this.drawScale), this.min);
                let m = null;
                this.cursor = null;
                for (let i = 0; i < this.fieldSquares.length; i++) {
                    const d = this.fieldSquares[i];
                    const p = UltimateSlide.Vector.sub(d.position, this.mousePos);
                    const v = UltimateSlide.Vector.length(p);
                    if (this.isIn(d, this.mousePos) && (m === null || m > v)) {
                        m = v;
                        this.cursor = d.index;
                    }
                }
            };
            this.neighborTable = new Map();
            this.replayList = [];
            this.replayIndex = 0;
            this.replayPlaying = "stop";
            this.spec = {
                menu_size: true,
                menu_width_height: true,
                menu_japan_area: false,
                menu_load_another: false,
                menu_double_tiles: true,
                menu_random_extra: true,
                use_special_move_mode: true,
                use_tts_table: true,
            };
            UltimateSlide.Dom.clear(main.elems.table);
            window.addEventListener("resize", this.setCanvasSize);
        }
        initialize() {
            {
                const trHead = UltimateSlide.Dom.elem("tr", UltimateSlide.Dom.elem("td"));
                UltimateSlide.Dom.append(this.main.elems.table, trHead);
                const spaces = new Array(this.fieldSquares.length).fill(false);
                {
                    let prevY = undefined;
                    for (let i = 0; i < this.fieldSquares.length; i++) {
                        const s = this.fieldSquares[i];
                        if (prevY !== s.iy) {
                            if (prevY !== undefined) {
                                spaces[i] = true;
                            }
                            prevY = s.iy;
                        }
                    }
                }
                for (let i = 0; i < this.fieldSquares.length; i++) {
                    const thV = UltimateSlide.Dom.elem("th");
                    const thH = UltimateSlide.Dom.elem("th");
                    const l = [];
                    const tr = UltimateSlide.Dom.elem("tr");
                    if (spaces[i]) {
                        UltimateSlide.Dom.append(trHead, UltimateSlide.Dom.elem("td", { className: "space" }));
                        UltimateSlide.Dom.append(this.main.elems.table, UltimateSlide.Dom.elem("tr", { className: "space" }));
                    }
                    UltimateSlide.Dom.append(trHead, thV);
                    UltimateSlide.Dom.append(tr, thH);
                    this.tableHeadsV.push(thV);
                    this.tableHeadsH.push(thH);
                    for (let j = 0; j < this.fieldSquares.length; j++) {
                        if (spaces[j]) {
                            UltimateSlide.Dom.append(tr, UltimateSlide.Dom.elem("td", { className: "space" }));
                        }
                        const td = UltimateSlide.Dom.elem("td");
                        if (i >= j) {
                            td.className = "unused";
                        }
                        UltimateSlide.Dom.append(tr, td);
                        l.push(td);
                    }
                    this.table.push(l);
                    UltimateSlide.Dom.append(this.main.elems.table, tr);
                }
            }
            for (const s of this.fieldSquares) {
                const polygon = this.makePolygon(s, 0, false);
                this.clip.moveTo(polygon[0].x + s.position.x, polygon[0].y + s.position.y);
                for (let i = 1; i < polygon.length; i++) {
                    this.clip.lineTo(polygon[i].x + s.position.x, polygon[i].y + s.position.y);
                }
            }
            this.clip.closePath();
        }
        shuffle(shuffle) {
            if (this.fieldSquares.length > 1) {
                this.vacantTileNumber = this.fieldSquares.length;
                this.vacantTileText = this.vacantTileNumber.toString();
            }
            else {
                this.vacantTileNumber = 0;
            }
            if (shuffle) {
                for (let i = this.fieldSquares.length - 2; i >= 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    if (i != j) {
                        this.simpleSwapIndex(this.fieldSquares[i].index, this.fieldSquares[j].index);
                    }
                }
                if (this.fieldSquares.length > 2 && (this.main.elems.solvable.checked || this.main.elems.unsolvable.checked)) {
                    const tts = this.calcTTS();
                    const solvable = tts % 2 === 0;
                    if (this.main.elems.solvable.checked && !solvable || this.main.elems.unsolvable.checked && solvable || (this.main.elems.random.checked || this.main.elems.anarchy.checked) && (Math.random() < 0.5) === solvable) {
                        this.simpleSwapIndex(this.fieldSquares[0].index, this.fieldSquares[1].index);
                    }
                }
                if (this.main.elems.flip.checked || this.main.elems.rotate.checked) {
                    if (this.main.elems.random.checked || this.main.elems.anarchy.checked) {
                        const rotations = (this.main.elems.random.checked && this.main.elems.flip.checked) ? this.rotationsValid : this.rotationsAll;
                        if (rotations !== undefined) {
                            for (const d of this.fieldSquares) {
                                if (this.main.elems.flip.checked) {
                                    d.t.state.flip = Math.random() < 0.5;
                                }
                                d.t.state.rotate = rotations[Math.floor(Math.random() * rotations.length)];
                            }
                        }
                    }
                    else {
                        const table = new Map();
                        for (const d of this.fieldSquares) {
                            table.set(d.n, [d.ix, d.iy]);
                        }
                        let n = 2;
                        for (const d of this.fieldSquares) {
                            const v = table.get(d.t.n);
                            if (v !== undefined) {
                                const [x, y] = v;
                                this.fixFlipRotate(d, x, y);
                            }
                        }
                    }
                }
            }
            if (this.spec.menu_double_tiles && this.double && this.fieldSquares.length >= 3) {
                const s1 = this.fieldSquares[this.fieldSquares.length - 3];
                const s2 = this.fieldSquares[this.fieldSquares.length - 2];
                s2.n = s1.n;
                s2.text = `${s1.n}'`;
                for (const s3 of this.fieldSquares) {
                    if (s3.t.n === this.fieldSquares.length - 1) {
                        s3.t.n = s1.n;
                        s3.t.s = `${s1.text}'`;
                        break;
                    }
                }
            }
        }
        calcTTS() {
            let tts = 0;
            for (let i = 0; i < this.fieldSquares.length; i++) {
                const d0 = this.fieldSquares[i];
                for (let j = i + 1; j < this.fieldSquares.length; j++) {
                    const d1 = this.fieldSquares[j];
                    if (d0.t.n > d1.t.n) {
                        tts += 1;
                    }
                }
            }
            return tts;
        }
        draw() {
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
            const size = UltimateSlide.Vector.sub(this.max, this.min);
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
            if (this.moving()) {
                this.t -= SPEED * parseFloat(this.main.elems.speed.value) * t;
                if (this.t <= 0) {
                    this.t = 0;
                    for (const s of this.allSquares) {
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
            if (this.torusMoving) {
                this.main.context.clip(this.clip);
            }
            const drawFrameTextFunctions = [];
            for (const s of this.fieldSquares) {
                let f;
                f = this.drawFrame(s);
                if (f !== undefined) {
                    drawFrameTextFunctions.push(f);
                }
            }
            if (this.main.elems.show_connections.checked) {
                for (const [i1, s] of this.neighborTable) {
                    for (const i2 of s) {
                        if (i1 < i2) {
                            const s1 = this.allSquares[i1];
                            const s2 = this.allSquares[i2];
                            const p1 = UltimateSlide.Vector.add(s1.position, s1.textOffset);
                            const p2 = UltimateSlide.Vector.add(s2.position, s2.textOffset);
                            this.main.context.beginPath();
                            this.main.context.moveTo(p1.x, p1.y);
                            this.main.context.lineTo(p2.x, p2.y);
                            this.main.context.closePath();
                            this.main.context.stroke();
                        }
                    }
                }
            }
            for (const f of drawFrameTextFunctions) {
                f();
            }
            const layers = [];
            for (let i = 0; i < 6; i++) {
                layers.push([]);
            }
            for (const s of this.allSquares) {
                this.drawTile(s, v, layers);
            }
            for (const l of layers) {
                for (const f of l) {
                    f();
                }
            }
            this.main.context.restore();
            this.main.context.restore();
            if (moveDone) {
                if (this.swapQueue.length > 0) {
                    const swapData = this.swapQueue[0];
                    this.swapQueue.shift();
                    this.startSwap(swapData, false);
                }
                else if (this.replayPlaying === "play") {
                    if (!this.replayNext()) {
                        this.replayStop();
                    }
                }
                else if (this.replayPlaying === "playback") {
                    if (!this.replayPrev()) {
                        this.replayStop();
                    }
                }
            }
        }
        drawRoundedFrame(s) {
            const m = this.main.context.measureText(s !== null && s !== void 0 ? s : "0");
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
        drawFrame(d) {
            this.main.context.save();
            this.main.context.translate(d.position.x, d.position.y);
            const polygon = this.makePolygon(d, 0, false);
            this.main.context.beginPath();
            this.main.context.moveTo(polygon[0].x, polygon[0].y);
            for (let i = 1; i < polygon.length; i++) {
                this.main.context.lineTo(polygon[i].x, polygon[i].y);
            }
            this.main.context.closePath();
            if (this.main.elems.only16.checked || this.main.elems.noshow.checked) {
                this.main.context.fillStyle = this.main.backColors[d.color];
            }
            else {
                this.main.context.fillStyle = this.main.backColors[0];
            }
            this.main.context.fill();
            let result;
            result = this.drawLater(() => {
                this.main.context.translate(d.textOffset.x, d.textOffset.y);
                if (this.main.elems.show_connections.checked) {
                    this.drawRoundedFrame(d.text);
                }
                this.main.context.fillStyle = this.main.styles.color_text;
                this.main.context.fillText(d.text, 0, 0);
            });
            this.main.context.restore();
            return result;
        }
        drawTile(s, v, layers) {
            if (!s.square && s.t.prev === undefined) {
                return;
            }
            if (this.main.elems.noshow.checked) {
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
            if (s.t.n === this.vacantTileNumber) {
                if (!this.main.elems.show16.checked && !this.main.elems.only16.checked) {
                    return;
                }
                tileLayer = 0;
                textLayer = 0;
            }
            else {
                if (this.main.elems.only16.checked) {
                    return;
                }
                if (s.index === this.selectedForSwap) {
                    tileLayer = 4;
                    textLayer = 4;
                }
                else if (s.index === this.swapping) {
                    tileLayer = 5;
                    textLayer = 5;
                }
                else if (s.t.prev === undefined) {
                    tileLayer = 1;
                    textLayer = 3;
                }
                else {
                    tileLayer = 2;
                    textLayer = 3;
                }
            }
            this.main.context.save();
            let flip = s.t.state.flip;
            let rotate = s.t.state.rotate;
            let polygon;
            let n = s.n;
            const p = s.t.prev;
            if (p !== undefined) {
                if (v >= 0.5) {
                    n = p.square.n;
                }
                let ox = p.square.position.x - s.position.x;
                let oy = p.square.position.y - s.position.y;
                if (p.mode === "flip") {
                    if (v >= 0.5) {
                        flip = p.state.flip;
                        rotate = p.state.rotate;
                        v = 1.0 - v;
                        ox = -ox;
                        oy = -oy;
                        this.main.context.translate(p.square.position.x, p.square.position.y);
                        polygon = this.makePolygon(p.square, 0, true);
                    }
                    else {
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
                }
                else if ((p.mode === "rotate_l" || p.mode === "rotate_r") && this.rotationsAll !== undefined) {
                    const a1 = (this.rotationsAll.length + s.t.state.rotate - p.state.rotate) % this.rotationsAll.length;
                    const a2 = (this.rotationsAll.length + p.state.rotate - s.t.state.rotate) % this.rotationsAll.length;
                    if (a1 === 0) {
                        this.main.context.translate(s.position.x + ox * v, s.position.y + oy * v);
                    }
                    else {
                        const clockwise = a1 <= a2;
                        let a = Math.PI * 2 * (clockwise ? a1 : a2) / this.rotationsAll.length;
                        const d = Math.sqrt(ox * ox + oy * oy);
                        const w = d / 2 / Math.tan(a / 2);
                        const r = d / 2 / Math.sin(a / 2);
                        let cx = s.position.x + ox / 2;
                        let cy = s.position.y + oy / 2;
                        if (clockwise) {
                            cx += oy * w / d;
                            cy += -ox * w / d;
                        }
                        else {
                            cx += -oy * w / d;
                            cy += ox * w / d;
                        }
                        let a0 = Math.atan2(s.position.y - cy, s.position.x - cx);
                        if (!clockwise) {
                            a = -a;
                        }
                        cx += r * Math.cos(a0 - a * v);
                        cy += r * Math.sin(a0 - a * v);
                        this.main.context.translate(cx, cy);
                        this.main.context.rotate(-a * v);
                    }
                    polygon = this.makePolygon(s, 0, true);
                }
                else {
                    this.main.context.translate(s.position.x + ox * v, s.position.y + oy * v);
                    polygon = this.makePolygon(s, v, true);
                }
            }
            else {
                flip = s.t.state.flip;
                rotate = s.t.state.rotate;
                this.main.context.translate(s.position.x, s.position.y);
                polygon = this.makePolygon(s, 0, true);
            }
            let color1;
            let color2;
            if (s.t.n !== this.vacantTileNumber || this.main.elems.only16.checked) {
                if (this.cursor === s.index && !this.moving() || this.selectedForSwap === s.index) {
                    color1 = this.main.styles.color_cursor_front;
                    color2 = this.main.styles.color_cursor_back;
                }
                else if (s.t.n === n) {
                    color1 = this.main.styles.color_correct_front;
                    color2 = this.main.styles.color_correct_back;
                }
                else {
                    color1 = this.main.styles.color_tile_front;
                    color2 = this.main.styles.color_tile_back;
                }
            }
            else {
                if (flip) {
                    color1 = this.main.styles.color_vacant_back;
                    color2 = this.main.styles.color_vacant_front;
                }
                else {
                    color1 = this.main.styles.color_vacant_back;
                    color2 = this.main.styles.color_vacant_front;
                }
            }
            layers[tileLayer].push(this.drawLater(() => {
                this.main.context.beginPath();
                this.main.context.moveTo(polygon[0].x, polygon[0].y);
                for (let i = 1; i < polygon.length; i++) {
                    this.main.context.lineTo(polygon[i].x, polygon[i].y);
                }
                this.main.context.closePath();
                if (flip) {
                    this.main.context.fillStyle = color2;
                    this.main.context.strokeStyle = color1;
                }
                else {
                    this.main.context.fillStyle = color1;
                    this.main.context.strokeStyle = color2;
                }
                this.main.context.fill();
                this.main.context.stroke();
            }));
            layers[textLayer].push(this.drawLater(() => {
                if (this.spec.use_special_move_mode) {
                    if (rotate !== 0 && this.rotationsAll !== undefined) {
                        this.main.context.rotate(Math.PI * 2 * rotate / this.rotationsAll.length);
                    }
                    if (flip) {
                        this.main.context.scale(-1.0, 1.0);
                    }
                }
                let offset;
                if (s.t.prev !== undefined) {
                    offset = UltimateSlide.Vector.add(UltimateSlide.Vector.mul(s.textOffset, 1 - v), UltimateSlide.Vector.mul(s.t.prev.square.textOffset, v));
                }
                else {
                    offset = s.textOffset;
                }
                this.main.context.fillStyle = "#000000";
                this.main.context.translate(offset.x, offset.y);
                this.main.context.fillText(s.t.s, 0, 0);
                if (this.spec.use_special_move_mode && (rotate !== 0 || (s.t.prev !== undefined && (s.t.prev.mode === "rotate_l" || s.t.prev.mode === "rotate_r") && s.t.prev.state.rotate !== 0))) {
                    if (s.t.prev !== undefined && (s.t.prev.mode === "rotate_l" || s.t.prev.mode === "rotate_r")) {
                        if (rotate !== 0 && s.t.prev.state.rotate === 0) {
                            this.main.context.globalAlpha = 1 - v;
                        }
                        else if (rotate === 0 && s.t.prev.state.rotate !== 0) {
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
        drawLater(func) {
            const transform = this.main.context.getTransform();
            return () => {
                this.main.context.save();
                this.main.context.setTransform(transform.a, transform.b, transform.c, transform.d, transform.e, transform.f);
                func();
                this.main.context.restore();
            };
        }
        resetOffset(d, s) {
            if (d.t.prev === undefined) {
                d.t.prev = { square: d, state: { flip: d.t.state.flip, rotate: d.t.state.rotate }, mode: s.mode };
            }
        }
        simpleSwapIndex(i, j) {
            this.simpleSwap(this.allSquares[i], this.allSquares[j]);
        }
        simpleSwap(s0, s1) {
            const v = s0.t;
            s0.t = s1.t;
            s1.t = v;
        }
        startSwap(swapData, instant) {
            const s0 = this.allSquares[swapData.i];
            const s1 = this.allSquares[swapData.j];
            if (!instant) {
                this.resetOffset(s0, swapData);
                this.resetOffset(s1, swapData);
            }
            this.simpleSwap(s0, s1);
            if (swapData.mode === "flip") {
                this.applyFlipRotate(s0, s1);
                this.applyFlipRotate(s1, s0);
            }
            if (this.rotationsAll !== undefined) {
                // ポリモーフィズム(笑)
                const d = this instanceof UltimateSlide.GameHexagon ? 2 : 1;
                if (swapData.mode === "rotate_r") {
                    s0.t.state.rotate = (s0.t.state.rotate + d) % this.rotationsAll.length;
                    s1.t.state.rotate = (s1.t.state.rotate + this.rotationsAll.length - d) % this.rotationsAll.length;
                }
                else if (swapData.mode === "rotate_l") {
                    s0.t.state.rotate = (s0.t.state.rotate + this.rotationsAll.length - d) % this.rotationsAll.length;
                    s1.t.state.rotate = (s1.t.state.rotate + d) % this.rotationsAll.length;
                }
            }
            if (!instant) {
                this.t = 1.0;
            }
        }
        swapSingle(swapData) {
            if (!this.moving() || this.main.elems.group.checked) {
                this.startSwap(swapData, false);
            }
            else {
                this.swapQueue.push(swapData);
            }
            this.addReplayData(swapData);
        }
        makeSwapMode(nextRotation) {
            return this.main.elems.flip.checked ? "flip" : (this.main.elems.rotate.checked ? (nextRotation ? "rotate_r" : "rotate_l") : "slide");
        }
        startSwapTorus(i, j, i1, j1, mode) {
            const d0 = this.allSquares[i];
            const d1 = this.allSquares[j];
            const t0 = this.allSquares[i1];
            const t1 = this.allSquares[j1];
            t0.t = { n: d1.t.n, s: d1.t.s, state: { flip: d1.t.state.flip, rotate: d1.t.state.rotate }, index: d1.t.index, prev: undefined };
            t1.t = { n: d0.t.n, s: d0.t.s, state: { flip: d0.t.state.flip, rotate: d0.t.state.rotate }, index: d0.t.index, prev: undefined };
            // ポリモーフィズム(笑)
            if (this instanceof UltimateSlide.GameTriangle) {
                if (this.main.elems.rotate.checked || this.main.elems.flip.checked) {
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
        simpleApplyReplay(instant, backward = false) {
            const data = this.replayList[this.replayIndex];
            if (data.torus !== undefined) {
                this.startSwapTorus(data.i, data.j, data.torus.i, data.torus.j, data.mode);
            }
            else {
                this.torusMoving = false;
                this.startSwap(data, instant);
            }
        }
        calcRotations(line, indexC, indexV) {
            const p1 = this.allSquares[line[indexC]].position;
            const p2 = this.allSquares[line[indexV]].position;
            const v1 = UltimateSlide.Vector.sub(p2, p1);
            const v0 = UltimateSlide.Vector.sub(this.mousePos, p1);
            let nextRotation = UltimateSlide.Vector.cross(v1, v0) > 0;
            if (Math.abs(indexC - indexV) % 2 === 1) {
                nextRotation = !nextRotation;
            }
            return nextRotation;
        }
        move(line, indexC, indexV, torus) {
            if (Math.abs(indexV - indexC) === 1 || !torus) {
                let nextRotation = this.calcRotations(line, indexC, indexV);
                if (indexV > indexC) {
                    for (let i = indexV; i > indexC; i--) {
                        this.swapSingle({ i: line[i], j: line[i - 1], mode: this.makeSwapMode(nextRotation) });
                        nextRotation = !nextRotation;
                    }
                }
                else {
                    for (let i = indexV; i < indexC; i++) {
                        this.swapSingle({ i: line[i], j: line[i + 1], mode: this.makeSwapMode(nextRotation) });
                        nextRotation = !nextRotation;
                    }
                }
                this.torusMoving = false;
                return true;
            }
            else if (torus) {
                if (indexV == 1 && indexC == line.length - 2 || indexV == line.length - 2 && indexC == 1) {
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
        getVacantIndex() {
            for (const square of this.fieldSquares) {
                if (square.t.n === this.vacantTileNumber) {
                    return square.index;
                }
            }
            return -1;
        }
        updateTable() {
            let tts = 0;
            for (let i = 0; i < this.fieldSquares.length; i++) {
                const d0 = this.fieldSquares[i];
                for (const th of [this.tableHeadsH[i], this.tableHeadsV[i]]) {
                    UltimateSlide.Dom.setText(th, d0.t.n);
                    if (d0.t.prev !== undefined) {
                        th.className = "moving";
                    }
                    else if (d0.t.n == d0.n) {
                        th.className = "correct";
                    }
                    else if (d0.t.n == this.vacantTileNumber) {
                        th.className = "blank";
                    }
                    else {
                        th.className = "";
                    }
                    if (d0.t.n == this.vacantTileNumber) {
                        UltimateSlide.Dom.setText(this.main.elems.x, d0.ix);
                        UltimateSlide.Dom.setText(this.main.elems.y, d0.iy);
                        UltimateSlide.Dom.setText(this.main.elems.xy, d0.ix + d0.iy);
                    }
                }
                const l = this.table[i];
                for (let j = 0; j < this.fieldSquares.length; j++) {
                    const td = l[j];
                    const d1 = this.fieldSquares[j];
                    if (i != j) {
                        if ((d0.t.n < d1.t.n) == (i < j)) {
                            UltimateSlide.Dom.setText(td, "");
                        }
                        else {
                            UltimateSlide.Dom.setText(td, "×");
                            if (i < j) {
                                tts++;
                            }
                        }
                    }
                    if (d0.t.prev !== undefined || d1.t.prev !== undefined) {
                        UltimateSlide.Dom.appendClass(td, "moving");
                    }
                    else {
                        UltimateSlide.Dom.removeClass(td, "moving");
                    }
                }
            }
            if (this.moving()) {
                UltimateSlide.Dom.setText(this.main.elems.tts, "算出中");
            }
            else {
                UltimateSlide.Dom.setText(this.main.elems.tts, tts.toString());
            }
        }
        isIn(s, p) {
            return UltimateSlide.Vector.distance(s.position, p) < this.radius * 1.5;
        }
        makeSquare(square, ix, iy, px, py, color, textData = null) {
            const index = this.allSquares.length;
            const n = square ? this.fieldSquares.length + 1 : -1;
            const text = textData !== null ? textData.value : (square ? n.toString() : "");
            const position = UltimateSlide.Vector.construct(px, py);
            const textOffset = textData !== null ? UltimateSlide.Vector.sub(textData.center, position) : UltimateSlide.Vector.construct(0, 0);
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
                t: { n: n, s: text, state: { flip: false, rotate: 0 }, index: this.fieldSquares.length, prev: undefined },
            };
            if (square) {
                this.fieldSquares.push(d);
            }
            this.allSquares.push(d);
        }
        addLine(line) {
            while (line.length >= 2 && !this.allSquares[line[1]].square) {
                line.shift();
            }
            while (line.length >= 2 && !this.allSquares[line[line.length - 2]].square) {
                line.pop();
            }
            if (line.length > 1) {
                for (let i = 0; i < line.length - 1; i++) {
                    const i1 = line[i];
                    const i2 = line[i + 1];
                    if (this.allSquares[i1].square && this.allSquares[i2].square) {
                        const s1 = this.neighborTable.get(i1);
                        const s2 = this.neighborTable.get(i2);
                        if (s1 !== undefined) {
                            s1.add(i2);
                        }
                        else {
                            this.neighborTable.set(i1, new Set([i2]));
                        }
                        if (s2 !== undefined) {
                            s2.add(i1);
                        }
                        else {
                            this.neighborTable.set(i2, new Set([i1]));
                        }
                    }
                }
                for (const i of line) {
                    if (this.allSquares[i].square) {
                        this.lines.push(line);
                        return;
                    }
                }
            }
        }
        replayReset() {
            this.replayStart = this.fieldSquares.map((s) => { return { n: s.t.index + 1, rotate: s.t.state.rotate, flip: s.t.state.flip }; });
            this.replayList.length = 0;
            this.replayIndex = 0;
            this.updateReplayButtons();
        }
        addReplayData(data) {
            this.replayList[this.replayIndex] = data;
            this.replayIndex++;
            this.replayList.length = this.replayIndex;
            this.updateReplayButtons();
        }
        updateReplayButtons() {
            if (this.replayIndex > 0) {
                this.main.elems.replay_first.disabled = false;
                this.main.elems.replay_prev.disabled = false;
                this.main.elems.replay_playback.disabled = false;
            }
            else {
                this.main.elems.replay_first.disabled = true;
                this.main.elems.replay_prev.disabled = true;
                this.main.elems.replay_playback.disabled = true;
            }
            if (this.replayIndex < this.replayList.length) {
                this.main.elems.replay_next.disabled = false;
                this.main.elems.replay_last.disabled = false;
                this.main.elems.replay_play.disabled = false;
            }
            else {
                this.main.elems.replay_next.disabled = true;
                this.main.elems.replay_last.disabled = true;
                this.main.elems.replay_play.disabled = true;
            }
            if (this.replayPlaying === "stop") {
                this.main.elems.replay_stop.disabled = true;
            }
            else if (this.replayPlaying === "play") {
                this.main.elems.replay_stop.disabled = false;
                this.main.elems.replay_play.disabled = true;
            }
            else {
                this.main.elems.replay_stop.disabled = false;
                this.main.elems.replay_playback.disabled = true;
            }
            UltimateSlide.Dom.setText(this.main.elems.replay_index, this.replayIndex.toString());
            UltimateSlide.Dom.setText(this.main.elems.replay_length1, this.replayList.length.toString());
            UltimateSlide.Dom.setText(this.main.elems.replay_length2, this.replayIndex.toString());
        }
        replayFirst() {
            if (!this.moving()) {
                while (this.replayIndex > 0) {
                    this.replayIndex--;
                    this.simpleApplyReplay(true, false);
                }
                this.updateReplayButtons();
            }
        }
        replayPrev() {
            if (!this.moving() && this.replayIndex > 0) {
                this.replayIndex--;
                this.simpleApplyReplay(false, false);
                this.updateReplayButtons();
                return true;
            }
            else {
                return false;
            }
        }
        replayNext() {
            if (!this.moving() && this.replayIndex < this.replayList.length) {
                this.simpleApplyReplay(false);
                this.replayIndex++;
                this.updateReplayButtons();
                return true;
            }
            else {
                return false;
            }
        }
        replayLast() {
            if (!this.moving()) {
                while (this.replayIndex < this.replayList.length) {
                    this.simpleApplyReplay(true);
                    this.replayIndex++;
                }
                this.updateReplayButtons();
            }
        }
        replayStop() {
            if (this.replayPlaying !== "stop") {
                this.replayPlaying = "stop";
                this.updateReplayButtons();
            }
        }
        replayPlayback() {
            if (this.replayPlaying !== "playback") {
                if (this.moving()) {
                    this.replayPlaying = "playback";
                }
                else if (this.replayPrev()) {
                    this.replayPlaying = "playback";
                    this.updateReplayButtons();
                }
            }
        }
        replayPlay() {
            if (this.replayPlaying !== "play") {
                if (this.moving()) {
                    this.replayPlaying = "play";
                }
                else if (this.replayNext()) {
                    this.replayPlaying = "play";
                    this.updateReplayButtons();
                }
            }
        }
        replayToJSON() {
            const tiles = [];
            const rotations = [];
            const flips = [];
            let flipRotate = false;
            for (const entry of this.replayStart) {
                tiles.push(entry.n);
                rotations.push(entry.rotate);
                flips.push(entry.flip);
                if (entry.rotate !== 0 || entry.flip) {
                    flipRotate = true;
                }
            }
            const log = [];
            for (const entry of this.replayList) {
                if (entry.mode !== "slide") {
                    log.push([this.allSquares[entry.i].n, this.allSquares[entry.j].n, entry.mode]);
                }
                else {
                    log.push([this.allSquares[entry.i].n, this.allSquares[entry.j].n]);
                }
            }
            let result;
            if (flipRotate) {
                result = { game: this.getShapeAndSize(), tiles, rotations, flips, log };
            }
            else {
                result = { game: this.getShapeAndSize(), tiles, log };
            }
            if (this.double) {
                result.double = true;
            }
            return result;
        }
    }
    UltimateSlide.Game = Game;
    class Main {
        setSelectedOption(select, value) {
            const options = select.getElementsByTagName("option");
            for (let i = 0; i < options.length; i++) {
                const option = options[i];
                if (option instanceof HTMLOptionElement && option.value === value) {
                    option.selected = true;
                    return true;
                }
            }
            return false;
        }
        constructor() {
            this.canvas = UltimateSlide.Dom.getCanvas("canvas");
            this.elems = UltimateSlide.Dom.
                collect(HTMLInputElement, "reset", "show16", "only16", "noshow", "shuffle", "solvable", "unsolvable", "random", "anarchy", "torus", "double", "slide", "rotate", "flip", "swap", "single", "group", "show_connections", "load_another", "svg_filename", "replay_reset", "replay_save", "replay_play", "replay_playback", "replay_stop", "replay_load", "replay_first", "replay_prev", "replay_next", "replay_last", "replay_filename").
                collect(HTMLSelectElement, "speed", "width", "height", "shape", "japan_area").
                collect(HTMLElement, "table", "tts", "x", "y", "xy", "span16_1", "span16_2", "span14", "game_toggle_menu", "game_top", "game_info", "game_toggle_table", "game_info_frame_menu", "game_info_frame_table", "menu_double_tiles", "replay_index", "replay_length1", "replay_length2", "game_toggle_replay").table;
            this.styles = getStyleTable("color_vacant_back", "color_vacant_front", "color_cursor_back", "color_cursor_front", "color_correct_back", "color_correct_front", "color_tile_back", "color_tile_front", "color_text", "color_back1", "color_back2", "color_back3", "color_back4", "color_back5");
            this.backColors = [this.styles.color_back1, this.styles.color_back2, this.styles.color_back3, this.styles.color_back4];
            this.context = this.canvas.context;
            this.showError = UltimateSlide.initializeErrorPanel();
            this.svgData = new Map();
            this.width = 4;
            this.height = 4;
            this.size = 30;
            this.marginH = 0;
            this.marginV = 0;
            this.svgCache = undefined;
            this.making = false;
            this.makeNewPuzzle = () => __awaiter(this, void 0, void 0, function* () {
                yield this.replaceGame(() => __awaiter(this, void 0, void 0, function* () {
                    if (this.elems.shape.value === "svg") {
                        if (this.svgCache === undefined) {
                            if (!(yield this.loadSVG())) {
                                return undefined;
                            }
                        }
                        if (this.svgCache !== undefined) {
                            return new UltimateSlide.GameSVG(this, { filename: this.svgCache.filename, source: this.svgCache.source }, this.svgCache.data, "#svg", 1, true);
                        }
                        else {
                            return undefined;
                        }
                    }
                    else {
                        return yield this.createNewPuzzle(this.elems.shape.value, this.elems.width.value, this.elems.height.value, this.elems.japan_area.value, this.elems.double.checked);
                    }
                }));
            });
            this.loadAnotherSVG = () => __awaiter(this, void 0, void 0, function* () {
                if (yield this.loadSVG()) {
                    if (this.svgCache !== undefined) {
                        this.game = new UltimateSlide.GameSVG(this, { filename: this.svgCache.filename, source: this.svgCache.source }, this.svgCache.data, "#svg");
                        this.game.shuffle(this.elems.shuffle.checked);
                        this.game.replayReset();
                        UltimateSlide.Dom.setText(this.elems.span16_1, this.game.vacantTileText);
                        UltimateSlide.Dom.setText(this.elems.span16_2, this.game.vacantTileText);
                        UltimateSlide.Dom.setText(this.elems.span14, (this.game.fieldSquares.length - 2).toString());
                        this.game.updateTable();
                    }
                }
            });
            this.replaySave = () => {
                const json = this.game.replayToJSON();
                const blob = new Blob([JSON.stringify(json)], { type: "text/json" });
                const url = URL.createObjectURL(blob);
                const filename = this.elems.replay_filename.value !== "" ? this.elems.replay_filename.value : "replay.json";
                const a = UltimateSlide.Dom.elem("a", { href: url, download: filename, style: { display: "none" } });
                UltimateSlide.Dom.append(document.body, a);
                a.click();
                UltimateSlide.Dom.remove(a);
            };
            this.replayLoad = () => __awaiter(this, void 0, void 0, function* () {
                try {
                    const json = yield UltimateSlide.loadFile();
                    if (json !== false) {
                        const data = JSON.parse(json.content);
                        this.checkAndLoadReplayLog(data);
                        //					await this.makeNewPuzzle();
                    }
                }
                catch (e) {
                    this.showError(e.toString());
                }
            });
            this.elems.reset.disabled = true;
            const hash = window.location.hash;
            if (hash.length > 0) {
                const args = hash.substring(1).split("-");
                if (args.length > 0) {
                    let optionCount = 1;
                    const shape = args[0];
                    if (!this.setSelectedOption(this.elems.shape, shape)) {
                        this.showError("未対応のパズルがURLで指定されていましたので無視しました");
                    }
                    else {
                        if (args.length > 1) {
                            if (shape === "japan") {
                                if (!this.setSelectedOption(this.elems.japan_area, args[1])) {
                                    this.showError("未対応の日本の地方名がURLで指定されていましたので無視しました");
                                }
                                optionCount = 2;
                            }
                            else if (shape === "square") {
                                const size = args[1].split("x");
                                if (size.length !== 2) {
                                    this.showError("正しくないフォーマットのサイズがURLで指定されていましたので無視しました");
                                }
                                else {
                                    if (!this.setSelectedOption(this.elems.width, size[0])) {
                                        this.showError("未対応のサイズがURLで指定されていましたので無視しました");
                                    }
                                    if (!this.setSelectedOption(this.elems.height, size[1])) {
                                        this.showError("未対応のサイズがURLで指定されていましたので無視しました");
                                    }
                                }
                                optionCount = 2;
                            }
                            else if (shape === "triangle" || shape === "hexagon") {
                                if (!this.setSelectedOption(this.elems.height, args[1])) {
                                    this.showError("未対応のサイズがURLで指定されていましたので無視しました");
                                }
                                optionCount = 2;
                            }
                        }
                    }
                    if (args.length !== optionCount) {
                        this.showError("無効な数のオプションがURLで指定されていましたので無視しました");
                    }
                }
            }
            // svgモードはロードに時間が掛かったり、初期化に失敗する恐れがあるので、空白を避けるため一旦ダミーデータで初期化しておく
            if (this.elems.shape.value !== "square" && this.elems.shape.value !== "triangle" && this.elems.shape.value !== "hexagon") {
                this.setGame(new UltimateSlide.GameSVG(this, { filename: "dummy.svg", source: Main.DummySVGSource }, Main.DummySVGData, "#svg", 1, true), false);
                this.elems.svg_filename.value = "dummy.svg";
            }
            // SVGデータのロードを仕込んでおく
            for (const name of ["manji_tsunagi", "manji_tsunagi_skewed", "spectre", "pentagon", "japan"]) {
                try {
                    this.svgData.set(name, this.readSVGData(Lib.waitForGet(`${name}.svg`)));
                }
                catch (e) {
                    this.showError(`ダウンロードエラー: ${e.message}`);
                }
            }
            UltimateSlide.Dom.addEventListener(this.elems.shape, "change", () => {
                this.makeNewPuzzle();
            });
            UltimateSlide.Dom.addEventListener(this.elems.japan_area, "change", () => {
                this.makeNewPuzzle();
            });
            UltimateSlide.Dom.addEventListener(this.canvas.canvas, "pointermove", (event) => this.game.pointermove(event));
            UltimateSlide.Dom.addEventListener(this.canvas.canvas, "pointerout", () => this.game.pointerout());
            UltimateSlide.Dom.addEventListener(this.canvas.canvas, "pointerup", () => this.game.click());
            UltimateSlide.Dom.addEventListener(this.elems.reset, "click", this.makeNewPuzzle);
            UltimateSlide.Dom.addEventListener(this.elems.load_another, "click", this.loadAnotherSVG);
            UltimateSlide.Dom.addEventListener(this.elems.replay_reset, "click", () => this.game.replayReset());
            UltimateSlide.Dom.addEventListener(this.elems.replay_save, "click", this.replaySave);
            UltimateSlide.Dom.addEventListener(this.elems.replay_load, "click", this.replayLoad);
            UltimateSlide.Dom.addEventListener(this.elems.replay_play, "click", () => this.game.replayPlay());
            UltimateSlide.Dom.addEventListener(this.elems.replay_playback, "click", () => this.game.replayPlayback());
            UltimateSlide.Dom.addEventListener(this.elems.replay_stop, "click", () => this.game.replayStop());
            UltimateSlide.Dom.addEventListener(this.elems.replay_first, "click", () => this.game.replayFirst());
            UltimateSlide.Dom.addEventListener(this.elems.replay_prev, "click", () => this.game.replayPrev());
            UltimateSlide.Dom.addEventListener(this.elems.replay_next, "click", () => this.game.replayNext());
            UltimateSlide.Dom.addEventListener(this.elems.replay_last, "click", () => this.game.replayLast());
            UltimateSlide.Dom.addEventListener(this.elems.game_toggle_menu, "click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                if (UltimateSlide.Dom.hasClass(this.elems.game_top, "hide_make_menu")) {
                    UltimateSlide.Dom.removeClass(this.elems.game_top, "hide_make_menu");
                }
                else {
                    UltimateSlide.Dom.appendClass(this.elems.game_top, "hide_make_menu");
                }
                this.game.draw();
            });
            UltimateSlide.Dom.addEventListener(this.elems.game_toggle_replay, "click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                if (UltimateSlide.Dom.hasClass(this.elems.game_top, "hide_menu_replay")) {
                    UltimateSlide.Dom.removeClass(this.elems.game_top, "hide_menu_replay");
                }
                else {
                    UltimateSlide.Dom.appendClass(this.elems.game_top, "hide_menu_replay");
                }
                this.game.draw();
            });
            UltimateSlide.Dom.addEventListener(this.elems.game_toggle_table, "click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                UltimateSlide.Dom.remove(this.elems.game_info);
                if (UltimateSlide.Dom.hasClass(this.elems.game_top, "show_table")) {
                    UltimateSlide.Dom.removeClass(this.elems.game_top, "show_table");
                    UltimateSlide.Dom.append(this.elems.game_info_frame_menu, this.elems.game_info);
                }
                else {
                    UltimateSlide.Dom.appendClass(this.elems.game_top, "show_table");
                    UltimateSlide.Dom.append(this.elems.game_info_frame_table, this.elems.game_info);
                }
                this.game.draw();
            });
            UltimateSlide.Dom.addEventListener(this.elems.swap, "change", () => { this.game.selectedForSwap = null; });
            if (this.elems.shape.value !== "svg") {
                this.makeNewPuzzle();
            }
            setInterval(() => this.game.draw(), 33);
            this.elems.reset.disabled = false;
        }
        setClass(className, flag) {
            if (flag) {
                UltimateSlide.Dom.appendClass(this.elems.game_top, className);
            }
            else {
                UltimateSlide.Dom.removeClass(this.elems.game_top, className);
            }
        }
        setGame(game, shuffle) {
            if (game.hash === "") {
                window.history.pushState(null, '', window.location.href.split('#')[0]);
            }
            else {
                window.location.hash = game.hash;
            }
            this.game = game;
            this.game.shuffle(shuffle);
            this.game.replayReset();
            UltimateSlide.Dom.setText(this.elems.span16_1, this.game.vacantTileText);
            UltimateSlide.Dom.setText(this.elems.span16_2, this.game.vacantTileText);
            UltimateSlide.Dom.setText(this.elems.span14, (this.game.fieldSquares.length - 2).toString());
            this.game.updateTable();
            this.updateMenu();
        }
        updateMenu() {
            this.setClass("hide_menu_size", !this.game.spec.menu_size);
            this.setClass("hide_menu_width_height", !this.game.spec.menu_width_height);
            this.setClass("hide_menu_japan_area", !this.game.spec.menu_japan_area);
            this.setClass("hide_menu_load_another", !this.game.spec.menu_load_another);
            this.setClass("hide_menu_double_tiles", !this.game.spec.menu_double_tiles);
            this.setClass("hide_menu_random_extra", !this.game.spec.menu_random_extra);
            if (!this.game.spec.menu_random_extra) {
                if (this.elems.unsolvable.checked || this.elems.anarchy.checked) {
                    this.elems.solvable.checked = true;
                }
            }
            this.elems.shape.disabled = false;
            this.elems.japan_area.disabled = false;
            this.elems.reset.disabled = false;
            if (this.game.spec.use_special_move_mode) {
                UltimateSlide.Dom.removeClass(this.elems.game_top, "hide_special_move_mode");
            }
            else {
                UltimateSlide.Dom.appendClass(this.elems.game_top, "hide_special_move_mode");
                if (this.elems.rotate.checked) {
                    this.elems.slide.checked = true;
                }
            }
            if (UltimateSlide.Dom.hasClass(this.elems.game_top, "show_table")) {
                UltimateSlide.Dom.removeClass(this.elems.game_top, "show_table");
                UltimateSlide.Dom.remove(this.elems.game_info);
                UltimateSlide.Dom.append(this.elems.game_info_frame_menu, this.elems.game_info);
            }
        }
        readSVGData(svg) {
            return __awaiter(this, void 0, void 0, function* () {
                return UltimateSlide.readSVGData(yield svg);
            });
        }
        replaceGame(func) {
            return __awaiter(this, void 0, void 0, function* () {
                if (this.making) {
                    return;
                }
                this.making = true;
                this.elems.shape.disabled = true;
                this.elems.japan_area.disabled = true;
                this.elems.reset.disabled = true;
                this.elems.load_another.disabled = true;
                let newGame = undefined;
                try {
                    newGame = yield func();
                }
                finally {
                    let shuffle = this.elems.shuffle.checked;
                    if (newGame === undefined) {
                        newGame = new UltimateSlide.GameSVG(this, { filename: "dummy.svg", source: Main.DummySVGSource }, Main.DummySVGData, "#svg", 1, true);
                        shuffle = false;
                    }
                    this.setGame(newGame, shuffle);
                    this.elems.shape.disabled = false;
                    this.elems.japan_area.disabled = false;
                    this.elems.reset.disabled = false;
                    this.elems.load_another.disabled = false;
                    this.making = false;
                }
            });
        }
        createNewPuzzle(shape, width, height, japan_area, double) {
            return __awaiter(this, void 0, void 0, function* () {
                let newGame;
                if (shape === "triangle") {
                    newGame = new UltimateSlide.GameTriangle(this, parseInt(height), double);
                }
                else if (shape === "square") {
                    newGame = new UltimateSlide.GameSquare(this, parseInt(width), parseInt(height), double);
                }
                else if (shape === "hexagon") {
                    newGame = new UltimateSlide.GameHexagon(this, parseInt(height), double);
                }
                else {
                    const loader = this.svgData.get(shape);
                    if (loader !== null && loader !== undefined) {
                        const data = yield loader;
                        if (typeof (data) === "string") {
                            this.showError("内部エラー: データが見つかりません");
                            return undefined;
                        }
                        else {
                            if (shape === "japan") {
                                newGame = new UltimateSlide.GameJapan(this, data, japan_area);
                            }
                            else {
                                newGame = new UltimateSlide.GameSVG(this, { name: shape }, data, `#${shape}`);
                            }
                        }
                    }
                    else {
                        this.showError("内部エラー: データが見つかりません");
                        return undefined;
                    }
                }
                return newGame;
            });
        }
        loadSVG() {
            return __awaiter(this, void 0, void 0, function* () {
                try {
                    const svg = yield UltimateSlide.loadFile();
                    if (svg !== false) {
                        this.elems.svg_filename.value = svg.filename;
                        const data = UltimateSlide.readSVGData(svg.content);
                        if (typeof (data) === "string") {
                            this.showError(data);
                        }
                        else {
                            this.svgCache = { filename: svg.filename, source: svg.content, data };
                            return true;
                        }
                    }
                }
                catch (e) {
                    this.showError(e.toString());
                }
                return false;
            });
        }
        ;
        tryGetValue(data, name) {
            if (name in data) {
                return data[name];
            }
            else {
                return undefined;
            }
        }
        getValue(data, name, errors) {
            if (name in data) {
                return data[name];
            }
            else {
                errors.push(`"${name}"のキーが見つかりません`);
                return undefined;
            }
        }
        getArray(data, name, errors) {
            const array = this.getValue(data, name, errors);
            if (array !== null && array !== undefined && Array.isArray(array)) {
                return array;
            }
            else {
                return undefined;
            }
        }
        getString(data, name, errors) {
            const value = this.getValue(data, name, errors);
            if (value === undefined) {
                return undefined;
            }
            else if (typeof (value) === "string") {
                return value;
            }
            else {
                errors.push(`"${name}"の値が不正です。文字列である必要があります`);
                return undefined;
            }
        }
        getInteger(data, name, errors) {
            const value = this.getNumber(data, name, errors);
            if (Number.isInteger(value)) {
                return value;
            }
            else {
                return undefined;
            }
        }
        getNumber(data, name, errors) {
            const value = this.getValue(data, name, errors);
            if (value === undefined) {
                return undefined;
            }
            else if (typeof (value) === "number") {
                return value;
            }
            else {
                errors.push(`"${name}"の値が不正です。数値である必要があります`);
                return undefined;
            }
        }
        checkAndSetSelectedOption(select, data, name, errors, setFunctions) {
            const value = this.getString(data, name, errors);
            if (value !== undefined) {
                const options = select.getElementsByTagName("option");
                for (let i = 0; i < options.length; i++) {
                    const option = options[i];
                    if (option instanceof HTMLOptionElement && option.value === value) {
                        setFunctions.push(() => option.selected = true);
                        return value;
                    }
                }
                errors.push(`"${name}"の値"${value}"が不正です`);
            }
            return "";
        }
        checkAndLoadReplayLog(data) {
            return __awaiter(this, void 0, void 0, function* () {
                const setFunctions = [];
                const errors = [];
                let newGame = undefined;
                if (data === null || typeof (data) !== "object") {
                    errors.push("JSONデータとして読み込めませんでした");
                }
                else {
                    let shape = this.elems.shape.value;
                    let width = this.elems.width.value;
                    let height = this.elems.height.value;
                    let japan_area = this.elems.japan_area.value;
                    let double = this.elems.double.checked;
                    let svgData = undefined;
                    const game = this.getValue(data, "game", errors);
                    if (game !== undefined) {
                        if (game !== null && typeof (game) === "object") {
                            const shapeRaw = this.getString(game, "shape", errors);
                            if (shapeRaw === "svg") {
                                const filename = this.getString(game, "filename", errors);
                                const source = this.getString(game, "source", errors);
                                if (source !== undefined && filename !== undefined) {
                                    svgData = { source, filename };
                                }
                                else {
                                    errors.push("SVGファイルの元データが含まれていません");
                                }
                                shape = "svg";
                            }
                            else if (shapeRaw === "triangle" || shapeRaw === "square" || shapeRaw === "hexagon") {
                                if (shapeRaw === "square") {
                                    width = this.checkAndSetSelectedOption(this.elems.width, game, "width", errors, setFunctions);
                                    height = this.checkAndSetSelectedOption(this.elems.height, game, "height", errors, setFunctions);
                                }
                                else if (shapeRaw === "hexagon" || shapeRaw === "triangle") {
                                    height = this.checkAndSetSelectedOption(this.elems.height, game, "height", errors, setFunctions);
                                }
                                const d = this.tryGetValue(game, "double");
                                if (d === true || d === false || d === undefined) {
                                    double = d === undefined ? false : d;
                                    setFunctions.push(() => this.elems.double.checked = double);
                                }
                                else {
                                    errors.push(`"double"の値が不正です`);
                                }
                                shape = shapeRaw;
                            }
                            else if (shapeRaw === "pentagon" || shapeRaw === "manji_tsunagi" || shapeRaw === "manji_tsunagi_skewed" || shapeRaw === "spectre") {
                                shape = shapeRaw;
                            }
                            else if (shapeRaw === "japan") {
                                shape = "japan";
                                japan_area = this.checkAndSetSelectedOption(this.elems.japan_area, game, "area", errors, setFunctions);
                            }
                            else if (typeof (shapeRaw) === "string") {
                                errors.push(`"shape"の値として"${shapeRaw}"は対応していません`);
                            }
                            else {
                                errors.push(`"shape"の値が不正です`);
                            }
                        }
                        else {
                            errors.push("\"game\"の値が不正です");
                        }
                        if (errors.length === 0) {
                            const tiles = this.getArray(data, "tiles", errors);
                            const log = this.getArray(data, "log", errors);
                            if (tiles !== undefined && log !== undefined) {
                                if (shape === "svg") {
                                    if (svgData !== undefined) {
                                        const data = UltimateSlide.readSVGData(svgData.source);
                                        if (typeof (data) === "string") {
                                            errors.push(data);
                                        }
                                        else {
                                            newGame = new UltimateSlide.GameSVG(this, svgData, data, "#svg");
                                        }
                                    }
                                }
                                else {
                                    newGame = yield this.createNewPuzzle(shape, width, height, japan_area, double);
                                }
                                if (newGame === undefined) {
                                    errors.push("パズルを作成できませんでした");
                                }
                                else {
                                    const fields = newGame.fieldSquares;
                                    const values = [];
                                    const s = new Set();
                                    for (const v of tiles) {
                                        if (typeof (v) !== "number" || !Number.isInteger(v)) {
                                            errors.push("\"tiles\"の値に整数値以外が混ざっているようです");
                                            break;
                                        }
                                        if (s.has(v)) {
                                            errors.push(`同じタイル番号"${v}"が2回以上出現しています`);
                                            break;
                                        }
                                        if (v < 1 || v > fields.length) {
                                            errors.push(`存在しないタイルの番号"${v}"が含まれています`);
                                            break;
                                        }
                                        s.add(v);
                                        values.push(v - 1);
                                    }
                                    const rotationsRaw = this.tryGetValue(data, "rotations");
                                    const flipsRaw = this.tryGetValue(data, "flips");
                                    const rotations = [];
                                    const flips = [];
                                    if (rotationsRaw !== undefined) {
                                        if (newGame.rotationsAll === undefined) {
                                            errors.push("回転できないタイルに対して\"rotations\"の設定があります");
                                        }
                                        else if (!Array.isArray(rotationsRaw) || rotationsRaw.length !== fields.length) {
                                            errors.push("\"rotations\"の値が不正です");
                                        }
                                        else {
                                            for (const r of rotationsRaw) {
                                                if (!Number.isInteger(r)) {
                                                    errors.push("\"rotations\"の値に整数値以外が混ざっているようです");
                                                    break;
                                                }
                                                if (r < 0 || r >= newGame.rotationsAll.length) {
                                                    errors.push("\"rotations\"の値に存在しない回転方向が含まれています");
                                                    break;
                                                }
                                                rotations.push(r);
                                            }
                                        }
                                    }
                                    else {
                                        for (let i = 0; i < fields.length; i++) {
                                            rotations.push(0);
                                        }
                                    }
                                    if (flipsRaw !== undefined) {
                                        if (!Array.isArray(flipsRaw) || flipsRaw.length !== fields.length) {
                                            errors.push("\"flips\"の値が不正です");
                                        }
                                        else {
                                            for (const f of flipsRaw) {
                                                if (f !== true && f !== false) {
                                                    errors.push("\"flips\"の値にtrue、false以外が混ざっています");
                                                    break;
                                                }
                                                flips.push(f);
                                            }
                                        }
                                    }
                                    else {
                                        for (let i = 0; i < fields.length; i++) {
                                            flips.push(false);
                                        }
                                    }
                                    if (errors.length === 0) {
                                        newGame.shuffle(false);
                                        if (values.length !== fields.length) {
                                            errors.push("タイルの数が一致しません");
                                        }
                                        else {
                                            // 手抜きのO(n^2)
                                            for (const [i, v] of Lib.enumerate(values)) {
                                                for (let j = i; j < fields.length; j++) {
                                                    if (fields[j].t.index === v) {
                                                        if (i != j) {
                                                            newGame.simpleSwap(fields[i], fields[j]);
                                                        }
                                                        break;
                                                    }
                                                }
                                            }
                                            for (const [i, f] of Lib.enumerate(fields)) {
                                                f.t.state.rotate = rotations[i];
                                                f.t.state.flip = flips[i];
                                            }
                                        }
                                    }
                                    if (errors.length === 0) {
                                        newGame.replayReset();
                                    }
                                    for (const entry of log) {
                                        if (entry === null || !Array.isArray(entry) || (entry.length !== 2 && entry.length !== 3)) {
                                            errors.push("\"log\"が不正な値を含んでいます");
                                            break;
                                        }
                                        const i0 = entry[0];
                                        const j0 = entry[1];
                                        const mode = entry.length === 3 ? entry[2] : "slide";
                                        if (typeof (i0) !== "number" || typeof (j0) !== "number") {
                                            errors.push(`"log"の入れ替えるタイルの番号に不正な値が含まれています`);
                                            break;
                                        }
                                        else if (mode !== "swap" && mode !== "slide" && mode !== "flip" && mode !== "rotate_l" && mode !== "rotate_r") {
                                            errors.push(`"log"の"mode"として不正な値が含まれています`);
                                            break;
                                        }
                                        else if (i0 < 1 || i0 > newGame.fieldSquares.length || j0 < 1 || j0 > newGame.fieldSquares.length) {
                                            errors.push(`"log"に存在しないタイルの番号が含まれています`);
                                            break;
                                        }
                                        else {
                                            const i = newGame.fieldSquares[i0 - 1].index;
                                            const j = newGame.fieldSquares[j0 - 1].index;
                                            if (mode === "swap") {
                                                newGame.replayList.push({ i, j, mode });
                                            }
                                            else {
                                                let found = false;
                                                for (const line of newGame.lines) {
                                                    const indexI = line.indexOf(i);
                                                    const indexJ = line.indexOf(j);
                                                    if (indexI !== -1 && indexJ !== -1) {
                                                        if (indexI + 1 === indexJ || indexI === indexJ + 1) {
                                                            newGame.replayList.push({ i, j, mode });
                                                        }
                                                        else if (indexI === 1 && indexJ === line.length - 2) {
                                                            newGame.replayList.push({ i, j, mode, torus: { i: line[0], j: line[line.length - 1] } });
                                                        }
                                                        else if (indexI === line.length - 2 && indexJ === 1) {
                                                            newGame.replayList.push({ i, j, mode, torus: { i: line[line.length - 1], j: line[0] } });
                                                        }
                                                        found = true;
                                                        break;
                                                    }
                                                }
                                                if (!found) {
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
                if (errors.length > 0 || newGame === undefined) {
                    for (const error of errors) {
                        this.showError(error);
                    }
                }
                else {
                    for (const func of setFunctions) {
                        func();
                    }
                    newGame.updateReplayButtons();
                    this.game = newGame;
                }
            });
        }
        static initialize() {
            new Main();
        }
    }
    Main.DummySVGSource = '<svg version="1.1" width="500" height="500" xmlns="http://www.w3.org/2000/svg"><g><path d="M 100,100 100,200 200,200 200,100 Z"/><text x="150" y="150">これは</text></g><g><path d="M 200,100 200,200 300,200 300,100 Z"/><text x="250" y="150">ダミーデータ</text></g><g><path d="M 300,100 300,200 400,200 400,100 Z"/><text x="350" y="150">です。</text></g><g><path d="M 100,200 100,300 200,300 200,200 Z"/><text x="150" y="250">「別のファイルを</text></g><g><path d="M 200,200 200,300 300,300 300,200 Z"/><text x="250" y="250">読み込み」</text></g><g><path d="M 300,200 300,300 400,300 400,200 Z"/><text x="350" y="250">を押して、</text></g><g><path d="M 100,300 100,400 200,400 200,300 Z"/><text x="150" y="350">SVGファイルを</text></g><g><path d="M 200,300 200,400 300,400 300,300 Z"/><text x="250" y="350">選んで下さい</text></g><g><path d="M 300,300 300,400 400,400 400,300 Z"/><text x="350" y="350">。</text></g></svg>';
    Main.DummySVGData = {
        tiles: [
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "これは", center: UltimateSlide.Vector.construct(160, 160) }, center: UltimateSlide.Vector.construct(160, 160) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "ダミーデータ", center: UltimateSlide.Vector.construct(250, 160) }, center: UltimateSlide.Vector.construct(250, 160) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "です。", center: UltimateSlide.Vector.construct(340, 160) }, center: UltimateSlide.Vector.construct(340, 160) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "「別のファイルを", center: UltimateSlide.Vector.construct(160, 250) }, center: UltimateSlide.Vector.construct(160, 250) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "読み込む」を", center: UltimateSlide.Vector.construct(250, 250) }, center: UltimateSlide.Vector.construct(250, 250) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "クリックして", center: UltimateSlide.Vector.construct(340, 250) }, center: UltimateSlide.Vector.construct(340, 250) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "ファイルを", center: UltimateSlide.Vector.construct(160, 340) }, center: UltimateSlide.Vector.construct(160, 340) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "読み込んで下さい", center: UltimateSlide.Vector.construct(250, 340) }, center: UltimateSlide.Vector.construct(250, 340) },
            { polygon: [UltimateSlide.Vector.construct(-45, -45), UltimateSlide.Vector.construct(45, -45), UltimateSlide.Vector.construct(45, 45), UltimateSlide.Vector.construct(-45, 45)], text: { value: "。", center: UltimateSlide.Vector.construct(340, 340) }, center: UltimateSlide.Vector.construct(340, 340) },
        ],
        min: UltimateSlide.Vector.construct(100, 100),
        max: UltimateSlide.Vector.construct(400, 400),
        graph: [
            [{ index: 1, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 3, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 0, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 2, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 4, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 1, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 5, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 0, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 4, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 6, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 1, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 3, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 5, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 7, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 2, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 4, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 8, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 3, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 7, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 4, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 6, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 8, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
            [{ index: 5, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }, { index: 7, flipRotation: { scale: UltimateSlide.Vector.construct(1, 1), rotation: 0 } }],
        ],
        colors: [1, 0],
    };
    UltimateSlide.Main = Main;
    function calcPos(t) {
        if (t < 0.5) {
            return t * t * 2;
        }
        else {
            t = 1.0 - t;
            return 1.0 - t * t * 2;
        }
    }
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="./game.ts"/>
var UltimateSlide;
/// <reference path="./game.ts"/>
(function (UltimateSlide) {
    class GameSquare extends UltimateSlide.Game {
        constructor(main, width, height, double) {
            super(main, double, width === 4 && height === 4 ? "" : `#square-${width}x${height}`);
            this.width = width;
            this.height = height;
            this.rotationsValid = [0, 2];
            this.rotationsAll = [0, 1, 2, 3];
            this.edgeLengthHalf = 15;
            this.margin = UltimateSlide.Vector.construct(10, 10);
            this.shape = "square";
            this.radius = this.edgeLengthHalf * Math.sqrt(2);
            this.min = UltimateSlide.Vector.sub(UltimateSlide.Vector.construct(0, 0), this.margin);
            this.max = UltimateSlide.Vector.add(UltimateSlide.Vector.construct(this.edgeLengthHalf * 2 * this.width, this.edgeLengthHalf * 2 * this.height), this.margin);
            {
                const grid = [];
                for (let y = -1; y <= this.height; y++) {
                    const l = [];
                    const c = Math.abs((y - this.height + 1));
                    const line = [];
                    for (let x = -1; x <= this.width; x++) {
                        const isSquare = x >= 0 && x < this.width && y >= 0 && y < this.height;
                        const i = this.allSquares.length;
                        line.push(i);
                        l.push(i);
                        this.makeSquare(isSquare, x + 1, y + 1, x * this.edgeLengthHalf * 2 + this.edgeLengthHalf, y * this.edgeLengthHalf * 2 + this.edgeLengthHalf, (x + y) % 2);
                    }
                    grid.push(l);
                    if (y >= 0 && y < this.height) {
                        this.addLine(line);
                    }
                }
                {
                    for (let x = 0; x < this.width + 2; x++) {
                        const line = [];
                        for (const l of grid) {
                            line.push(l[x]);
                        }
                        this.addLine(line);
                    }
                }
            }
            this.initialize();
        }
        makePolygon(d, v, shrink) {
            const r = this.edgeLengthHalf - (shrink ? UltimateSlide.SHRINK_WIDTH / 2 : 0);
            return [
                { x: -r, y: -r },
                { x: r, y: -r },
                { x: r, y: r },
                { x: -r, y: r },
            ];
        }
        applyFlipRotate(d, p) {
            d.t.state.flip = !d.t.state.flip;
            if (d.iy === p.iy) {
                if (d.t.state.rotate === 1) {
                    d.t.state.rotate = 3;
                }
                else if (d.t.state.rotate === 3) {
                    d.t.state.rotate = 1;
                }
            }
            else {
                if (d.t.state.rotate === 0) {
                    d.t.state.rotate = 2;
                }
                else if (d.t.state.rotate === 2) {
                    d.t.state.rotate = 0;
                }
            }
        }
        fixFlipRotate(d, x, y) {
            const dx = Math.abs(x - d.ix);
            const dy = Math.abs(y - d.iy);
            if (this.main.elems.flip.checked) {
                d.t.state.flip = (dx + dy) % 2 === 1;
                d.t.state.rotate = dy % 2 === 0 ? 0 : 2;
            }
            else {
                const r = Math.random() < 0.5;
                if ((dx + dy) % 2 === 0) {
                    if (r) {
                        d.t.state.rotate = 0;
                    }
                    else {
                        d.t.state.rotate = 2;
                    }
                }
                else {
                    if (r) {
                        d.t.state.rotate = 1;
                    }
                    else {
                        d.t.state.rotate = 3;
                    }
                }
            }
        }
        getShapeAndSize() {
            return {
                shape: "square",
                width: this.width.toString(),
                height: this.height.toString(),
            };
        }
    }
    UltimateSlide.GameSquare = GameSquare;
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="./game.ts"/>
var UltimateSlide;
/// <reference path="./game.ts"/>
(function (UltimateSlide) {
    const sin60 = Math.sin(Math.PI / 3);
    const cos30 = Math.cos(Math.PI / 6);
    class GameTriangle extends UltimateSlide.Game {
        constructor(main, size, double) {
            super(main, double, size === 4 ? "#triangle" : `#triangle-${size}`);
            this.size = size;
            this.rotationsValid = [0, 2, 4];
            this.rotationsAll = [0, 1, 2, 3, 4, 5];
            this.edgeLength = 60;
            this.margin = UltimateSlide.Vector.construct(10, 10);
            this.shape = "triangle";
            this.spec.menu_width_height = false;
            const grid = [];
            this.radius = this.edgeLength * cos30 * 2 / 3;
            this.min = UltimateSlide.Vector.sub(UltimateSlide.Vector.construct(0, 0), this.margin);
            this.max = UltimateSlide.Vector.add(UltimateSlide.Vector.construct(this.edgeLength * this.size, this.edgeLength * cos30 * this.size), this.margin);
            for (let y = -1; y < this.size + 2; y++) {
                const l = [];
                const line = [];
                const w = y * 2 + 1;
                for (let x = -1; x < w + 1; x++) {
                    const isSquare = x >= 0 && x < w && y > 0 && (y < this.size || y == this.size && x != 0 && x != w - 1);
                    const i = this.allSquares.length;
                    l.push(i);
                    line.push(i);
                    this.makeSquare(isSquare, x - y + this.size, y, (x + this.size - y) * this.edgeLength / 2, (y - (x % 2 == 0 ? 1 / 3 : 2 / 3)) * this.edgeLength * sin60, x % 2);
                }
                this.addLine(line);
                grid.push(l);
            }
            if (grid.length > 2) {
                for (const dx of [1, -1]) {
                    for (let i = 0; i < grid[grid.length - 1].length; i++) {
                        let y = grid.length - 1;
                        let x = i;
                        const line = [];
                        while (true) {
                            let l = grid[y];
                            if (x >= 0 && x < l.length) {
                                const v = l[x];
                                if (v !== undefined) {
                                    line.push(v);
                                }
                            }
                            if (x % 2 == 1) {
                                x += dx;
                            }
                            else {
                                if (y == 0) {
                                    break;
                                }
                                y--;
                                x--;
                            }
                        }
                        if (line.length > 1) {
                            this.addLine(line);
                        }
                    }
                }
            }
            this.initialize();
        }
        reversed(d) {
            return (d.ix + d.iy + this.size + 1) % 2 === 1;
        }
        makePolygon(d, v, shrink) {
            const r = this.radius - (shrink ? UltimateSlide.SHRINK_WIDTH * 1.2 : 0);
            const polygon = [];
            const reversed = this.reversed(d);
            const morph = d.t.prev === undefined || this.reversed(d.t.prev.square) !== reversed || d.t.prev !== undefined && d.t.prev.mode === "slide";
            for (let i = 0; i < 6; i++) {
                let z = ((i % 2 === 0) !== reversed) ? 1.0 : 0.5;
                if (morph) {
                    z += (((i % 2 == 0) !== reversed) ? -v : v) / 2;
                }
                polygon.push({ x: r * z * Math.sin(Math.PI * i / 3), y: r * z * Math.cos(Math.PI * i / 3) });
            }
            return polygon;
        }
        calcRelativeDirection(d, t) {
            if (d.iy < t.iy) {
                return 0;
            }
            else if (d.iy > t.iy) {
                return 3;
            }
            else {
                if ((d.ix + d.iy) % 2 === 0) {
                    if (d.ix < t.ix) {
                        return 5;
                    }
                    else {
                        return 1;
                    }
                }
                else {
                    if (d.ix < t.ix) {
                        return 4;
                    }
                    else {
                        return 2;
                    }
                }
            }
        }
        applyFlipRotate(d, p) {
            d.t.state.flip = !d.t.state.flip;
            if (d.iy === p.iy) {
                if (this.reversed(d)) {
                    if (d.ix < p.ix) {
                        d.t.state.rotate = 5 - d.t.state.rotate;
                    }
                    else {
                        d.t.state.rotate = (7 - d.t.state.rotate) % 6;
                    }
                }
                else {
                    if (d.ix < p.ix) {
                        d.t.state.rotate = (7 - d.t.state.rotate) % 6;
                    }
                    else {
                        d.t.state.rotate = 5 - d.t.state.rotate;
                    }
                }
            }
            else {
                d.t.state.rotate = (9 - d.t.state.rotate) % 6;
            }
        }
        fixFlipRotate(d, x, y) {
            if (this.main.elems.flip.checked) {
                const dx = d.ix - x;
                const dy = d.iy - y;
                d.t.state.flip = Math.abs(dx) % 2 !== Math.abs(dy) % 2;
                let m = dx % 6;
                if (m < 0) {
                    m += 6;
                }
                if (Math.abs(dy) % 2 === 1) {
                    m = (m + 3) % 6;
                }
                if (Math.abs(x + y) % 2 === 0) {
                    m = (6 - m) % 6;
                }
                const r = [0, 5, 2, 3, 4, 1][m];
                d.t.state.rotate = r;
            }
            else {
                d.t.state.rotate = UltimateSlide.random(3) * 2;
                if ((d.ix + d.iy + x + y) % 2 === 1) {
                    d.t.state.rotate++;
                }
            }
        }
        getShapeAndSize() {
            return {
                shape: "triangle",
                height: this.size.toString(),
            };
        }
    }
    UltimateSlide.GameTriangle = GameTriangle;
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="./game.ts"/>
var UltimateSlide;
/// <reference path="./game.ts"/>
(function (UltimateSlide) {
    const sin60 = Math.sin(Math.PI / 3);
    const cos30 = Math.cos(Math.PI / 6);
    class GameHexagon extends UltimateSlide.Game {
        constructor(main, size, double) {
            super(main, double, size === 4 ? "#hexagon" : `#hexagon-${size}`);
            this.size = size;
            this.rotationsValid = [0, 2, 4];
            this.rotationsAll = [0, 1, 2, 3, 4, 5];
            this.edgeLength = 40;
            this.margin = UltimateSlide.Vector.construct(10, 10);
            this.shape = "hexagon";
            this.spec.menu_width_height = false;
            const grid = [];
            this.radius = this.edgeLength * cos30 * 2 / 3;
            this.min = UltimateSlide.Vector.sub(UltimateSlide.Vector.construct(0, -this.edgeLength * sin60 * 0.25 - (this.size === 1 ? this.edgeLength * 0.75 : 0)), this.margin);
            this.max = UltimateSlide.Vector.add(UltimateSlide.Vector.construct(this.edgeLength * (this.size), this.edgeLength * sin60 * (this.size + 0.25) - (this.size === 1 ? this.edgeLength : 0)), this.margin);
            for (let y = -1; y < this.size + 2; y++) {
                const l = [];
                const line = [];
                const c = Math.abs((y - this.size));
                const w = this.size + 1 - c;
                for (let x = -1; x < w + 1; x++) {
                    const isSquare = this.size == 1 ? (y === 0 && x === 0) : (x >= 0 && x < w && y > 0 && (y < this.size || y == this.size && x != 0 && x != w - 1));
                    const i = this.allSquares.length;
                    l.push(i);
                    line.push(i);
                    this.makeSquare(isSquare, x + 1, y, (x - y / 2 + (this.size + 1) / 2 - 0.5) * this.edgeLength, (y - 0.5) * this.edgeLength * sin60, (size + (x % 3) + y) % 3);
                }
                this.addLine(line);
                grid.push(l);
            }
            if (grid.length > 2) {
                for (let x = -this.size - 1; x < this.size + 2; x++) {
                    const line1 = [];
                    const line2 = [];
                    for (let y = 0; y < grid.length; y++) {
                        const l = grid[y];
                        if (x >= 0 && x < l.length) {
                            line1.push(l[x]);
                        }
                        const i = x + y;
                        if (i >= 0 && i < l.length) {
                            line2.push(l[i]);
                        }
                    }
                    if (line1.length > 1) {
                        this.addLine(line1);
                    }
                    if (line2.length > 1) {
                        this.addLine(line2);
                    }
                }
            }
            this.initialize();
        }
        makePolygon(d, v, shrink) {
            const polygon = [];
            for (let i = 0; i < 6; i++) {
                const r = this.radius - (shrink ? UltimateSlide.SHRINK_WIDTH / 1.5 : 0);
                polygon.push({ x: r * Math.sin(Math.PI * i / 3), y: r * Math.cos(Math.PI * i / 3) });
            }
            return polygon;
        }
        applyFlipRotate(d, p) {
            d.t.state.flip = !d.t.state.flip;
            if (d.iy !== p.iy) {
                if (d.ix == p.ix) {
                    d.t.state.rotate = (10 - d.t.state.rotate) % 6;
                }
                else {
                    d.t.state.rotate = (8 - d.t.state.rotate) % 6;
                }
            }
            else {
                d.t.state.rotate = (6 - d.t.state.rotate) % 6;
            }
        }
        fixFlipRotate(d, x, y) {
            if (this.main.elems.flip.checked) {
                d.t.state.flip = UltimateSlide.random(2) === 0;
            }
            d.t.state.rotate = UltimateSlide.randomPick(this.rotationsValid);
        }
        getShapeAndSize() {
            return {
                shape: "hexagon",
                height: this.size.toString(),
            };
        }
    }
    UltimateSlide.GameHexagon = GameHexagon;
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="./game.ts"/>
var UltimateSlide;
/// <reference path="./game.ts"/>
(function (UltimateSlide) {
    const sin60 = Math.sin(Math.PI / 3);
    const cos30 = Math.cos(Math.PI / 6);
    const SHRINK_WIDTH = 1;
    function normalize(x, y) {
        const d = x * x + y * y;
        if (d < 0.001) {
            return { x: 0, y: 0 };
        }
        const l = Math.sqrt(d);
        return { x: x / l, y: y / l };
    }
    class PointTable {
        constructor(margin) {
            this.margin = margin;
            this.table = new Map();
        }
        get(x, y) {
            const ix = Math.round(x / this.margin);
            const iy = Math.round(y / this.margin);
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const s = `${ix + i},${iy + j}`;
                    const r = this.table.get(s);
                    if (r !== undefined) {
                        return r;
                    }
                }
            }
            const s = `${ix},${iy}`;
            const r = { x, y, i: this.table.size };
            this.table.set(s, r);
            return r;
        }
    }
    class GameSVG extends UltimateSlide.Game {
        constructor(main, shapeData, data, hash, shrinkWidth = SHRINK_WIDTH, load_another_button = false) {
            super(main, false, hash);
            this.shapeData = shapeData;
            this.rotationsValid = [0, 2, 4];
            this.rotationsAll = [0, 1, 2, 3, 4, 5];
            this.fields = [];
            this.svgNeighborTable = [];
            this.fontStyle = "bold 10px sans-serif";
            this.margin = UltimateSlide.Vector.construct(10, 10);
            this.morphPolygonData = [];
            if ("name" in shapeData) {
                this.shape = shapeData["name"];
            }
            else {
                this.shape = "svg";
            }
            this.spec.menu_size = false;
            this.spec.menu_load_another = load_another_button;
            this.spec.use_special_move_mode = false;
            this.spec.menu_double_tiles = false;
            this.spec.menu_random_extra = false;
            this.spec.use_tts_table = false,
                this.min = UltimateSlide.Vector.sub(data.min, this.margin);
            this.max = UltimateSlide.Vector.add(data.max, this.margin);
            for (const tile of data.tiles) {
                this.fields.push({ polygon: tile.polygon, tile: UltimateSlide.shrinkPolygon(tile.polygon, shrinkWidth), center: tile.center, text: tile.text });
            }
            this.radius = 100 * cos30 * 2 / 3;
            for (const [i, field] of Lib.enumerate(this.fields)) {
                this.makeSquare(true, 0, 0, field.center.x, field.center.y, data.colors !== null ? data.colors[i] : 0, field.text);
            }
            for (const tile of this.fields) {
                this.morphPolygonData.push(UltimateSlide.calculateMorphPolygonData(tile.tile));
            }
            for (const [p1, l1] of Lib.enumerate(data.graph)) {
                const map = new Map();
                for (const n2 of l1) {
                    this.addLine([p1, n2.index]);
                    map.set(n2.index, { flipRotation: n2.flipRotation, morph: UltimateSlide.calculateMorphData(this.morphPolygonData[n2.index], this.morphPolygonData[p1]) });
                }
                this.svgNeighborTable.push(map);
            }
            this.initialize();
        }
        reversed(d) {
            return false;
        }
        makePolygon(d, v, shrink) {
            if (!shrink) {
                return this.fields[d.index].polygon;
            }
            else {
                if (d.t.prev !== undefined && v > 0 && v < 1) {
                    let neighbor = this.svgNeighborTable[d.index].get(d.t.prev.square.index);
                    if (neighbor === undefined) {
                        neighbor = { flipRotation: UltimateSlide.checkFlipRotation(this.fields[d.index].tile, this.fields[d.t.prev.square.index].tile), morph: UltimateSlide.calculateMorphData(this.morphPolygonData[d.t.prev.square.index], this.morphPolygonData[d.index]) };
                        this.svgNeighborTable[d.index].set(d.t.prev.square.index, neighbor);
                    }
                    const fr = neighbor.flipRotation;
                    const polygon = [];
                    if (fr !== null) {
                        const m = UltimateSlide.Matrix.mul(UltimateSlide.Matrix.scale(UltimateSlide.Vector.add(UltimateSlide.Vector.mul(fr.scale, v), UltimateSlide.Vector.mul(UltimateSlide.Vector.construct(1, 1), 1 - v))), UltimateSlide.Matrix.rotate(fr.rotation * v));
                        const c = Math.cos(fr.rotation * v);
                        const s = Math.sin(fr.rotation * v);
                        for (const p of this.fields[d.index].tile) {
                            polygon.push(UltimateSlide.Matrix.transform(m, p));
                        }
                    }
                    else {
                        for (const m of neighbor.morph) {
                            polygon.push(UltimateSlide.Vector.add(UltimateSlide.Vector.mul(m.point1, v), UltimateSlide.Vector.mul(m.point2, 1 - v)));
                        }
                    }
                    return polygon;
                }
                return this.fields[d.index].tile;
            }
        }
        isIn(s, pos) {
            return UltimateSlide.isIn(this.fields[s.index].polygon, UltimateSlide.Vector.sub(pos, s.position));
        }
        applyFlipRotate(d, p) {
        }
        fixFlipRotate(d, x, y) {
            const dx = x - d.ix;
            const dy = y - d.iy;
            d.t.state.flip = Math.abs(dx) % 2 !== Math.abs(dy) % 2;
            let m = dx % 6;
            if (m < 0) {
                m += 6;
            }
            if (Math.abs(dy) % 2 === 1) {
                m = (m + 3) % 6;
            }
            if (Math.abs(x + y) % 2 === 0) {
                m = (6 - m) % 6;
            }
            const r = [0, 5, 2, 3, 4, 1][m];
            d.t.state.rotate = r;
        }
        getShapeAndSize() {
            if ("name" in this.shapeData) {
                return {
                    shape: this.shapeData.name,
                };
            }
            else {
                return {
                    shape: "svg",
                    filename: this.shapeData.filename,
                    source: this.shapeData.source,
                };
            }
        }
    }
    UltimateSlide.GameSVG = GameSVG;
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="./game.ts"/>
var UltimateSlide;
/// <reference path="./game.ts"/>
(function (UltimateSlide) {
    var _a, _b, _c, _d, _e, _f, _g;
    const prefData = new Map();
    const prefDataSrc = [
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
        const all = [];
        const honshu = [];
        for (const [name, prefs] of prefDataSrc) {
            prefData.set(name, new Set(prefs));
            all.push(...prefs);
            if (honshuAreas.has(name)) {
                honshu.push(...prefs);
            }
        }
        prefData.set("full", new Set(all));
        prefData.set("honshu", new Set(honshu));
    }
    const prefDataCommon = {
        "full": (_a = prefData.get("full")) !== null && _a !== void 0 ? _a : new Set(),
        "kyushu": (_b = prefData.get("kyushu")) !== null && _b !== void 0 ? _b : new Set(),
        "honshu": (_c = prefData.get("honshu")) !== null && _c !== void 0 ? _c : new Set(),
        "kanto": (_d = prefData.get("kanto")) !== null && _d !== void 0 ? _d : new Set(),
        "shikoku": (_e = prefData.get("shikoku")) !== null && _e !== void 0 ? _e : new Set(),
        "chugoku": (_f = prefData.get("chugoku")) !== null && _f !== void 0 ? _f : new Set(),
        "kinki": (_g = prefData.get("kinki")) !== null && _g !== void 0 ? _g : new Set(),
    };
    class GameJapan extends UltimateSlide.GameSVG {
        constructor(main, data, area) {
            const prefs = prefData.get(area);
            const tiles = [];
            const indexMap = [];
            let shrinkWidth = UltimateSlide.SHRINK_WIDTH;
            for (const [i, tile] of Lib.enumerate(data.tiles)) {
                if (prefs === undefined || tile.text !== null && prefs.has(tile.text.value)) {
                    indexMap.push(tiles.length);
                    tiles.push(tile);
                }
                else {
                    indexMap.push(undefined);
                }
            }
            const graph = [];
            for (const [i1, l] of Lib.enumerate(data.graph)) {
                const j1 = indexMap[i1];
                if (j1 !== undefined) {
                    const entries = [];
                    for (const e of l) {
                        const j2 = indexMap[e.index];
                        if (j2 !== undefined) {
                            entries.push({ index: j2, flipRotation: e.flipRotation });
                        }
                    }
                    graph.push(entries);
                }
            }
            let colors;
            if (data.colors === null) {
                colors = null;
            }
            else {
                colors = [];
                for (const [i, c] of Lib.enumerate(data.colors)) {
                    const j = indexMap[i];
                    if (j !== undefined) {
                        colors.push(c);
                    }
                }
            }
            let [min, max] = UltimateSlide.calcMinMax((function* () {
                for (const tile of tiles) {
                    for (const p of tile.polygon) {
                        yield UltimateSlide.Vector.add(tile.center, p);
                    }
                }
            })());
            if (min === undefined) { // never happened
                min = UltimateSlide.Vector.construct(0, 0);
            }
            if (max === undefined) { // never happened
                max = UltimateSlide.Vector.construct(100, 100);
            }
            switch (area) {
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
            this.area = area;
            this.spec.menu_japan_area = true;
            this.spec.menu_load_another = false;
            switch (area) {
                case "full":
                    UltimateSlide.Vector.addTo(this.min, this.margin);
                    UltimateSlide.Vector.subFrom(this.max, this.margin);
                    this.min.x -= 5;
                    break;
                case "北海道":
                    this.lineWidth = 1.0;
                    this.fontStyle = "bold 15px sans-serif";
                    ;
                    break;
                case "tohoku":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "kanto":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "chubu":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "kinki":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "chugoku":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "shikoku":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "kyushu":
                    this.lineWidth = 0.5;
                    this.fontStyle = "bold 6px sans-serif";
                    ;
                    break;
                case "honshu":
                    UltimateSlide.Vector.addTo(this.min, this.margin);
                    UltimateSlide.Vector.subFrom(this.max, this.margin);
                    this.fontStyle = "bold 8px sans-serif";
                    ;
                    break;
                case "okinawa":
                    this.lineWidth = 0.1;
                    this.fontStyle = "bold 4px sans-serif";
                    ;
                    break;
            }
        }
        findPrefSquare(name) {
            for (const [i, s] of Lib.enumerate(this.fieldSquares)) {
                if (s.text === name) {
                    return i;
                }
            }
            return -1;
        }
        findPrefTile(name) {
            for (const [i, s] of Lib.enumerate(this.fieldSquares)) {
                if (s.t.s === name) {
                    return i;
                }
            }
            return -1;
        }
        shufflePrefsWithout(prefAll, exception) {
            const prefs = [];
            for (const pref of prefAll) {
                if (!exception.has(pref)) {
                    prefs.push(this.findPrefSquare(pref));
                }
            }
            for (let i = prefs.length - 1; i >= 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                if (i != j) {
                    this.simpleSwapIndex(prefs[i], prefs[j]);
                }
            }
        }
        shuffleKyushu() {
            const prefAll = [...prefDataCommon["kyushu"]];
            const vacantPref = UltimateSlide.randomPick(prefAll);
            if (vacantPref === "長崎" || vacantPref === "佐賀") {
                // 長崎か佐賀を除外する場合は、長崎、佐賀、福岡の場所は、
                // [-, 佐賀, 福岡], [佐賀, -, 福岡], [佐賀, 福岡, -]
                // [-, 長崎, 福岡], [長崎, -, 福岡], [長崎, 福岡, -]
                // のいずれかのパターンにしかなり得ない
                const indexNagasaki = this.findPrefSquare("長崎");
                const indexSaga = this.findPrefSquare("佐賀");
                const indexFukuoka = this.findPrefSquare("福岡");
                // 空欄を3つのどこに置くか
                const r = UltimateSlide.random(3);
                if (r === 0) {
                    // 空欄を長崎に置く場合
                    if (vacantPref === "佐賀") {
                        // 佐賀が除外されているならそれを動かす
                        this.simpleSwapIndex(indexNagasaki, indexSaga);
                    }
                }
                else if (r === 1) {
                    // 空欄を佐賀の所に置く場合
                    if (vacantPref === "長崎") {
                        // 長崎が除外されているならそれを動かす
                        this.simpleSwapIndex(indexNagasaki, indexSaga);
                    }
                }
                else {
                    // 空欄を福岡の所に置く場合
                    if (vacantPref === "長崎") {
                        // 長崎が除外されているなら、まずそれを佐賀の所に持ってくる
                        this.simpleSwapIndex(indexNagasaki, indexSaga);
                    }
                    // 佐賀と福岡のタイルを入れ替える
                    this.simpleSwapIndex(indexSaga, indexFukuoka);
                }
                // それ以外はランダム
                this.shufflePrefsWithout(prefAll, new Set(["佐賀", "長崎", "福岡"]));
            }
            else {
                // 長崎、佐賀以外はランダム
                this.shufflePrefsWithout(prefAll, new Set(["佐賀", "長崎"]));
            }
            return vacantPref;
        }
        shuffleKanto() {
            const prefAll = [...prefDataCommon["kanto"]];
            const vacantPref = UltimateSlide.randomPick(prefAll);
            if (vacantPref === "神奈川") {
                // 神奈川を除外する場合は、神奈川、東京の場所は、
                // [-, 東京], [東京, -]
                // のいずれかのパターンにしかなり得ない
                const indexKanagawa = this.findPrefSquare("神奈川");
                const indexTokyo = this.findPrefSquare("東京");
                // 空欄を2つのどこに置くか
                const r = UltimateSlide.random(2);
                if (r === 0) {
                    // 空欄を神奈川の所に置く場合は、何もしない
                }
                else {
                    // 空欄を東京の所に置く場合は、神奈川と東京を入れ替える
                    this.simpleSwapIndex(indexKanagawa, indexTokyo);
                }
                // それ以外はランダム
                this.shufflePrefsWithout(prefAll, new Set(["神奈川", "東京"]));
            }
            else {
                // 神奈川以外はランダム
                this.shufflePrefsWithout(prefAll, new Set(["神奈川"]));
            }
            return vacantPref;
        }
        shuffleHonshu() {
            var _a, _b, _c;
            const vacantPref = UltimateSlide.randomPick([...prefDataCommon["honshu"]]);
            // 兵庫をchugoku地方に置くか、それ以外に置くか
            const setChugoku = new Set(prefDataCommon["chugoku"]);
            const setKinki = new Set(prefDataCommon["kinki"]);
            if (setChugoku.has(vacantPref) || vacantPref === "兵庫" && UltimateSlide.random(2) === 0) {
                // 兵庫をkinkiからchugokuに移す
                setChugoku.add("兵庫");
                setKinki.delete("兵庫");
            }
            const prefChugoku = [...setChugoku]; // ?? never happen
            const prefRest = [...setKinki, ...((_a = prefData.get("chubu")) !== null && _a !== void 0 ? _a : []), ...((_b = prefData.get("kanto")) !== null && _b !== void 0 ? _b : []), ...((_c = prefData.get("tohoku")) !== null && _c !== void 0 ? _c : [])]; // ?? never happen
            const prefAll = [...prefChugoku, ...prefRest];
            // それぞれをシャッフル
            this.shufflePrefsWithout(prefChugoku, new Set());
            this.shufflePrefsWithout(prefRest, new Set());
            // 空きマスはランダム
            return vacantPref;
        }
        shuffle(shuffle) {
            if (this.fieldSquares.length === 1) {
                //				this.vacant = -1;
                this.vacantTileNumber = 0;
            }
            else {
                if (shuffle) {
                    let vacantPref;
                    if (this.main.elems.solvable.checked) {
                        if (this.area === "kyushu") {
                            vacantPref = this.shuffleKyushu();
                        }
                        else if (this.area === "kanto") {
                            vacantPref = this.shuffleKanto();
                        }
                        else if (this.area === "honshu") {
                            vacantPref = this.shuffleHonshu();
                        }
                        else if (this.area === "full") {
                            // 空きマスはランダム
                            const prefAll = [...prefDataCommon["full"]];
                            const tmpVacantPref = UltimateSlide.randomPick(prefAll);
                            if (prefDataCommon["kyushu"].has(tmpVacantPref)) {
                                vacantPref = this.shuffleKyushu();
                            }
                            else if (prefDataCommon["honshu"].has(tmpVacantPref)) {
                                vacantPref = this.shuffleHonshu();
                            }
                            else if (prefDataCommon["shikoku"].has(tmpVacantPref)) {
                                const prefsShikoku = [...prefDataCommon["shikoku"]];
                                // shikokuをシャッフル
                                this.shufflePrefsWithout(prefsShikoku, new Set());
                                vacantPref = UltimateSlide.randomPick(prefsShikoku);
                            }
                            else {
                                vacantPref = tmpVacantPref;
                            }
                        }
                        else {
                            vacantPref = this.fieldSquares[UltimateSlide.random(this.fieldSquares.length)].text;
                            if (this.main.elems.shuffle.checked) {
                                for (let i = this.fieldSquares.length - 1; i >= 0; i--) {
                                    const j = Math.floor(Math.random() * (i + 1));
                                    if (i != j) {
                                        this.simpleSwapIndex(this.fieldSquares[i].index, this.fieldSquares[j].index);
                                    }
                                }
                            }
                        }
                    }
                    else {
                        super.shuffle(shuffle);
                        vacantPref = UltimateSlide.randomPick(this.fieldSquares).text;
                    }
                    //					this.vacant = this.fieldSquares[this.findPrefTile(vacantPref)].index;
                    this.vacantTileNumber = this.fieldSquares[this.findPrefSquare(vacantPref)].n;
                    this.vacantTileText = vacantPref;
                }
            }
        }
        getShapeAndSize() {
            return {
                shape: "japan",
                area: this.area,
            };
        }
    }
    UltimateSlide.GameJapan = GameJapan;
})(UltimateSlide || (UltimateSlide = {}));
/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.svg.ts"/>
/// <reference path="../mylib/mylib.promise.ts"/>
/// <reference path="./game_geometry.ts"/>
/// <reference path="./game.ts"/>
/// <reference path="./game_square.ts"/>
/// <reference path="./game_triangle.ts"/>
/// <reference path="./game_hexagon.ts"/>
/// <reference path="./game_svg.ts"/>
/// <reference path="./game_japan.ts"/>
var UltimateSlide;
/// <reference path="../mylib/mylib.ts"/>
/// <reference path="../mylib/mylib.dom.ts"/>
/// <reference path="../mylib/mylib.svg.ts"/>
/// <reference path="../mylib/mylib.promise.ts"/>
/// <reference path="./game_geometry.ts"/>
/// <reference path="./game.ts"/>
/// <reference path="./game_square.ts"/>
/// <reference path="./game_triangle.ts"/>
/// <reference path="./game_hexagon.ts"/>
/// <reference path="./game_svg.ts"/>
/// <reference path="./game_japan.ts"/>
(function (UltimateSlide) {
    Lib.executeOnDomLoad(UltimateSlide.Main.initialize);
})(UltimateSlide || (UltimateSlide = {}));
