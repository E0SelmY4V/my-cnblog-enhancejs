import { panic } from './base';
import { getSiblingGroup, Handler, Marker } from './magic-quote';

class LangCardGroup {
	protected readonly div = document.createElement('div');
	private heightTimer?: number;
	changeHeight() {
		if (typeof this.heightTimer !== 'undefined') clearTimeout(this.heightTimer);
		const heightLast = getComputedStyle(this.div).height;
		this.div.style.height = 'auto';
		const heightNow = getComputedStyle(this.div).height;
		this.div.style.height = heightLast;
		this.heightTimer = setTimeout(() => this.div.style.height = heightNow, 5);
	}
	protected readonly selects = this.div.appendChild(document.createElement('div'));
	protected readonly divInner = this.div.appendChild(document.createElement('div'));
	private readonly bor = this.selects.appendChild(document.createElement('button'));
	registerChild(content: HTMLElement, button: HTMLElement) {
		this.divInner.appendChild(content);
		this.selects.insertBefore(button, this.bor);
	}
	constructor(firstNode: HTMLElement) {
		this.div.className = 'cards';
		this.div.style.height = 'auto';
		this.selects.className = 'cards_button_list';
		this.divInner.className = 'cards_inner';
		this.bor.innerHTML = '&nbsp;';
		this.bor.style.paddingLeft = '0';
		this.bor.className = 'cards_button cards_button_unactive';

		(firstNode.parentElement ?? panic()).insertBefore(this.div, firstNode);
		setTimeout(() => this.changeHeight());
	}

	showing?: LangCard;
}

class LangCard {
	protected readonly content = document.createElement('div');
	protected readonly button = document.createElement('button');
	constructor(
		protected readonly group: LangCardGroup,
		protected readonly sames: LangCard[],
		readonly lang: string,
	) {
		this.content.className = 'cards_content';
		this.button.innerHTML = lang;
		this.button.onclick = () => {
			for (const tagSame of sames) {
				tagSame.active(true);
			}
		};
		this.group.registerChild(this.content, this.button);
	}
	put(node: HTMLElement) {
		this.content.append(node);
		this.active(false);
		return this.content;
	}
	protected active(show: boolean) {
		const { showing } = this.group;
		if (showing) {
			showing.content.hidden = true;
			showing.button.className = 'cards_button cards_button_unactive cards_button_hoverable';
		}
		this.content.hidden = false;
		this.button.className = 'cards_button';
		this.group.showing = this;
		if (show) this.group.changeHeight();
	}
}

const cardMap = new Map<HTMLElement, LangCard>();
export const langCardMarker: Marker = quotes => {
	const tree = new Map<string, Map<string, LangCard[]>>();
	const group = getSiblingGroup(
		'card',
		quotes,
		(argsLast, argsNow) => argsLast.at(0) === argsNow.at(0) && argsNow.at(2) !== 'new'
	);
	const wrong = group.flat().find(({ args }) => !(
		args.length === 2
		|| (args.length === 3 && args.at(2) === 'new')
	));
	if (wrong) panic(`多语言卡片：错误的参数 ${JSON.stringify(wrong.args)}`);

	for (const eles of group) {
		const topic = eles[0].args[0]
		const langMap = tree.getOrInsert(topic, new Map());
		const group = new LangCardGroup(eles[0].node);
		for (const { args: [_, lang], node } of eles) {
			const sames = langMap.getOrInsert(lang, []);
			const card = new LangCard(group, sames, lang);
			sames.push(card);
			cardMap.set(node, card);
		}
	}
}
export const langCardHandler: Handler = (node, _, e) => {
	const card = cardMap.get(e) ?? panic();
	cardMap.delete(e);
	return card.put(node);
}
