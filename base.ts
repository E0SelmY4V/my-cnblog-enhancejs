export function panic(reason = '未知'): never {
	reason = '假设错误：' + reason;
	const box = document.createElement('div');
	box.innerHTML = reason;
	box.className = 'panic-box';
	document.head.appendChild(box);
	throw new Error(reason);
}

export type HTMLTagName = keyof HTMLElementTagNameMap;

export function sel<N extends HTMLTagName>(query: string, typeNames: N | readonly N[] | Set<N>): Generator<HTMLElementTagNameMap[N], void, unknown>;
export function sel(query: string): Generator<HTMLElement, void, unknown>;
export function* sel(query: string, typeNames?: HTMLTagName | readonly HTMLTagName[] | Set<HTMLTagName>) {
	const r = document.querySelectorAll(query);
	if (r.length === 0) console.warn(`没有元素被 ${query} 选中`);
	if (!typeNames) {
		yield* r;
		return;
	}
	if (!(typeNames instanceof Set)) typeNames = new Set(typeof typeNames === 'string' ? [typeNames] : typeNames);
	let flag = false;
	for (const e of r) {
		flag = true;
		const tag = e.tagName.toLowerCase() as HTMLTagName;
		if (!typeNames.has(tag)) panic(`${query} 会导致出现一个 ${tag} 元素，不在所假设的 [${typeNames.values().toArray().join()}] 中`);
		yield e;
	}
	if (flag) console.warn(`没有 ${typeNames} 类型的元素被 ${query} 选中`);
}

export function gid<N extends HTMLTagName>(id: string, typeName: N, maybe?: false): HTMLElementTagNameMap[N];
export function gid<N extends HTMLTagName>(id: string, typeName: N, maybe: true): HTMLElementTagNameMap[N] | null;
export function gid<N extends HTMLTagName>(id: string, typeName: N, maybe = false) {
	const e = document.getElementById(id);
	if (!e) return maybe ? null : panic(`不存在 id=${id} 的元素`);
	const tag = e.tagName.toLowerCase();
	if (tag !== typeName) panic(`元素 id=${id} 不是 ${typeName} 而是 ${tag}`);
	return e;
}

const onloads: (() => void)[] = [];
export function registerOnload(fn: () => void) {
	onloads.push(fn);
}
window.onload = () => {
	onloads.forEach(fn => fn());
};

declare global {
	function tailRun(): void;
}
const onTails: (() => void)[] = [];
export function registerOnTail(fn: () => void) {
	onTails.push(fn);
}
window.tailRun = () => {
	onTails.forEach(fn => fn());
};

export function replaceOuter(box: HTMLElement, replaced: HTMLElement) {
	box.append(...replaced.childNodes);
	replaced.remove();
}

export function getTrueSize(e: HTMLElement) {
	if (!e.getBoundingClientRect) return { x: 0, y: 0 };
	const cs = getComputedStyle(e);
	const { width, height } = e.getBoundingClientRect();
	return {
		x: width
			+ parseFloat(cs.marginLeft)
			+ parseFloat(cs.marginRight),
		y: height
			+ parseFloat(cs.marginTop)
			+ parseFloat(cs.marginBottom),
	};
}

export function observeVisible(
	e: HTMLElement,
	callback: (isIntersecting: boolean) => void,
	options: IntersectionObserverInit = {},
) {
	const observer = new IntersectionObserver(
		entries => {
			for (const entry of entries) {
				callback(entry.isIntersecting);
			}
		},
		{
			root: null,        // null 表示浏览器视口
			rootMargin: '0px', // 可扩展视口范围,如 '50px' 提前触发
			threshold: 0,      // 0 表示只要有 1px 进入就算可见
			...options,
		},
	);

	observer.observe(e);
	return observer;
}
