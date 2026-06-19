import { PromptTemplate, PipelinePromptTemplate } from '@langchain/core/prompts'
import { personPrompt, contextPrompt } from './pipeline-prompt-template.mjs'

// 示例：复用「人设 + 背景」模块，用于一个“季度 OKR 回顾邮件”场景

// 1. 本场景自己的任务说明模块
const okrReviewTaskPrompt = PromptTemplate.fromTemplate(`
  以下是本季度与你所在团队相关的关键事实与数据（OKR 进展、重要事件等）：
  {okr_facts}
  
  请你基于这些信息，整理一份发给 {manager_name} 的【季度 OKR 回顾邮件】，重点包含：
  1. 本季度整体达成情况（相对 OKR 的完成度）
  2. 关键成果与亮点
  3. 暴露出的主要问题 / 风险
  4. 下季度的改进方向与优先级建议
`)

// 2. 本场景自己的格式要求模块
const okrReviewFormatPrompt = PromptTemplate.fromTemplate(
  `请用 Markdown 写这封邮件，结构建议为：
  1. 邮件开头（1-2 句话的问候 + 本邮件目的）
  2. 本季度整体概览
  3. 逐条 OKR 的回顾（可分小节）
  4. 主要问题 / 风险
  5. 下季度计划与请求支持
  
  语气保持专业、克制但真诚，既让老板看到成绩，也能感受到你在主动暴露问题、寻求改进。`
)

const pipelinePrompt = new PipelinePromptTemplate({
  pipelinePrompts: [
    { name: 'persona_block', prompt: personPrompt },
    { name: 'context_block', prompt: contextPrompt },
    { name: 'okr_review_task_prompt', prompt: okrReviewTaskPrompt },
    { name: 'okr_review_format_prompt', prompt: okrReviewFormatPrompt },
  ],
  finalPrompt: PromptTemplate.fromTemplate(
    `{persona_block}
    {context_block}
    {okr_review_task_prompt}
    {okr_review_format_prompt}

    现在请生成本次的【季度 OKR 回顾邮件】：`
  )
})

const prompt = await pipelinePrompt.format({
  company_name: '星航科技',
  team_name: '数据智能平台组',
  manager_name: '刘总',
  week_range: '2025-03-10 ~ 2025-03-16',
  team_goal: '完成用户画像服务的灰度上线，并验证核心指标是否达标。',
  tone: '专业、严谨、有温度',
  okr_facts: '本季度团队完成了用户画像服务的灰度上线，并验证了核心指标是否达标。',
  manager_name: '刘总'
})

console.log('PipelinePromptTemplate2 组合后的 Prompt: \n', prompt);