# @bubblesjs/antdv-next-pro

## 0.4.6

### Patch Changes

- [#44](https://github.com/bubblesplant/antdv-next-pro/pull/44) [`1f4e8b5`](https://github.com/bubblesplant/antdv-next-pro/commit/1f4e8b59fd96a458607d4666bafbf9ec8fe1b843) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修复 ProForm、ModalForm 和 DrawerForm 提交区的按钮间距，默认间距为 8 px，随主题的 `marginXS` 调整。

## 0.4.5

### Patch Changes

- [#42](https://github.com/bubblesplant/antdv-next-pro/pull/42) [`81c083c`](https://github.com/bubblesplant/antdv-next-pro/commit/81c083cee0445d5cfd242180f5ef3a97098f8b0b) Thanks [@bubblesplant](https://github.com/bubblesplant)! - ProTable 的内置分页默认将可纵向滚动的表体滚回顶部，可通过 `scroll.scrollToFirstRowOnChange: false` 关闭。

## 0.4.4

### Patch Changes

- [#40](https://github.com/bubblesplant/antdv-next-pro/pull/40) [`6812aee`](https://github.com/bubblesplant/antdv-next-pro/commit/6812aeee64fd28f88abc43e69ddb7f9eb04cb2bb) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 升级 Vite+、Vitest 和 Antdv Next 等构建与测试依赖，统一 VitePress 与 Vite+ 使用的 PostCSS 版本。

## 0.4.3

### Patch Changes

- [#38](https://github.com/bubblesplant/antdv-next-pro/pull/38) [`2c4065c`](https://github.com/bubblesplant/antdv-next-pro/commit/2c4065c8d88d45ad803999a1ce835276d4a03bda) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 移除 npm 发布包对 Node.js 24 的安装版本限制。

## 0.4.2

### Patch Changes

- [#36](https://github.com/bubblesplant/antdv-next-pro/pull/36) [`7f65a9e`](https://github.com/bubblesplant/antdv-next-pro/commit/7f65a9e3ec22c96e2f48246491dad2036fbea226) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修复 `ProTable` 操作栏上下内边距重复叠加的问题。默认主题下，32px 高的按钮上下各留 16px，工具栏高度为 64px。自定义主题的内边距也会在按钮上下对称生效。

## 0.4.1

### Patch Changes

- [#34](https://github.com/bubblesplant/antdv-next-pro/pull/34) [`90f5113`](https://github.com/bubblesplant/antdv-next-pro/commit/90f51136451036b161759f9fefa1463bcc1fbc87) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 对齐 ProComponents 的表格泛型约束，允许直接使用普通 TypeScript 接口作为行数据和查询参数，保留列、请求回调、事件、插槽和实例方法的具体类型推断。

## 0.4.0

### Minor Changes

- [#32](https://github.com/bubblesplant/antdv-next-pro/pull/32) [`4724cca`](https://github.com/bubblesplant/antdv-next-pro/commit/4724ccaaccf1e22a140e8816dd859669abc32323) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 对齐 ProComponents 的列表网格、Schema 步骤表单与查询区。`ProList` 网格使用内置 `CheckCard`，卡片样式前缀从 `ant-pro-card` 改为 `ant-pro-checkcard`；Schema 支持二维 `columns` 和 `steps`，保留旧式分组；`QueryFilter` 新增 `searchGutter`、`ignoreRules`，响应式 `span` 按容器宽度匹配上界断点。`ProTable` 标准搜索区默认忽略字段级校验，如需保留请设置 `search.ignoreRules: false` 或 `form.ignoreRules: false`。

### Patch Changes

- [#30](https://github.com/bubblesplant/antdv-next-pro/pull/30) [`2084b6b`](https://github.com/bubblesplant/antdv-next-pro/commit/2084b6b79deda7f6155dba5c04583674f2ee8ce4) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修复 Playground 的 `ProTable` 搜索演示在窄屏下仍被撑到 `760px` 的问题，让 `QueryFilter` 随容器宽度调整列数、`LightFilter` 自然换行。移除 `AdaptiveProTable` 演示的固定列数配置，展示默认响应式搜索布局。

## 0.3.6

### Patch Changes

- [#28](https://github.com/bubblesplant/antdv-next-pro/pull/28) [`2785e61`](https://github.com/bubblesplant/antdv-next-pro/commit/2785e61fa9c9b51a11816311984d9c3f53d17e56) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修复 AdaptiveProTable 在自适应高度布局中的表体滚动，未指定 `scroll.y` 时默认使用 `auto`，并在内容溢出时启用滚动。

  更新 Antdv Next、Vue 及开发测试工具链依赖。

- [#28](https://github.com/bubblesplant/antdv-next-pro/pull/28) [`463da99`](https://github.com/bubblesplant/antdv-next-pro/commit/463da995e499e2ee8374d5f78d92f79f1303e9bc) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 对齐 ProComponents 的 `ProTable` 默认搜索布局：`QueryFilter` 随搜索区宽度切换 1–4 列及标签位置，修复窄容器下的操作按钮对齐问题和搜索卡片重复内边距。显式数字 `span` 仍固定列数，`LightFilter` 保持自然换行。

- [#28](https://github.com/bubblesplant/antdv-next-pro/pull/28) [`f4fde74`](https://github.com/bubblesplant/antdv-next-pro/commit/f4fde7451a454dcc87419e1d326dad23c04683fd) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 代码格式化

## 0.3.5

### Patch Changes

- [#26](https://github.com/bubblesplant/antdv-next-pro/pull/26) [`4eb2e92`](https://github.com/bubblesplant/antdv-next-pro/commit/4eb2e92f2706a96422e916d85c6d2d81e8e66f33) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 文档补充

## 0.3.4

### Patch Changes

- [#24](https://github.com/bubblesplant/antdv-next-pro/pull/24) [`ce18b62`](https://github.com/bubblesplant/antdv-next-pro/commit/ce18b62d78bbced81910226c50913ce7f494afe8) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 继续参照 ProComponents 3.1.15-7 对齐表单、字段、列表、详情、编辑表格与辅助组件的布局及主题样式。

  修复 ModalForm/DrawerForm 的页脚提交区和默认宽度，调整 QueryFilter、Group、FormList、StepsForm 的间距；补齐只读代码、多行文本与数字范围样式；对齐 ProList 分隔线三态、列表背景、详情内容收缩、编辑表格新增按钮及拖拽手柄；修正工具栏单/多行布局、筛选浮层、底部操作与字段标签样式，保留显式用户样式覆盖。

- [#24](https://github.com/bubblesplant/antdv-next-pro/pull/24) [`ce18b62`](https://github.com/bubblesplant/antdv-next-pro/commit/ce18b62d78bbced81910226c50913ce7f494afe8) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 移除 ProCard 及 ProTable 搜索区、表格区继承的默认无边框阴影，保留显式开启阴影、自定义样式和悬浮阴影。

  修复 ProTable 卡片样式与兼容边框配置透传、空工具栏留白，补齐 ProCard 标题纵向间距、嵌套布局、选中态、透明卡片、分割线主题及标签页留白。

## 0.3.3

### Patch Changes

- [`9827f29`](https://github.com/bubblesplant/antdv-next-pro/commit/9827f2904b97c21712e553bc88204849aacd94d5) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 将 ProTable 分页器的默认尺寸设为 small，同时保留显式传入的 pagination.size。

- [`9827f29`](https://github.com/bubblesplant/antdv-next-pro/commit/9827f2904b97c21712e553bc88204849aacd94d5) Thanks [@bubblesplant](https://github.com/bubblesplant)! - ProTable 分页器默认显示当前范围和总条数，复用国际化文案，保留自定义 showTotal 及游标分页行为。

- [`9827f29`](https://github.com/bubblesplant/antdv-next-pro/commit/9827f2904b97c21712e553bc88204849aacd94d5) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 为 ProTable 的 toolbar-actions 插槽提供带类型的 action 和 selectedRows 参数，并补充工具栏插槽及 toolBarRender 的文档与示例。

  修复工具栏布局选择器，操作区默认垂直居中、右对齐，使用 8px 间距并支持自动换行。

## 0.3.2

### Patch Changes

- [#16](https://github.com/bubblesplant/antdv-next-pro/pull/16) [`07c6aac`](https://github.com/bubblesplant/antdv-next-pro/commit/07c6aacd6233edb9abb7b668ab573c24b85d7cfa) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 新增适用于 TinyEngine 与 CDN 直接加载的浏览器 ESM 整包及独立样式，除 Vue 外的依赖均包含在整包中。普通 npm 模块继续提供 ESM、CJS 与类型声明。

- [#19](https://github.com/bubblesplant/antdv-next-pro/pull/19) [`cabf62d`](https://github.com/bubblesplant/antdv-next-pro/commit/cabf62d90b82559173e6038e358763929dccdaca) Thanks [@bubblesplant](https://github.com/bubblesplant)! - antdv-next-pro 改名 增加 queryFilter

## 0.3.0

### Minor Changes

- [#11](https://github.com/bubblesplant/antdv-next-pro/pull/11) [`adbd2a2`](https://github.com/bubblesplant/antdv-next-pro/commit/adbd2a2ab7acb0c416c962041b0e6a3e2abf220a) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 按 ProComponents 3.1.15-7 对齐保留组件：新增 ProConfigProvider/ProProvider、统一 ProField、组合 ProForm 与结构组件、扩展字段、ProList/ProDescriptions、增强表格和辅助组件。

  继承 antdv-next ConfigProvider 的 locale、direction、prefixCls、主题算法及全局/原生组件 token，Pro 扩展 token 使用 ProConfigProvider.token。语义样式推荐 classes/styles，兼容 classNames。

  迁移注意：公开类名改为 ant-pro-* 并跟随原生动态前缀；列 render 改为 render(dom, record, index, action, schema)；搜索默认折叠、全屏默认隐藏、EditableProTable 默认 single 且保留现有草稿。ModalForm/DrawerForm 等待 onFinish 且仅 true 关闭。详见文档中的 ProComponents v3 对齐迁移。

### Patch Changes

- [#14](https://github.com/bubblesplant/antdv-next-pro/pull/14) [`6027963`](https://github.com/bubblesplant/antdv-next-pro/commit/6027963b0c6ce1b81224b1de5b9fd58e27b42318) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 增加pro-components 最新的组件

## 0.2.1

### Patch Changes

- [#9](https://github.com/bubblesplant/antdv-next-pro/pull/9) [`e80cbe9`](https://github.com/bubblesplant/antdv-next-pro/commit/e80cbe9499901f3e63c27e81feb3734c824643f5) Thanks [@bubblesplant](https://github.com/bubblesplant)! - cicd 升级 发版测试

## 0.2.0

### Minor Changes

- [#7](https://github.com/bubblesplant/antdv-next-pro/pull/7) [`ab604a1`](https://github.com/bubblesplant/antdv-next-pro/commit/ab604a15513574f43a03a88430b1b8e17f6ff12d) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 新增基于 Antdv Next Card 的 ProCard，提供主题容器、标题和操作插槽、骨架加载、受控/非受控折叠、幽灵模式及语义样式配置。ProTable 查询区与表格区统一使用 ProCard，支持独立导入与插件全局注册。

- [#7](https://github.com/bubblesplant/antdv-next-pro/pull/7) [`ab604a1`](https://github.com/bubblesplant/antdv-next-pro/commit/ab604a15513574f43a03a88430b1b8e17f6ff12d) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 对照 ProComponents 3.1.15-7 和最新主分支修正 ProTable 卡片布局：搜索区位于工具栏上方，查询区与表格卡片使用主题容器背景，分页保留在卡片内。增加 options.search / toolbar.search 关键词搜索、可省略断点的响应式 search.span，以及 ProTable / EditableProTable 的 getSortFilter() 方法。

### Patch Changes

- [#7](https://github.com/bubblesplant/antdv-next-pro/pull/7) [`e593428`](https://github.com/bubblesplant/antdv-next-pro/commit/e593428562a043ae0b4fc5ffb95d97e597640047) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修复暗色主题下的样式掉色：SchemaForm 的分组标题、表单列表标题与列表行、ProFormUploadDragger 的占位文案原先写死浅色值，现在统一由 Antdv Next 主题令牌通过 CSS 变量下发，并抽出共享的 `useThemeVars` 供 ProTable、SchemaForm 与独立字段组件复用。

## 0.1.4

### Patch Changes

- [`c134e18`](https://github.com/bubblesplant/antdv-next-pro/commit/c134e1830c883f7d1b0e9e0a86eb59dc23b73e66) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修改包名

## 0.1.3

### Patch Changes

- [`781f9bc`](https://github.com/bubblesplant/antdv-next-pro/commit/781f9bc248d3b6e9007884791f4a8abcf9446a7d) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 增加proformField 和 docs 以及 protable 和 editprotable schemaForm 基于 proformfiled 的重构

## 0.1.2

### Patch Changes

- [`8a97e86`](https://github.com/bubblesplant/antdv-next-pro/commit/8a97e867255152467a474e9f18d7af83471263bd) Thanks [@bubblesplant](https://github.com/bubblesplant)! - docs 美化 vp stage 关闭颜色

## 0.1.1

### Patch Changes

- [`9098473`](https://github.com/bubblesplant/antdv-next-pro/commit/9098473d6821a7226dcecc1f099744b3f9353341) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 修改 protable 工具栏样式

## 0.1.0

### Minor Changes

- [`72c07d2`](https://github.com/bubblesplant/antdv-next-pro/commit/72c07d2d6987d7541a71639a2848459dacba3068) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 首次发布 Antdv Next Pro，提供面向 Vue 3 的 ProTable、EditableProTable 与 SchemaForm。

### Patch Changes

- [`1deca8b`](https://github.com/bubblesplant/antdv-next-pro/commit/1deca8bdaf8e21880818d1f54175c43c652b0712) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 打包流程优化

- [`1deca8b`](https://github.com/bubblesplant/antdv-next-pro/commit/1deca8bdaf8e21880818d1f54175c43c652b0712) Thanks [@bubblesplant](https://github.com/bubblesplant)! - vite 配置优化

- [`1deca8b`](https://github.com/bubblesplant/antdv-next-pro/commit/1deca8bdaf8e21880818d1f54175c43c652b0712) Thanks [@bubblesplant](https://github.com/bubblesplant)! - 打包错误
