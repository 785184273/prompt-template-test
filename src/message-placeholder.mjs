import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts'

const ChatPromptTemplateInstance = await ChatPromptTemplate.fromMessages([
  [
    'system',
    `你是一名资深工程效率顾问，善于在多轮对话的上下文中给出具体、可执行的建议。`,
  ],
  // 这里用 MessagesPlaceholder 来承载「之前的多轮对话」
  new MessagesPlaceholder('history'),
  [
    'human',
    `这是用户本轮的新问题：{current_input}
    
    请结合上面的历史对话，一并给出你的建议。`,
  ],
])

const chatMessages = await ChatPromptTemplateInstance.formatMessages({
  // history内部可以使用数组，也可以使用对象表示，如果使用对象，则是 { role: 'human', content: 'xxxxxxx' }
  history: [
    [
      'human',
      '我们团队最近在做一个内部的周报自动生成工具。'
    ],
    [
      'ai',
      '听起来不错，可以先把数据源（Git / Jira / 运维）梳理清楚，再考虑 Prompt 模块化设计。'
    ],
    [
      'human',
      '我们已经把 Prompt 拆成了「人设」「背景」「任务」「格式」四块。'
    ],
    [
      'ai',
      '很好，接下来可以考虑把这些模块做成可复用的 PipelinePromptTemplate，方便在不同场景复用。'
    ]
  ],
  current_input: '现在我们想再优化一下多人协同编辑周报的流程，有什么建议？'
})

console.log('包含历史对话的消息数组：')
console.log(chatMessages)
