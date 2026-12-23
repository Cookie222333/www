# 4iw · Minecraft 服务器主页模板

Win8.1 开始屏幕风格的 MC 服务器主页模板，带 6 张 3840×2160 东方 Project 壁纸。
纯静态、零依赖、零构建，GitHub Pages 直接可用。

## 目录

```
index.html     模板骨架（结构与样式，一般不用动）
config.js      ★ 唯一要改的文件：站点名、服务器地址、链接、壁纸、磁贴、弹窗文案
main.js        模板引擎（生成磁贴/弹窗、状态查询、动画，一般不用动）
.nojekyll      跳过 Jekyll 构建
bg/            6 张 3840×2160 东方 Project 壁纸
README.md      本文件
```

内容全部由 `config.js` 驱动：磁贴按 `groups` 数组生成，弹窗按 `dialogs` 生成。
加/删磁贴、改文案、换颜色、换链接都不用碰 HTML。

## 部署到 GitHub Pages

1. 新建仓库（个人页用 `<用户名>.github.io`，直接挂根路径；普通仓库则挂在 `/<仓库名>/`）。
2. 把本目录**里面的文件**（`index.html`、`config.js`、`main.js`、`.nojekyll`、`bg/`）传到仓库**根目录**，别套一层文件夹。
3. Settings → Pages → Source 选 **Deploy from a branch**，Branch 选 `main` / `/root`，保存。
4. 一两分钟后访问 `https://<用户名>.github.io/<仓库名>/`。

`.nojekyll` 是隐藏文件，网页上传容易漏；用 `git add -f .nojekyll` 确认带上。
所有资源用相对路径，项目页子路径也不会错位。

## 改 config.js

| 位置 | 作用 |
|---|---|
| `site.name` / `subtitle` / `avatar` | 抬头、副标题、右上角头像文字 |
| `site.tint` | 背景图上的深色罩浓度 |
| `server.host` | 服务器地址（同时是复制 IP 的内容） |
| `server.api` | 自建状态接口；留空用两个公开 CORS 接口（主源失败自动换备用） |
| `links.forum` / `links.group` | 论坛、QQ 群链接；留空点磁贴提示「还没开放」 |
| `background.images` | 背景图列表，换成自己的图就改这里 |
| `groups` | 磁贴分组与每块磁贴（见下） |
| `dialogs` | 弹窗标题、HTML 正文、按钮文字 |
| `ICONS` | 图标路径表，加新图标补一条 |

### 磁贴写法

```js
{ label:'加入教程', color:'#107c10', icon:'cube',
  back:'三步进服<br>地址 mc.4iw.de',
  action:{type:'dialog', id:'join'} }   // 或 {type:'link', key:'forum'}
```

- `color` 底色，`icon` 取 `ICONS` 里的名字，`label` 正面文字，`back` 背面文字（支持 `<br>`）。
- `type:'status'` 是特殊的状态条，占 4 列宽，一个页面建议只放一块。
- 删掉数组里某一项，磁贴就没了；加一项就多一块，网格会自动铺平。

### 状态查询说明

公开接口返回的是服务器 list ping 结果，约有几分钟缓存，不是秒级在线人数。
服务器若开了防火墙 / 代理屏蔽外部状态探测，会显示离线或不可用，但游戏里可能仍能进。
想完全可控就把 `server.api` 指向自己的接口，返回
`{ online, players:{online,max}, version, latency }` 即可。

## 壁纸

`bg/` 内 6 张均为 3840×2160、16:9 横屏，约 6.5 MB，文件名用 ASCII 避免 CDN 对中文路径二次编码。
图片版权归原作者所有，正式公开站点建议替换为自己持有使用权的图。

## 本地预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```
