import { gid, panic, registerOnload, registerOnTail, sel } from './base';
import './cnb-types';
import { langCardHandler, langCardMarker } from './lang-card';
import {
	getSiblingGroup,
	handleMagicQuote,
	registerMagicQuote,
	registerMagicQuoteMarker,
} from './magic-quote';

// 添加网站图标
gid('favicon', 'link').href = 'https://blog-static.cnblogs.com/files/blogs/717391/scpos.ico?t=1749067181&download=true';

{// 阅读排行榜的阅读量改到靠右
	const loader = loadBlogSideColumn;
	function main() {
		for (const e of sel('#TopViewPostsBlock ul')) {
			e.style.wordBreak = '';
		}
		for (const e of sel('#TopViewPostsBlock li a')) {
			const i = e.innerHTML.trim();
			const num = parseInt(i.slice(i.lastIndexOf('(') + 1, -1));
			const padding = '1em';
			e.innerHTML = `<span style="display: flow-root;padding-top: 0.3em;padding-right: ${padding};">
			${i.slice(i.indexOf(' '), i.lastIndexOf('('))}
				<span style="float: right;margin-right: -${padding};">&nbsp;&nbsp;(${num})</span>
			</span>`;
		}
	}
	window.loadBlogSideColumn = Object.assign(
		(
			...[slotSelector, successCallback]: Parameters<typeof loadBlogSideColumn>
		) => loader(slotSelector, data => {
			(successCallback ?? loader.defParam[1])(data);
			main();
		}),
		loader,
	);
}

// 文章末尾加入合集的上一篇和下一篇功能
window.addEventListener('collectionready', () => {
	const { collectionId, posts, currentPostId } = collectionManager;
	if (collectionId === 0) panic(`应该已经初始化完了`);
	const nowIndex = posts.findIndex(n => n.postId === currentPostId);
	const tips = ['上一篇：', '下一篇：'];
	gid('BlogCollection', 'div').append(
		document.createElement("br"),
		...[nowIndex - 1, nowIndex + 1]
			.map(i => posts[i])
			.flatMap((n, i) => {
				if (!n) return [];
				const a = document.createElement('a');
				a.href = n.url;
				a.innerText = n.title;
				return [
					document.createElement("br"),
					document.createTextNode(tips[i]),
					a,
				];
			})
	);
}, {
	passive: true,
	once: true,
});

// 修复公式溢出
registerOnload(() => {
	setTimeout(() => {
		for (const n of sel('.display > mjx-container')) {
			n.style.width = parseFloat(n.style.width) - 1 + 'px';
		}
	});
});

/**
 * 特殊注释块
 * 用法：
 *
 * > tag1(arg1, arg2) . tag2(arg3) . tag3()
 * >
 * > xxx
 *
 * 就会对 xxx 这种注释块内的元素
 * 先后使用 tag3 tag2 和 tag1 三个特殊注释块标签来处理
 * 注释块只用于标记处理范围，最后注释会被替代
 */
/**
 * 简写 details
 * 用法：
 *
 * > details(标题)
 * >
 * > 内容
 */
registerMagicQuote('details', (node, args) => {
	const details = (node.parentElement ?? panic()).insertBefore(document.createElement('details'), node);
	details.append(node);
	const summary = details.appendChild(document.createElement('summary'));
	summary.innerHTML = args.join(',');
	return details;
});
/**
 * 分栏。使用 col() 标签
 * 如果带有参数 col(new) ，那么即使紧邻上一个 col() ，也会重新开始分栏
 */
const placeMap = new Map<HTMLElement, HTMLElement>();
registerMagicQuoteMarker(quotes => {
	for (const eles of getSiblingGroup('col', quotes, (_, args) => args.at(0) !== 'new')) {
		const box = (eles[0].node.parentElement ?? panic()).insertBefore(document.createElement('div'), eles[0].node);
		box.style.display = 'grid';
		box.style.gridTemplateColumns = '1fr '.repeat(eles.length);
		for (const e of eles) {
			placeMap.set(e.node, box.appendChild(document.createElement('div')));
		}
	}
});
registerMagicQuote('col', (node, _, e) => {
	const place = placeMap.get(e) ?? panic();
	placeMap.delete(e);
	place.append(node);
	return place;
});
/**
 * 多语言卡片。使用 card(<x>, <y>[, new]) 调用
 * 其中 <x> 表示所在话题， <y> 表示当前卡片的语言
 * 若两个卡片紧邻，并且属于同一个话题，而且第二个卡片的参数中没有 new ，那么会被归到同一个卡片组
 * 一个卡片组切换语言时，他所在的话题的所有卡片组都会同时切换语言，除非没有对应语言可以切换的卡片组
 */
registerMagicQuoteMarker(langCardMarker);
registerMagicQuote('card', langCardHandler);
// 在最前头插入一行普通字符串，用 plain(字符串) 调用
registerMagicQuote('plain', (node, args) => {
	const p = node.insertBefore(document.createElement('p'), node.firstChild);
	p.innerHTML = args.join(',');
	return node;
});

registerOnTail(handleMagicQuote);

// js-run 类型的代码块会被运行，同时不再展示
registerOnTail(() => {
	for (const e of sel('#cnblogs_post_body code.language-js-run')) {
		const node = e.firstChild;
		if (!(node instanceof Text)) continue;
		const code = node.textContent;
		(e.parentElement ?? panic()).remove();
		const tag = document.createElement('script');
		tag.innerHTML = code;
		document.head.appendChild(tag);
	}
});

// 修复导航栏多了个空格
registerOnTail(() => {
	sel('#navbar li')
		.filter(a => !a.getElementsByTagName('a').length)
		.forEach(a => a.remove());
});

// 为 (0) 的数据不展示
registerOnTail(() => {
	sel('.post-comment-count, .post-view-count, .post-digg-count')
		.filter(n => n.innerHTML.endsWith('(0)'))
		.forEach(n => n.hidden = true);
});

// 简化文章脚注
registerOnTail(() => {
	for (const foot of sel('.postFoot')) {
		const text = foot.childNodes[0];
		if (!(text instanceof Text)) panic(`脚注的文本不在第一个元素`);
		text.data = text.data
			.replace('posted', '')
			.replace('肉丁土豆表', '')
			.trim()
			+ ' ';
	}
});

// 删去摘要的“摘要：”两个字
registerOnTail(() => {
	for (const foot of document.querySelectorAll('.c_b_p_desc')) {
		const text = foot.childNodes[0];
		if (!(text instanceof Text)) panic(`摘要的文本不在第一个元素`);
		text.data = text.data.replace('摘要：', '');
	}
});

