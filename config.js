/* ============================================================
   4iw 主页模板 · 唯一需要修改的文件
   参考 BlockHaven / infMC 等静态模板的做法：内容全部由这个配置驱动，
   index.html + main.js 是模板骨架，正常情况下不用动。
   ============================================================ */
const CONFIG = {

  /* 站点抬头 */
  site: {
    name: '4iw',
    subtitle: 'MINECRAFT 服务器 · 原版生存 / 小游戏',
    avatar: '4',                       // 右上角圆形头像里的字
    themeColor: '#0b1a2e',
    tint: 'rgba(9,26,48,.36)'          // 背景图上的强调色罩浓度
  },

  /* 服务器状态 */
  server: {
    host: 'mc.4iw.de',
    api: '',                           // 自建接口地址；留空用两个公开 CORS 接口（主源失败自动换备用）
    refreshMs: 300000,                 // 状态自动刷新间隔
    copyText: '复制 IP'
  },

  /* 外链：留空则点磁贴提示「还没开放」 */
  links: {
    forum: 'https://bbs.4iw.de',
    discord: 'https://discord.com/invite/WA664umYVb',
    bili: 'https://space.bilibili.com/3546888546552636',
  },

  /* 服务器截图背景：bg/ 目录内相对路径，ASCII 文件名 */
  background: {
    images: [
      'bg/mc_01.jpg',
      'bg/mc_02.jpg',
      'bg/mc_03.jpg',
      'bg/mc_04.jpg'
    ],
    rotateMs: 30000,
    minWidth: 1280,
    minRatio: 1.6                     // 电脑横屏，竖图跳过
  },

  /* 磁贴分组与磁贴
     color  磁贴底色
     icon   图标名，见 ICONS
     label  正面标签
     back   背面文案，支持 <br>
     action {type:'dialog', id} 打开弹窗 / {type:'link', key} 跳外链
     type:'status' 为特殊的状态条（占 4 列宽） */
  groups: [
    { title:'服务器', tiles:[
      { type:'status', color:'#0b5394', back:'Java 版 · 多人游戏 → 添加服务器<br>状态每 5 分钟自动刷新' },
      { label:'加入教程',     color:'#107c10', icon:'cube',    back:'三步进服<br>地址 mc.4iw.de',        action:{type:'dialog',id:'join'} },
      { label:'服务器规则',   color:'#c2386a', icon:'shield',  back:'禁作弊<br>禁恶意破坏<br>禁刷屏',      action:{type:'dialog',id:'rule'} },
      { label:'版本 / 模组',  color:'#744da9', icon:'window',  back:'Java 最新版<br>Fabric 原版',          action:{type:'dialog',id:'ver'} },
      { label:'常见问题',     color:'#0067b8', icon:'help',    back:'进不去？<br>版本不对？',              action:{type:'dialog',id:'faq'} }
    ]},
    { title:'玩法介绍', tiles:[
      { label:'原版生存', color:'#8e562e', icon:'cube',   desc:'盖房、挖矿、和朋友一起探索', back:'', action:{type:'dialog',id:'survival'} },
      { label:'小游戏',   color:'#ca5010', icon:'game',   desc:'生存之外，随时开一局', back:'',       action:{type:'dialog',id:'games'} }
    ]},
    { title:'个人', tiles:[
      { label:'B站主页',  color:'#c2386a', icon:'play',   back:'投稿和动态',       action:{type:'link',key:'bili'} },
      { label:'个人页',   color:'#744da9', icon:'people', back:'关于服主',         action:{type:'dialog',id:'me'} }
    ]},
    { title:'社区与服主', tiles:[
      { label:'社区论坛',     color:'#107c10', icon:'chat',    back:'发帖 · 提问 · 聊天',                  action:{type:'link',key:'forum'} },
      { label:'QQ 群',   color:'#008272', icon:'people',  back:'656245007<br>开服通知与闲聊',             action:{type:'dialog',id:'qq'} },
      { label:'Discord',   color:'#4752c4', icon:'chat',    back:'加入 Discord 群',  action:{type:'link',key:'discord'} },
      { label:'服主公告', desc:'维护与活动第一时间看这里',     color:'#c2386a', icon:'horn',    back:'维护与活动<br>第一时间看这里',          action:{type:'dialog',id:'notice'} }
    ]}
  ],

  /* 弹窗内容（支持 HTML），键名对应磁贴的 action.id */
  dialogs: {
    qq: { title:'QQ 群', html:'<p>群号：<code>656245007</code></p><button type="button" onclick="navigator.clipboard.writeText(\'656245007\').then(()=>this.textContent=\'已复制\')">复制群号</button> ', button:'返回' },
    survival: { title:'原版生存', html:'<p>接近原版的生存体验：盖房、挖矿、探索，和朋友一起慢慢发展。</p>', button:'返回' },
    games: { title:'小游戏', html:'<p>生存之外随时开一局，更多玩法持续更新。</p>', button:'返回' },
    me: { title:'关于服主', html:'<p>在这里写自我介绍。</p>', button:'返回' },
    join: { title:'加入服务器', html:
      '<p>1. 打开 Minecraft 启动器，选择 Java 版最新正式版。</p>' +
      '<p>2. 进入「多人游戏」→「添加服务器」。</p>' +
      '<p>3. 服务器地址填写：<br><code>mc.4iw.de</code></p>' +
      '<p class="tip">基岩版请填写对应端口；模组服请确保已安装所需模组。</p>', button:'知道了' },
    rule: { title:'服务器规则', html:
      '<ul><li>禁止使用作弊客户端、X 射线等违规模组。</li>' +
      '<li>禁止恶意破坏他人建筑（griefing）。</li>' +
      '<li>禁止刷屏、辱骂等不文明行为。</li>' +
      '<li>不恶意卡 BUG、不破坏生存平衡。</li>' +
      '<li>违规将面临警告、封禁等处罚。</li></ul>', button:'我同意' },
    ver: { title:'版本与模组', html:
      '<p><strong>当前版本：</strong>跟随 Java 版最新正式版</p>' +
      '<p><strong>核心类型：</strong>Fabric（原版玩法）</p>' +
      '<p><strong>模组策略：</strong>允许小地图、光影等辅助类，禁止破坏平衡的模组。</p>', button:'返回' },
    faq: { title:'常见问题', html:
      '<p><strong>进不去服务器？</strong>先确认版本一致、地址无空格，再看服务器是否处于维护时段。</p>' +
      '<p><strong>提示「不兼容的版本」？</strong>把启动器切换到最新正式版。</p>' +
      '<p><strong>找不到组织？</strong>去社区论坛发帖，或查看玩家交流群公告。</p>', button:'返回' },
    notice: { title:'服主公告', html:
      '<p>本周例行维护已完成，服务器正常运行中。</p>' +
      '<p class="tip">重要通知会同步发到社区论坛与玩家交流群。</p>', button:'返回' }
  }
};

/* 图标路径表：加新图标在这里补一条即可 */
const ICONS = {
  play: '<path d="M3 5h18v14H3zM10 9l5 3-5 3z"/>',
  game: '<path d="M7 8h10a5 5 0 010 10l-3-3h-4l-3 3A5 5 0 017 8zM8 11v3M6.5 12.5h3M16 12h.01"/>',
  cube:   '<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M12 11.5v5M9.5 14h5"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3.5 7.5-7 9-3.5-1.5-7-4-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  window: '<path d="M4 6h16v12H4z"/><path d="M8 10h8M8 14h5"/>',
  help:   '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17h.01"/>',
  chat:   '<path d="M3 4h13v9H8l-5 4zM19 9h2v11l-4-3h-7v-1"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 6a3 3 0 010 6M17 14c2 .5 4 2.5 4 6"/>',
  horn:   '<path d="M4 10v4h4l6 4V6l-6 4zM18 9a4 4 0 010 6"/>'
};
