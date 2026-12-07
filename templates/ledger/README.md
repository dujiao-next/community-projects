# Ledger · Dujiao-Next 商城前台模板

## 项目介绍

Ledger 适合分类多、同一商品有多种套餐或地区规格的数字商城。顾客可以从目录直接搜索商品，挑选规格后回到刚才浏览的位置。桌面首页将分类、商品清单和游客查单放在同一屏，手机端为商品列表留出整行宽度。

| 项目信息 | 说明 |
| --- | --- |
| 维护者 | LumeSeed · [项目仓库](https://github.com/LumeSeed/Ledger) · [反馈问题](https://github.com/LumeSeed/Ledger/issues) |
| 本目录源码 | [Ledger `f8a8317`](https://github.com/LumeSeed/Ledger/tree/f8a83171accb378ef601c69f35575820c00c75d2) |
| 已验证的上游版本 | [Dujiao-Next `008eea9`](https://github.com/dujiao-next/dujiao-next/tree/008eea9678317b93abf6a8b58221788db745d2ea) |

![Ledger 桌面首页。左侧是分类树，中间列出商品，右侧可以直接查单。](docs/screenshots/desktop-light.png)

## 功能列表

以下是 Ledger 相对上述上游版本增加的交互和接口能力。支付渠道、会员账户、余额、优惠码和交付方式继续使用 Dujiao-Next 的配置。

| 使用场景 | Ledger 增加的功能 |
| --- | --- |
| 在任意商品页找另一件商品 | 顶栏可在「搜商品」和「查订单」间切换。`⌘ K` 或 `Ctrl K` 聚焦搜索框。输入商品关键词后，下方约显示五行标题，可滚动、点击，也可用方向键和回车打开商品。 |
| 多个分类来回浏览 | 点开一级分类会展开其子项、收起其他分支。进入详情后保留商品所属分类的高亮。从目录进入时，「返回商品目录」回到之前的分类、页码与筛选条件。直接打开商品链接时，该按钮优先带回商品所属分类。 |
| 给同一件商品配置很多 SKU | 最多四个有效规格时直接点选。五个及以上自动切换为可搜索的下拉框，输入地区或套餐名即可定位。选择后会更新价格和库存。 |
| 在几百件商品中挑有货的 | 分类显示商品数量。清单每页最多 20 件，可筛选仅自动交付、按价格或库存排序。同一分类里，有货商品排在售罄商品前面，跨页也生效。 |
| 在桌面和手机上查订单 | 桌面首页和商品详情内嵌「订单速查」。手机首页与分类目录使用右侧悬浮查单入口，商品分类和个人中心账户菜单都从左侧展开。 |
| 加载图片较多的目录 | 列表接口只返回商品行需要的字段，相同条件下的并发目录请求会合并。可为本地商品首图生成小尺寸 WebP，详情仍使用原图。 |

[规格搜索截图](docs/screenshots/desktop-detail.png) · [深色首页截图](docs/screenshots/desktop-dark.png) · [个人中心截图](docs/screenshots/desktop-me.png)

## 安装与部署

本目录是完整的源码安装包。站长通过安装脚本一次应用模板和配套改动，开发者也可以分别查看组件和补丁。[安装脚本](install.py) · [Vue 组件](frontend/user/src/templates/bento/) · [宿主集成补丁](integration/dujiao-next.patch)

构建环境为 macOS 或 Linux、Git、Python 3、Node.js 24、pnpm 10.34.3、Go 1.26.5。数据库沿用 Dujiao-Next，默认 SQLite，也支持 PostgreSQL。

**1. 准备源码。** 在含有本 README 和 `install.py` 的目录中打开终端，记录模板路径，再将上游源码克隆到工作区。

```bash
LEDGER_DIR="$PWD"
cd ../../..  # 从 community-projects/templates/ledger 到社区仓库的上一级
git clone https://github.com/dujiao-next/dujiao-next.git dujiao-next
cd dujiao-next
git switch -c ledger-storefront 008eea9678317b93abf6a8b58221788db745d2ea
```

已有 Dujiao-Next 源码的站点，可以在记录 `LEDGER_DIR` 后直接进入自己的源码根目录。先保存本地改动，再进行兼容检查。

**2. 检查并应用。** 在有 `go.mod` 的 Dujiao-Next 根目录执行。第一次检查应显示「检查通过，可以安装 Ledger」，安装后再次检查应显示「Ledger 已安装」。

```bash
python3 "$LEDGER_DIR/install.py" --check .
python3 "$LEDGER_DIR/install.py" .
```

**3. 构建前台、后台和服务端。** 后台使用 `build:fullstack`，以便在自定义后台地址下加载静态资源。

```bash
(cd frontend/user && pnpm install --frozen-lockfile && pnpm run build)
(cd frontend/admin && pnpm install --frozen-lockfile && pnpm run build:fullstack)
mkdir -p internal/web/dist/user internal/web/dist/admin build
cp -R frontend/user/dist/. internal/web/dist/user/
cp -R frontend/admin/dist/. internal/web/dist/admin/
go build -tags release,fullstack -o build/dujiao-next ./cmd/server
```

产物是内嵌前台和后台的 `build/dujiao-next`。已有站点部署时，在与服务器系统和架构匹配的环境构建，备份原程序和数据库，按原有方式替换程序并重启。配置、数据库和上传目录沿用原站。

## 配置说明

| 需要做什么 | 设置方法 |
| --- | --- |
| 仅在自己的浏览器预览 | 访问 `/?template=ledger`。访问 `/?template=reset` 清除本机覆盖，跟随全站设置。 |
| 全站启用或切回 | 在后台「系统设置 → 模板配置 → 店面模板」选择 **Ledger** 或其他已安装模板，保存后用新的浏览器窗口查看。目录和内部配置值使用 `bento`。 |
| 调整品牌与商品内容 | 在原后台编辑站名、Logo、分类、商品图片及商品详情。详情区读取后台的「商品详情」正文。 |
| 为商品列表生成缩略图（可选） | 默认 SQLite 布局下，安装 Python 的 Pillow 包后，在应用运行目录执行 `python3 scripts/ledger-thumbnails.py .`。如果图片保存为本站绝对 URL，追加 `--host 你的实际域名`。脚本读取 `db/dujiao.db` 和本地 `uploads/`，生成缩略图到 `uploads/ledger-thumbs/`。没有缩略图时列表使用原图。 |

## 使用教程

用一个有五个规格的商品，就可以体验规格搜索和目录返回。已有测试站可直接从第 2 步开始。

1. **启动本地站点。** 新安装时，在 Dujiao-Next 根目录复制 `config.yml.example` 为 `config.yml`。为 `app.secret_key`、`jwt.secret`、`user_jwt.secret` 分别生成独立值，可分别运行 `openssl rand -hex 32`。本机预览可设 `server.host: 127.0.0.1`，使用默认 SQLite。如果本机没有 Redis，将 `redis.enabled` 和 `queue.enabled` 都设为 `false`。运行 `./build/dujiao-next -mode api`。
2. **准备商品。** 在后台建一个带二级分类的测试分类，发布一个含五个有效规格的商品，例如五个不同地区的套餐。管理员首次登录方式见上游 `config.yml` 的 `bootstrap` 设置。
3. **体验搜索和返回。** 打开 `http://127.0.0.1:8080/?template=ledger`，依次点击一级、二级分类，再打开商品。展开规格框并输入其中一个地区名，选择后查看价格。点击「返回商品目录」，应回到刚才的二级分类。顶栏输入商品标题的关键词，也可以直接从候选结果打开详情。

## 常见问题

**后台为什么找不到 Ledger？** 后台下拉选项和服务端允许的模板值都来自集成补丁。确认安装脚本已成功运行，运行中的程序包含第 3 步构建的后台和服务端。

**为什么在我的浏览器切换成功，其他访客看到的还是原模板？** `?template=ledger` 只保存当前浏览器的预览选择。要对所有访客生效，在后台保存店面模板。已经使用过预览参数的浏览器，可以用 `/?template=reset` 恢复跟随后台。

**规格搜索框什么时候出现？** 达到五个有效规格才会出现。四个及以下使用按钮直接选择。若后台建了五个规格但前台只有四个，请检查规格的启用状态。

**现有二开站点提示补丁冲突怎么办？** `--check` 会列出冲突路径。先比对已验证的上游提交，在工作分支合并已有修改并验证，再部署到现有站点。

## 开源协议

Ledger 使用 GNU GPL v3，协议全文随安装包分发。[LICENSE](LICENSE)

界面图标来自 Lucide（ISC），其中源自 Feather 的图标遵循 MIT。模板通过 Google Fonts 加载 Inter 和 JetBrains Mono，两款字体均采用 SIL Open Font License 1.1。桌面截图来自 Ledger 的本地演示数据。[Lucide 授权说明](https://lucide.dev/license) · [Inter 许可证](https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt) · [JetBrains Mono 许可证](https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt)
