# 栖屿 · 安卓应用桌面

把最常用的应用留在第一排，其他应用按用途收进分类。找不到时，可以直接搜中文名或拼音。点海景上的月亮或太阳，就能在白天和夜晚之间切换。

![海风和灯塔，上半幅为白天，下半幅为夜晚](web/assets/coast.png)

## 先看样式

下载仓库后，用浏览器打开 [web/index.html](web/index.html)。保留它旁边的脚本、样式和 assets 目录即可离线预览。这里用示例应用模拟打开和统计。安装安卓版后，桌面才会列出手机当前用户下可见、可启动的应用。

也可在 `pocket-isle` 目录运行 `node scripts/pack.cjs`，生成可单独传到手机的 `build/preview/Pocket-Isle.html`。安装 Chrome 后可运行 `node tests/preview.cjs`，在 390 和 1280 像素宽度验证搜索、分组、最近打开、日夜模式及隐私设置。

GitHub Actions 的 `pocket-isle-preview` 产物是单文件预览，`pocket-isle-debug` 是测试版 APK。两者都需要先解压。如果后续要用本地 Codex 持续更新手机，请从第一次安装开始就使用下方的本机构建方式，避免临时调试签名不同导致无法覆盖安装。

## 交给本地 Codex 安装

> 在 cao772/guanli 的 feature/pocket-isle 分支进入 pocket-isle 目录。保留我现有的工作区，先检查 JDK、Android SDK 和已授权的目标手机，再运行 bash scripts/install.sh。打开栖屿后检查分类、搜索和应用启动。遇到签名冲突就停下，保留已有数据。不要自动卸载应用或更改默认桌面。

**首次获取**可在新目录中执行以下命令。

```sh
git clone --branch feature/pocket-isle --single-branch https://github.com/cao772/guanli.git guanli-isle
cd guanli-isle/pocket-isle
```

**已有仓库**可从仓库根目录另开工作树，保留原目录的分支和未提交修改。

```sh
git fetch origin refs/heads/feature/pocket-isle
git worktree add --detach ../guanli-isle FETCH_HEAD
cd ../guanli-isle/pocket-isle
```

### 连接手机

1. 手机需要 Android 8.0 或以上，并更新 Android System WebView。部分厂商系统会限制更换默认桌面，可以先当普通应用使用。
2. 在 Mac 或 Linux 上准备 JDK 17、Android SDK Platform 35、Build-Tools 35.0.0 和 Platform-Tools。若 SDK 在自定义目录，请设置 `ANDROID_HOME`。首次构建需要联网下载 Gradle 和构建依赖。
3. 在手机的开发者选项中开启 USB 调试，连接数据线，仅向可信电脑授权。保持手机解锁，按需确认安装。
4. 从 `pocket-isle` 目录运行下方脚本。若同时连接多台设备，可在脚本后附上目标序列号，例如 `bash scripts/install.sh "$ANDROID_SERIAL"`。

```sh
bash scripts/install.sh
```

脚本会构建调试包、通过 ADB 安装并请求打开栖屿。包名为 `com.qiyu.isle`。只想构建时，执行 `bash gradlew :app:assembleDebug`，产物位于 `app/build/outputs/apk/debug/app-debug.apk`。

**保留数据升级**时，请一直使用同一份本地调试签名密钥。换电脑或改用其他来源的 APK，可能因签名不同而无法覆盖安装。遇到冲突应先找回原签名环境，卸载或清除应用数据会丢失本机设置。密钥和设备信息都不应提交到仓库。

## 使用与验收

- **找应用**。用名称搜索，试试用 `wx` 找微信。只有手机上装了相应应用才会显示。点图标启动应用，再返回栖屿。
- **整理**。长按应用调整分类或加入常用。新建一个分类，选几个应用，重启后核对分组。归类结果可以手动修正。
- **看动态**。从栖屿打开应用后，检查最近打开和七天统计。启动记录只涵盖通过栖屿打开的应用，只保留近七天，无法代表全机使用时长。可在设置中关闭或清空。
- **选择桌面**。确认图标、启动和返回键正常后，按需在栖屿设置中进入系统默认桌面选择器。要恢复原状，在系统的默认应用设置里选回原桌面。

应用清单、分类、常用项和启动记录留在本机，不上传。示例数据与真实数据分开保存。

## 开发检查

在 `pocket-isle` 目录使用 Node.js 20 或更新版本执行测试，再构建安卓调试包。

```sh
node --test tests/*.test.cjs
bash gradlew :app:assembleDebug
```

应用宿主在 `app/src/main/`，页面与本地资源在 `web/`。变更页面后可先离线预览，再构建安装。真机上还需核对不同屏幕的状态栏和手势区域、键盘展开时的搜索框，以及安装和卸载其他应用后的列表刷新。
