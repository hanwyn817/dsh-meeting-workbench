import { AiError } from './ai-error.js'

const KEY = 'meeting-workbench/openai'

function credentials(ctx) {
  const service = ctx.get ? ctx.get('credentials') : ctx.credentials
  if (!service?.readRecord) throw new AiError('credential_unavailable', 'DSH 凭据存储不可用。')
  return service
}

function endpoint(ai) {
  let url
  try { url = new URL(ai.customUrl.trim()) } catch {}
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new AiError('invalid', '请填写 HTTPS Base URL，不要包含密钥、查询参数或片段。')
  return url.href.replace(/\/+$/, '') + '/chat/completions'
}

export function customTarget(ai) {
  const model = String(ai.customModel || '').trim()
  if (!model) throw new AiError('invalid', '请填写自定义模型 ID。')
  if (ai.customLimit && (!Number.isSafeInteger(Number(ai.customLimit)) || Number(ai.customLimit) < 1))
    throw new AiError('invalid', '输出上限应为正整数或留空。')
  return { provider: 'openai-compatible', model, endpoint: endpoint(ai) }
}

async function readKey(ctx, url) {
  const record = await credentials(ctx).readRecord(KEY)
  if (record?.kind !== 'grant' || record.payload?.url !== url || !record.payload.secret)
    throw new AiError('ai_unavailable', '首次使用或更改 Base URL 后，请填写 API Key。')
  return record.payload.secret
}

export async function configureCustom(ctx, ai, key) {
  const { endpoint: url } = customTarget(ai)
  const secret = key?.trim()
  if (!secret) { await readKey(ctx, url); return }
  const service = credentials(ctx)
  if (!service.modifyRecord) throw new AiError('credential_unavailable', 'DSH 无法保存 API Key。')
  await service.modifyRecord(KEY, async () => ({ kind: 'grant', payload: { url, secret } }))
}

export async function clearCustom(ctx) {
  await credentials(ctx).deleteRecord(KEY)
  return { cleared: true }
}

// Never include the response body, prompt or Authorization header in errors.
export async function chatCompletion(ctx, target, { system, prompt, maxTokens, signal }) {
  const secret = await readKey(ctx, target.endpoint)
  const official = new URL(target.endpoint).hostname === 'api.openai.com'
  const body = {
    model: target.model,
    messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
    ...(maxTokens ? { [official ? 'max_completion_tokens' : 'max_tokens']: maxTokens } : {}),
    ...(official ? { store: false } : {}),
  }
  let response, data
  try {
    response = await fetch(target.endpoint, {
      method: 'POST', redirect: 'error', signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + secret },
      body: JSON.stringify(body),
    })
    data = await response.json()
  } catch {
    if (signal.aborted) throw new AiError('ai_timeout', '自定义模型请求超时或已取消。')
    throw new AiError('ai_failed', '无法连接自定义模型或解析响应，请检查 Base URL 和网络。')
  }
  if (!response.ok) {
    if (data?.error?.code === 'context_length_exceeded') throw new AiError('ai_context', '输入超过模型上下文。')
    if (['max_tokens','max_completion_tokens'].includes(data?.error?.param))
      throw new AiError('ai_failed', '模型拒绝 max_tokens 参数，请检查输出上限。')
    throw new AiError('ai_failed', '模型请求失败（HTTP ' + response.status + '），请检查 API Key、模型 ID 和额度。')
  }
  const choice = data?.choices?.[0]
  if (!['stop','length'].includes(choice?.finish_reason))
    throw new AiError('ai_failed', '自定义模型未正常完成，请确认模型支持 Chat Completions。')
  return { text: typeof choice.message?.content === 'string' ? choice.message.content : '', truncated: choice.finish_reason === 'length' }
}
