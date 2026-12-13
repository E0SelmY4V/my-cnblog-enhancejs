import { panic, replaceOuter, sel } from './base';
import { parse, SyntaxError } from './dist/magic-quote-parser';

export interface Call {
	readonly tag: string;
	readonly args: readonly string[];
}

export type MagicQuoteExpr = readonly Call[];

export function handleMagicQuote() {
	const quotes = Array.from(sel('#cnblogs_post_body blockquote p:first-child'))
		.filter(({ innerHTML }) => !innerHTML.includes('\n') && innerHTML.endsWith(')'))
		.flatMap(signNode => {
			try {
				const r = [{
					expr: parse(signNode.innerHTML),
					node: signNode.parentElement ?? panic(),
				}];
				signNode.remove();
				return r;
			} catch (e) {
				if (e instanceof SyntaxError) {
					console.error(e.format([{ source: 'innerHTML', text: signNode.innerHTML }]));
				}
				return [];
			}
		});
	for (const marker of markerSet) {
		marker(quotes);
	}
	for (const { node, expr } of quotes) {
		expr.reduceRight(
			(nodeNow, { tag, args }) => (
				handlerMap[tag] ?? panic(`使用了一个不存在的特殊引用 ${tag} 以 $${args}`)
			)(nodeNow, args, node),
			node,
		);
		replaceOuter(node.parentElement ?? panic(`在调用中丢失了原特殊引用节点`), node);
	}
}

export type Handler = (node: HTMLElement, args: readonly string[], nodeOri: HTMLElement) => HTMLElement;
const handlerMap: Record<string, Handler> = Object.create(null);
export function registerMagicQuote(tag: string, handler: Handler) {
	handlerMap[tag] = handler;
}

export interface Quote {
	readonly expr: MagicQuoteExpr;
	readonly node: HTMLElement;
}
export type Quotes = readonly Quote[];
export type Marker = (quotes: Quotes) => void;
const markerSet = new Set<Marker>();
export function registerMagicQuoteMarker(marker: Marker) {
	markerSet.add(marker);
}

export interface GroupInfo extends Quote {
	readonly args: readonly string[];
}
export function getSiblingGroup(
	tag: string,
	quotes: Quotes,
	isSame: (argsLast: readonly string[], argsNow: readonly string[]) => boolean,
) {
	const infoMap = new Map(
		quotes.flatMap(quote => {
			const calls = quote.expr.filter(n => n.tag === tag);
			if (calls.length === 0) return [];
			if (calls.length > 1) panic(`同一个特殊引用不可多次调用 ${tag}`);
			const [{ args }] = calls;
			return [[quote.node, { args, ...quote }]];
		}),
	);
	const r: [GroupInfo, ...GroupInfo[]][] = [];
	for (const nodeFlag of infoMap.keys()) {
		let lastE: GroupInfo | undefined;
		for (const e of nodeFlag.parentElement?.children ?? []) {
			if (!(e instanceof HTMLElement)) continue;
			const info = infoMap.get(e);
			if (!info) continue;
			infoMap.delete(e);

			if (!lastE) {
				lastE = info;
				r.push([info]);
				continue;
			}
			if (
				info.node.previousElementSibling === lastE.node
				&& isSame(lastE.args, info.args)
			) {
				(r.at(-1) ?? panic()).push(info);
			} else {
				r.push([info]);
			}
			lastE = info;
		}
	}
	return r;
}

