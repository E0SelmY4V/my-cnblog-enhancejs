declare global {
	/**
	 * 初始化博客侧边栏
	 *
	 * 从对 `/ajax/sidebar-lists` 的请求中寻找到的
	 * @version {2026-12-13}
	 */
	function loadBlogSideColumn(
		slotSelector?: string,
		successCallback?: (data: loadBlogSideColumn.Data) => void,
	): void;
	namespace loadBlogSideColumn {
		/**
		 * 回调的参数类型
		 * @version {2026-12-13}
		 */
		interface Data { sideColumn: string; topLists: string; }
		/**
		 * 默认参数
		 * @version {2026-12-13}
		 */
		var defParam: Readonly<Required<Parameters<typeof loadBlogSideColumn>>>;
	}

	/**
	 * 仅当皮肤是 `ClassicBlue` 时有用
	 *
	 * 从对 `/ajax/sidebar-lists` 的请求中寻找到的
	 * @version {2026-12-13}
	 */
	function hideCustomSkinEmptyCards(): void;

	/**
	 * 合集导航管理器类
	 * @version {2026-12-13}
	 */
	interface CollectionManager {
		/**
		 * 当前合集的编号
		 * @default 0
		 * @version {2026-12-13}
		 */
		collectionId: number;
		/**
		 * 当前合集的名称
		 * @default ""
		 * @version {2026-12-13}
		 */
		collectionName: string;
		/**
		 * 当前合集的信息
		 * @default []
		 * @version {2026-12-13}
		 */
		posts: CollectionManager.Posts;
		/**
		 * 当前文章的编号
		 * @default 0
		 * @version {2026-12-13}
		 */
		currentPostId: number;
		/**
		 * 当前皮肤的名称
		 * @default ""
		 * @version {2026-12-13}
		 */
		skinName: string;
		/**
		 * 当为 `"normal"` 时，表示合集导航在文章开头表示悬浮导航，否则表示现在是悬浮导航
		 * @default "normal"
		 * @version {2026-12-13}
		 */
		mode: 'normal' | 'sticky';
		/**
		 * 类名是 `.current-collection` 的那个文章开头合集导航
		 *
		 * 当启用 {@link stickyInstance} 的时候，它也为 `null`
		 * @default null
		 * @version {2026-12-13}
		 */
		normalInstance: HTMLDivElement | null;
		/**
		 * 名字是 `#winbox-2` 的那个悬浮合集导航
		 *
		 * 当启用 {@link normalInstance} 的时候，它也为 `null`
		 */
		stickyInstance: WinBox | null;
		/**
		 * 导航里的文章列表
		 *
		 * 其实不是，导航里的列表是对它的深拷贝，它没有被挂载到页面上
		 * @default null
		 * @version {2026-12-13}
		 */
		list: HTMLDivElement | null;
		/**
		 * 打开文章开头导航
		 * @version {2026-12-13}
		 */
		onStickyInstanceClose(): false;
		/**
		 * 持久化浮动导航的大小
		 * @version {2026-12-13}
		 */
		onStickyInstanceResize(width: number, height: number): void;
		/**
		 * 持久化浮动导航的位置
		 * @version {2026-12-13}
		 */
		onStickyInstanceMove(x: number, y: number): void;
		/**
		 * 初始化自己的属性，并且调用 {@link loadCurrentCollectionDetail}
		 * @version {2026-12-13}
		 */
		init(
			this: this,
			collectionId: number,
			collectionName: string,
			currentPostId: number,
			skinName: string,
		): void;
		/**
		 * 抓取合集信息，生成 {@link list} ，并按照持久化的状态打开合集导航
		 * @version {2026-12-13}
		 */
		loadCurrentCollectionDetail(this: this): Promise<void>;
		/**
		 * 抓取合集信息
		 * @version {2026-12-13}
		 */
		fetchCollectionPosts(this: this, collectionId: number): Promise<CollectionManager.Posts>;
		/**
		 * 在文章开头导航情况下，切换展开收起
		 * @version {2026-12-13}
		 */
		toggleCollapse(this: this): void;
		/**
		 * 根据自己的 {@link posts} ，生成 {@link list}
		 * @version {2026-12-13}
		 */
		generateList(this: this): void;
		/**
		 * 切换文章开头合集导航。如果悬浮菜单开着，那么会关闭它
		 * @event collectionready 在 window 层面触发，不带载荷，表示合集菜单成功打开
		 * @version {2026-12-13}
		 */
		togglePostBodyNavigator(this: this): void;
		/**
		 * 打开悬浮导航到特定位置。如果任何菜单开着，那么都先会关闭它
		 * @event collectionready 在 window 层面触发，不带载荷，表示合集菜单成功打开
		 * @version {2026-12-13}
		 */
		togglePinnedCollectionNavigator(this: this, x: number, y: number): void;
		/**
		 * 获得持久化配置
		 * @version {2026-12-13}
		 */
		getStickyInstanceConfig(this: this): null | CollectionManager.Config;
		/**
		 * 设置持久化配置
		 * @version {2026-12-13}
		 */
		setStickyInstanceConfig(this: this, config: CollectionManager.Config): void;
		/**
		 * 更新有关导航是否浮动的持久化配置
		 * @version {2026-12-13}
		 */
		updateInstanceConfigMode(this: this): void;
		/**
		 * 滚动合集导航到当前的文章
		 * @version {2026-12-13}
		 */
		scrollToCurrent(this: this): void;
	}
	namespace CollectionManager {
		/**
		 * 从 `/ajax/collectionPosts?collectionId=` 抓取的合集数据结构
		 * @version {2026-12-13}
		 */
		type Posts = readonly Post[];
		/**
		 * 合集里的单条文章
		 * @version {2026-12-13}
		 */
		interface Post {
			readonly postId: number;
			readonly title: string;
			readonly url: string;
			readonly datePublished: string;
		}
		/**
		 * 存到 sessionStorage 里 `collection-navigator-config` 字段的配置
		 * @version {2026-12-13}
		 */
		interface Config {
			mode: 'normal' | 'sticky';
			x: number;
			y: number;
			/**
			 * @default 300
			 * @version {2026-12-13}
			 */
			height: number;
			/**
			 * @default 600
			 * @version {2026-12-13}
			 */
			width: number;
		}
	}
	/**
	 * 合集导航管理器
	 *
	 * 从对 `/ajax/collectionPosts?collectionId=` 的请求中寻找到的
	 * @version {2026-12-13}
	 */
	var collectionManager: CollectionManager;

	/**@todo */
	interface WinBox {}
}

loadBlogSideColumn.defParam = [
	'#blog-sidecolumn',
	function (data) {
		data &&
			data.sideColumn &&
			(
				$(loadBlogSideColumn.defParam[0]).html(data.sideColumn),
				data.topLists &&
				(
					$("#sidebar_recentcomments").length ? $(data.topLists).insertBefore("#sidebar_recentcomments") : $("#blog-sidecolumn").append(data.topLists)
				),
				hideCustomSkinEmptyCards()
			);
	}
];

export { };
