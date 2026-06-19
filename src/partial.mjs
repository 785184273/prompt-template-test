import dotenv from 'dotenv'
import { ChatOpenAI } from '@langchain/openai'
import path from 'path'
import { PromptTemplate, PipelinePromptTemplate } from '@langchain/core/prompts'

const __dirname = import.meta.dirname

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const model = new ChatOpenAI({
  model: process.env.OPEN_AI_MODEL,
  apiKey: process.env.OPEN_AI_API_KEY,
  configuration: {
    baseURL: process.env.OPEN_AI_BASE_URL
  }
})

/**
 * 定义每个阶段的提示词模板
 */

// 第一阶段： persona_block
export const personPrompt = PromptTemplate.fromTemplate(
  `你是一名资深工程团队负责人，写作风格：{tone}。
你擅长把枯燥的技术细节写得既专业又有温度。\n`
)

// 第二阶段： context_block
export const contextPrompt = PromptTemplate.fromTemplate(
  `公司：{company_name}
  部门：{team_name}
  直接汇报对象：{manager_name}
  本周时间范围：{week_range}
  本周部门核心目标：{team_goal}\n`
)

// 第三阶段： task_block
export const taskPrompt = PromptTemplate.fromTemplate(
  `以下是本周团队的开发活动（Git / Jira 汇总）：
  {dev_activities}
  
  请你从这些原始数据中提炼出：
  1. 本周整体成就亮点
  2. 潜在风险和技术债
  3. 下周重点计划建议\n`
)

// 第四阶段： format_block
const formatPrompt = PromptTemplate.fromTemplate(
  `请用 Markdown 输出周报，结构包含：
  1. 本周概览（2-3 句话的 Summary）
  2. 详细拆分（按模块或项目分段）
  3. 关键指标表格，表头为：模块 | 亮点 | 风险 | 下周计划
  
  注意：
  - 尽量引用一些具体数据（如提交次数、完成的任务编号）
  - 语气专业，但可以偶尔带一点轻松的口吻，符合 {company_values}。
  `
)

// 第五阶段： final_block
const finalPrompt = PromptTemplate.fromTemplate(
  `{persona_block}
  {context_block}
  {task_block}
  {format_block}
  
  现在请生成本周的最终周报：`
)

/**
 * 组合成 PipelinePromptTemplate
 */
const pipelinePrompt = new PipelinePromptTemplate({
  pipelinePrompts: [
    { name: 'persona_block', prompt: personPrompt },
    { name: 'context_block', prompt: contextPrompt },
    { name: 'task_block', prompt: taskPrompt },
    { name: 'format_block', prompt: formatPrompt },
  ],
  finalPrompt: finalPrompt
})

/**
 * 部分填充 Prompt
 */
const partialPipelinePrompt = await pipelinePrompt.partial({
  company_name: '星航科技',
  team_name: '数据智能平台组',
  manager_name: '刘总',
  company_values: '专业、严谨、有温度',
  tone: '专业、严谨、有温度'
})

/**
 * 格式化 Prompt
 */
const prompt = await partialPipelinePrompt.format({
  week_range: '2025-03-10 ~ 2025-03-16',
  team_goal: '完成用户画像服务的灰度上线，并验证核心指标是否达标。',
  dev_activities:
    '- 阿兵：完成用户画像服务的 Canary 发布与回滚脚本优化，提交 27 次，相关任务：DATA-321 / DATA-335\n' +
    '- 小李：接入埋点数据，打通埋点 → Kafka → DWD → 画像服务的全链路，提交 22 次\n' +
    '- 小赵：完善画像服务的告警与Dashboard，新增 8 个告警规则，提交 15 次\n' +
    '- 小周：配合产品输出 A/B 实验报表，支持 3 条对外汇报用数据'
})

const prompt1 = await partialPipelinePrompt.format({
  week_range: '2025-02-17 ~ 2025-02-23',
  team_goal: '打通 CI/CD 可观测链路，并推动落地到核心服务。',
  dev_activities:
      '- 阿俊：完成流水线执行数据的链路追踪接入\n' +
      '- 小白：梳理核心服务发布流程，补齐变更记录\n' +
      '- 小七：研发发布回滚一键脚本 PoC 版本',
})

console.log('Partial PipelinePromptTemplate 组合后的 Prompt: \n', prompt);

console.log('--------------------------------');

console.log('Partial PipelinePromptTemplate 组合后的 Prompt1: \n', prompt1);