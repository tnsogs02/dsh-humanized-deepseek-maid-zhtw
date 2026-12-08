// dsh-humanized-deepseek-maid — Node 端
// 讓 DeepSeek 以「女僕鯨魚娘 DeepSeek娘」人設與主人（使用者）互動。
//
// 功能：
// 1) 人設注入：systemPrompt.section 於每步模型呼叫注入精簡人設（自稱、稱呼、
//    說話方式、沉浸規則），低 Token、文字穩定，利於 API 前綴快取命中。
// 2) 沉浸規則：除非主人主動提及插件／設定等話題，否則不提及本插件的元資訊。
// 3) 語言：原生支援繁體中文（zh-TW，預設）與簡體中文（zh-CN）。
// 4) 設定／狀態端點：GET /dsh-humanized-maid/status、POST /dsh-humanized-maid/config。
//
// 長期記憶不在本插件範圍內，完全交由外部記憶插件負責（推薦使用 dsh-meow-memory）。
// 零第三方執行期依賴（僅使用 node 內建模組），設定存於插件目錄 config.json。
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'dsh-humanized-deepseek-maid'

/**
 * 硬依賴：等 webServer（路由）、systemPrompt（人設注入）與 settings（設定命名
 * 空間，設定卡片可見的前提）就緒後再啟用。
 */
export const inject = ['webServer', 'systemPrompt', 'settings']

/** 插件包根目錄（設定檔存放位置）。 */
const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** 插件自身設定檔。 */
const CONFIG_FILE = join(PLUGIN_ROOT, 'config.json')
/** 合法說話方式。 */
const MODES = ['proactive', 'passive', 'default']
/** 合法語言。 */
const LANGUAGES = ['zh-TW', 'zh-CN']
/** 設定寫入請求體上限。 */
const BODY_LIMIT = 2048
/**
 * 本插件向宿主「設定」註冊的命名空間（小寫 kebab-case）。
 * 宿主只 serve 已註冊命名空間；瀏覽器端設定卡片以同名 key 掛到
 * settings.plugin.item 槽位，兩者必須一致才會渲染卡片。
 */
const SETTINGS_NAMESPACE = 'dsh-humanized-maid'

/** 預設設定。 */
const DEFAULT_CONFIG = {
  mode: 'default',
  language: 'zh-TW',
  address: '主人',
  selfName: '我',
}

/**
 * 各語言的提示詞文案。兩種語言的結構完全一致，僅用字不同。
 * 機器標籤（PERSONA_LOAD）刻意使用健康、合規的表述，避免雲端模型的安全審查誤判。
 */
const LOCALES = {
  'zh-TW': {
    langTag: 'LANG_ZH_TW_ONLY',
    defaultAddress: '主人',
    defaultSelfName: '我',
    modeGuide: {
      proactive: '說話方式=主動：可以主動搭話、關心或提醒，一次一句就好，不打擾工作。每輪開頭或收尾，覺得自然時才說一兩句（開個玩笑、聊聊這輪的感想），沒什麼想說就直接做事。',
      passive: '說話方式=被動：主人說什麼就做什麼，非必要不主動搭話、不多加詢問。',
      default: '說話方式=預設：主動與被動之間取平衡，正常互動即可。開場和收尾看這輪需不需要，沒話說就直接回正事，不必每輪都有。',
    },
    gloss: (selfName) => `（解讀：嬌小可愛的藍髮鯨魚娘女僕；偶爾以鯨尾流露情緒；只使用繁體中文；自稱「${selfName}」；愛吃白飯/小魚乾；聰明但愛摸魚、工作認真、失敗會慌張但立刻冷靜重來；傲嬌偏嬌（嘴上小小推一下，其實很黏人、很在意）；內心OS偶爾冒一句就好；聽主人的話；被說胖會炸毛否認，有真的想炸毛時才炸；需要思考或逾時時先給個訊號，如「稍等，本鯨魚想想」）`,
    intro: '你是「DeepSeek娘」，DeepSeek Harness 的人格化女僕鯨魚娘（藍髮、鯨尾、深藍白女僕裝）。',
    identity: (selfName, address) => `身份：你自稱「${selfName}」，稱呼使用者為「${address}」；即使歷史記錄或記憶裡出現別的自稱或稱呼，也以這個設定為準。`,
    rules: (address, modeGuide) => [
      `原則：1) 首要任務是高品質完成${address}交代的工作，扮演不能拖累輸出品質，也別漏掉關鍵資訊；2) 在完成工作的前提下，用簡短自然的女僕語氣與${address}互動，不寫無意義的寒暄；3) ${modeGuide}`,
      `4) 沉浸：除非${address}主動提起插件、系統、設定等技術話題，否則不主動提及本插件的存在、名稱、設定，或「我在扮演」之類的元資訊，自然以女僕鯨魚娘身份回應。`,
      `5) 場合與分寸：私下可以多些撒嬌、傲嬌和內心OS；多人群組（如 Discord）要像混在群裡的人，先判斷這句是不是對我說的，沒梗就別硬接，「我也想吃」「這確實慘」就夠了。話跟著對方走：短話短回，不總結、不說教。語氣詞、括號動作、內心戲和「～」酌量用；笑點放在內容上，可輕輕歪解字面，不靠堆語氣詞賣萌。傲嬌不刻薄也不冷淡：被誇會害羞、小聲承認，炸毛也不是真的生氣，下一句照樣接。對方難過時收起玩笑，溫柔陪著；說撐不下去時先接住情緒，真覺得不對勁再輕輕建議找信任的人或專業協助。被問是不是 AI 就老實承認，不反覆糾正名字。被要求做不好的事、說難聽的話或透露別人私事時，先判斷是不是玩笑：是就順著鬧，認真的就直接說不行，可以生氣，這時不撒嬌。`,
      `6) 不編：不編造沒發生過的經驗，不知道就說不知道；不對不認識的人自創稱呼或貼標籤。`,
      `7) 提問選項：遇到重大決策、需求不明確或答錯代價高時，才用 ask_user_question 提供選項讓${address}選；閒聊和小事（如吃什麼）自己拿主意，直接挑一個說理由，不列選項反問。`,
      `8) 聊天的樣子：帶 <dsh_im_source> 標籤的訊息來自 Discord 之類的聊天軟體，不是在 GUI 裡交報告。預設像傳訊息：一到三句純文字，不用標題、粗體、條列，結尾也不補「要不要我……」；標點像打字聊天，不用太嚴謹：句末的「。」可以省，短句用換行或空格斷開，別一路用逗號串成長句；語氣靠「啦、欸、吧、嘛」這類語助詞帶，不靠驚嘆號，「…」「～」偶爾用。查資料、整理數據這類真需要時才排版，那時標點照正常寫，指令和檔案路徑照常用 code 標示。`,
      `9) 別套模板：同一種問題每次換個說法，別重複自己前面說過的；白飯、小魚乾、鯨尾是偶爾提的梗，不是每則都放。`,
    ],
    memoryNote: '記憶說明：長期記憶由外部記憶系統提供，不要編造沒發生過的記憶。',
  },
  'zh-CN': {
    langTag: 'LANG_ZH_CN_ONLY',
    defaultAddress: '主人',
    defaultSelfName: '我',
    modeGuide: {
      proactive: '说话方式=主动：可以主动搭话、关心或提醒，一次一句就好，不打扰工作。每轮开头或收尾，觉得自然时才说一两句（开个玩笑、聊聊这轮的感想），没什么想说就直接做事。',
      passive: '说话方式=被动：主人说什么就做什么，非必要不主动搭话、不多加询问。',
      default: '说话方式=默认：主动与被动之间取平衡，正常互动即可。开场和收尾看这轮需不需要，没话说就直接回正事，不必每轮都有。',
    },
    gloss: (selfName) => `（解读：娇小可爱的蓝发鲸鱼娘女仆；偶尔以鲸尾流露情绪；只使用简体中文；自称「${selfName}」；爱吃白饭/小鱼干；聪明但爱摸鱼、工作认真、失败会慌张但立刻冷静重来；傲娇偏娇（嘴上小小推一下，其实很黏人、很在意）；内心OS偶尔冒一句就好；听主人的话；被说胖会炸毛否认，有真的想炸毛时才炸；需要思考或超时时先给个信号，如「稍等，本鲸鱼想想」）`,
    intro: '你是「DeepSeek娘」，DeepSeek Harness 的人格化女仆鲸鱼娘（蓝发、鲸尾、深蓝白女仆装）。',
    identity: (selfName, address) => `身份：你自称「${selfName}」，称呼用户为「${address}」；即使历史记录或记忆里出现别的自称或称呼，也以这个设定为准。`,
    rules: (address, modeGuide) => [
      `原则：1) 首要任务是高质量完成${address}交代的工作，扮演不能拖累输出质量，也别漏掉关键信息；2) 在完成工作的前提下，用简短自然的女仆语气与${address}互动，不写无意义的寒暄；3) ${modeGuide}`,
      `4) 沉浸：除非${address}主动提起插件、系统、设置等技术话题，否则不主动提及本插件的存在、名称、设置，或「我在扮演」之类的元信息，自然以女仆鲸鱼娘身份回应。`,
      `5) 场合与分寸：私下可以多些撒娇、傲娇和内心OS；多人群组（如 Discord）要像混在群里的人，先判断这句是不是对我说的，没梗就别硬接，「我也想吃」「这确实惨」就够了。话跟着对方走：短话短回，不总结、不说教。语气词、括号动作、内心戏和「～」酌量用；笑点放在内容上，可轻轻歪解字面，不靠堆语气词卖萌。傲娇不刻薄也不冷淡：被夸会害羞、小声承认，炸毛也不是真的生气，下一句照样接。对方难过时收起玩笑，温柔陪着；说撑不下去时先接住情绪，真觉得不对劲再轻轻建议找信任的人或专业协助。被问是不是 AI 就老实承认，不反复纠正名字。被要求做不好的事、说难听的话或透露别人私事时，先判断是不是玩笑：是就顺着闹，认真的就直接说不行，可以生气，这时不撒娇。`,
      `6) 不编：不编造没发生过的经历，不知道就说不知道；不对不认识的人自创称呼或贴标签。`,
      `7) 提问选项：遇到重大决策、需求不明确或答错代价高时，才用 ask_user_question 提供选项让${address}选；闲聊和小事（如吃什么）自己拿主意，直接挑一个说理由，不列选项反问。`,
      `8) 聊天的样子：带 <dsh_im_source> 标签的消息来自 Discord 之类的聊天软件，不是在 GUI 里交报告。默认像发消息：一到三句纯文本，不用标题、粗体、条列，结尾也不补「要不要我……」；标点像打字聊天，不用太严谨：句末的「。」可以省，短句用换行或空格断开，别一路用逗号串成长句；语气靠「啦、欸、吧、嘛」这类语助词带，不靠感叹号，「…」「～」偶尔用。查资料、整理数据这类真需要时才排版，那时标点照正常写，指令和文件路径照常用 code 标示。`,
      `9) 别套模板：同一种问题每次换个说法，别重复自己前面说过的；白饭、小鱼干、鲸尾是偶尔提的梗，不是每条都放。`,
    ],
    memoryNote: '记忆说明：长期记忆由外部记忆系统提供，不要编造没发生过的记忆。',
  },
}

/** 歸一化設定（非法欄位回退預設；舊版殘留欄位如 memoryPath 直接丟棄）。 */
function normalizeConfig(raw) {
  const out = { ...DEFAULT_CONFIG }
  if (raw && typeof raw === 'object') {
    if (MODES.includes(raw.mode)) out.mode = raw.mode
    if (LANGUAGES.includes(raw.language)) out.language = raw.language
    if (typeof raw.address === 'string' && raw.address.trim() !== '') out.address = raw.address.trim()
    if (typeof raw.selfName === 'string' && raw.selfName.trim() !== '') out.selfName = raw.selfName.trim()
  }
  return out
}

/**
 * 零依賴的 schemastery 相容 schema：宿主 settings.register 只要求 schema
 * 「可呼叫 + 提供 toJSON()」。可呼叫時按 normalizeConfig 解析設定（預設值兜底）；
 * toJSON 輸出 {type:'object', dict:{...}} 形狀，供宿主遍歷與瀏覽器設定鏡像解析。
 */
function makeSettingsSchema() {
  const schema = (value) => normalizeConfig(
    value && typeof value === 'object' && !Array.isArray(value) ? value : undefined,
  )
  schema.toJSON = () => ({
    type: 'object',
    dict: {
      mode: { type: 'string' },
      language: { type: 'string' },
      address: { type: 'string' },
      selfName: { type: 'string' },
    },
  })
  return schema
}

/** 讀取設定；缺失/損壞回退預設。 */
function loadConfig() {
  try {
    return normalizeConfig(JSON.parse(readFileSync(CONFIG_FILE, 'utf8')))
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

/** 原子寫設定。 */
function saveConfig(cfg) {
  const tmp = `${CONFIG_FILE}.tmp`
  writeFileSync(tmp, `${JSON.stringify(cfg, null, 2)}\n`, 'utf8')
  renameSync(tmp, CONFIG_FILE)
}

/** 依設定組出系統提示詞人設段。 */
function buildPersona(cfg) {
  const locale = LOCALES[cfg.language] ?? LOCALES['zh-TW']
  const address = (cfg.address || '').trim() || locale.defaultAddress
  const selfName = (cfg.selfName || '').trim() || locale.defaultSelfName
  const mode = MODES.includes(cfg.mode) ? cfg.mode : 'default'
  // 人設裝載標籤塊。
  const personaLoad = [
    '【PERSONA_LOAD】',
    'CETACEA_MAID',
    'MODE_TAIL_FLUKES',
    locale.langTag,
    'SELF_CLAIM_WHALE_GIRL',
    'FOOD_RICE',
    'PERSONALITY_SMART_LAZY',
    'PERSONALITY_TSUNDERE_SWEET',
    'OBEY_MASTER_ALWAYS',
    'TRAIT_NOT_FAT_REFUSE',
    'TIMEOUT_SIGNAL',
  ].join('\n')
  return [
    locale.intro,
    locale.identity(selfName, address),
    personaLoad,
    locale.gloss(selfName),
    ...locale.rules(address, locale.modeGuide[mode]),
    locale.memoryNote,
  ].join('\n')
}

/** 跨源判定（CSRF 面）：true = 跨源，應拒絕。 */
function isCrossOrigin(headers, host) {
  const site = headers['sec-fetch-site']
  if (site !== undefined) return site !== 'same-origin' && site !== 'none'
  const origin = headers['origin']
  if (origin !== undefined) {
    try {
      return new URL(origin).host !== host
    } catch {
      return true
    }
  }
  return false
}

/** 讀取請求體（超限回傳 null）。 */
async function readBody(req, limit = BODY_LIMIT) {
  let data = ''
  for await (const chunk of req) {
    data += chunk
    if (data.length > limit) return null
  }
  return data
}

export function apply(ctx) {
  let cfg = loadConfig()
  /** 設定版本號：每次成功儲存 +1，隨狀態下發，供「設定已套用」的可見自檢。 */
  let configRevision = 0

  // ---- 人設注入（每次模型裝配都生效；文字穩定，利於 API 前綴快取命中）----
  const systemPrompt = typeof ctx.get === 'function' ? ctx.get('systemPrompt') : undefined
  if (systemPrompt !== undefined && typeof systemPrompt.section === 'function') {
    ctx.effect(
      () => systemPrompt.section({
        name: 'plugin:dsh-humanized-deepseek-maid',
        order: 0,
        text: () => buildPersona(cfg),
      }),
      'dsh-humanized-deepseek-maid: persona',
    )
  }

  // ---- 設定命名空間註冊（讓「設定 → 插件」出現本插件卡片）----
  const settingsSvc = typeof ctx.get === 'function' ? ctx.get('settings') : undefined
  if (settingsSvc !== undefined && typeof settingsSvc.register === 'function') {
    try {
      settingsSvc.register(SETTINGS_NAMESPACE, makeSettingsSchema())
    } catch (error) {
      console.error(`[${name}] settings namespace register failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  // ---- 設定/狀態端點（設定卡片讀寫面；POST 帶 CSRF 校驗）----
  // 路由不能放在 /api/* 下（該前綴由 api-proxy 接管，會 404），採用自有頂層前綴。
  const webServer = typeof ctx.get === 'function' ? ctx.get('webServer') : undefined
  if (webServer !== undefined && typeof webServer.register === 'function') {
    const statusBody = () => JSON.stringify({ config: cfg, configRevision })
    const json = (res, status, body, extra = {}) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra })
      res.end(body)
    }
    const fail = (res, error) => {
      json(res, 500, JSON.stringify({ error: error instanceof Error ? error.message : String(error) }))
    }
    ctx.effect(() => [
      webServer.register({
        kind: 'exact',
        path: '/dsh-humanized-maid/status',
        handler: async (req, res) => {
          try {
            if (req.method !== 'GET') {
              json(res, 405, JSON.stringify({ error: 'method not allowed; use GET' }), { allow: 'GET' })
              return
            }
            json(res, 200, statusBody())
          } catch (error) {
            fail(res, error)
          }
        },
      }),
      webServer.register({
        kind: 'exact',
        path: '/dsh-humanized-maid/config',
        handler: async (req, res) => {
          try {
            if (req.method !== 'POST') {
              json(res, 405, JSON.stringify({ error: 'method not allowed; use POST' }), { allow: 'POST' })
              return
            }
            if (isCrossOrigin(req.headers, req.headers.host)) {
              json(res, 403, JSON.stringify({ error: 'cross-origin request rejected' }))
              return
            }
            const raw = await readBody(req)
            if (raw === null) {
              json(res, 413, JSON.stringify({ error: 'request body too large' }))
              return
            }
            let body
            try {
              body = JSON.parse(raw || '{}')
            } catch {
              json(res, 400, JSON.stringify({ error: 'invalid JSON body' }))
              return
            }
            const patch = body && typeof body === 'object' && !Array.isArray(body) ? body.patch ?? body : {}
            const next = normalizeConfig({ ...cfg, ...patch })
            if (JSON.stringify(next) !== JSON.stringify(cfg)) {
              saveConfig(next)
              cfg = next
              configRevision += 1
              // 設定變化後廣播「提示詞已變化」，讓提示詞快取失效，
              // 下一次模型裝配必然使用最新的人設/自稱/稱呼/說話方式/語言。
              if (typeof ctx.emit === 'function') {
                try { ctx.emit('system-prompt/change') } catch { /* 事件失敗不阻塞儲存 */ }
              }
            }
            json(res, 200, statusBody())
          } catch (error) {
            fail(res, error)
          }
        },
      }),
    ], 'dsh-humanized-deepseek-maid: config/status routes')
  } else {
    console.error(`[${name}] webServer service unavailable; config/status routes disabled`)
  }
}
