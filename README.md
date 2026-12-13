# 肉丁土豆博客园加强脚本

这是我自己的[博客园博客](https://qifande.cnblogs.com)的加强小脚本，用来在我懒得给博客设计一套新主题的时候尽量让博客显得更高档先进一些。

## 食用方法

1. 首先，我是 Windows 开发环境，所以下面这些只适用于 Windows ……

   这好像是一句废话，毕竟如果你用的是 linux ，那么下面这些你看了也会了
2. 拉下仓库，安装 node 环境和 pnpm 包管理器， `cd` 进入文件夹

3. ```powershell
   pnpm i
   pnpm build:mquo
   ```

4. ```powershell
   pnpm copy
   ```

   这会把高档代码复制到你的剪贴板里

5. 找到博客后台 -> 设置，在页首 HTML 代码里添加以下内容

   ```html
   <script>
   </script>
   ```

   之后在两个 `script` 标签之间粘贴
6. 在页脚 HTML 代码的最头上添加

   ```html
   <script>tailRun();</script>
   ```
7. 保存，体验！
8. 其实你会发现效果稀烂，因为 css 和脚本是独立的。你可以去 `styles.css` 里找对应的 css ，一个个弄到你博客后台的页面定制 CSS 代码

## 目前包含的功能

- 给网站添加图标
- 阅读排行榜的阅读量改到靠右
- 文章末尾加入合集的上一篇和下一篇功能
- 修复公式溢出 `1px` （可能只有我有这个问题）
- 特殊引用块
  - 简写的 `<details>` 标签
  - 左右分栏，任意数量，[见示例](https://www.cnblogs.com/QiFande/p/23954568)
  - 联动多语言卡片，[见示例](https://www.cnblogs.com/QiFande/p/19715362)
- 文章内嵌 JS
- 修复导航栏多了空格
- 首页文章列表中，文章不展示为 `(0)` 的数据
- 简化文章脚注
- 删去摘要的“摘要：”两个字

## 代码结构

- `base.ts` 脚本的基本工具函数
- `cnb-types.ts` 方便用来注入的对博客园自带脚本的类型补充
- `lang-card.ts` 联动多语言卡片相关
- `magic-quote.peggy` 特殊引用块的标志语法
- `magic-quote.ts` 特殊引用块相关
- `main.ts` 主脚本
- `styles.css` 我目前博客的所有自定义 CSS
