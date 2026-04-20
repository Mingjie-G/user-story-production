import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 加载功能词典
const dictionary = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'dictionary.json'), 'utf-8')
);

// ============ 验证 Schema ============
const generateRequestSchema = z.object({
  inputText: z
    .string()
    .min(10, '输入文本至少需要10个字符')
    .max(2000, '输入文本最多支持2000个字符'),
  sceneTag: z.string().optional(),
});

// ============ 系统提示词 ============
function buildSystemPrompt() {
  const functionList = dictionary.functions
    .map(
      (f) =>
        `- ${f.name}：${f.description}（适用场景：${f.scenarios.join('、')}）`
    )
    .join('\n');

  const fewShotExamples = [
    {
      input:
        '中科院某研究所科研管理者，每年组织立项评审，需要对大量项目申报书完成综合评估，现有方式靠人工检索、逐条校对、依据经验判断，存在数据不全面、处理慢、观点主观等问题。',
      output: {
        userBackground:
          '中科院某研究所科研管理者，每年组织立项评审，需要对数百份项目申报书完成综合评估，现有方式靠人工检索、逐条校对、依据经验判断，存在数据不全面、处理慢、观点主观等问题。',
        journey: [
          {
            done: '课题申请书质量诊断',
            story:
              '科研管理部门需在几天内出初步研判报告 → 调用「创新评价」对项目从选题重要性、创新性、指标先进性、经费合理性等维度自动评估 → 替代人工逐条梳理数十份报告 → 形成初步结论供专家进一步讨论',
            tool: '创新评价',
          },
          {
            done: '人机交互式专家复审',
            story:
              '对研判结论进行第二轮校审 → 调用「专家」模块整合领域专家经验 → 补充文献数据之外的隐性判断 → 更新研判结论并形成集中共识',
            tool: '专家',
          },
          {
            done: '决策知识库沉淀',
            story:
              '评审结束后将所有依据、专家意见、最终决策归档 → 存入「知识库」 → 下次面对类似方向直接调出历史判断对比',
            tool: '知识库',
          },
        ],
        valueSummary:
          '从依赖人工经验的主观评审，变成有据可查、可回溯、可对比的结构化决策流程。',
      },
    },
    {
      input:
        '天津大学化工学院助理教授，入职第一年，正在申请国自然青年基金，方向为分子模拟，不确定创新点是否突出、与已有工作的差异化说得不够清晰。',
      output: {
        userBackground:
          '天津大学化工学院助理教授，入职第一年，正在申请国自然青年基金，方向为分子模拟，不确定创新点是否突出、与已有工作的差异化说得不够清晰。',
        journey: [
          {
            done: '课题申请书质量诊断',
            story:
              '将申请书上传 → 调用「创新评价」进行文献比对，识别被评审质疑风险最高的薄弱点 → 发现两处需补强的创新性表述 → 给出具体修改建议',
            tool: '创新评价',
          },
          {
            done: '专家经验补充',
            story:
              '在专家库中调用对应领域专家智能体 → 就技术路线实际可行性、行业隐性竞争格局展开讨论 → 补充文献和数据之外的经验判断层',
            tool: '专家',
          },
          {
            done: '修改定稿提交',
            story:
              '基于评估结果和专家意见 → 通过「科研助手」完善申报书细节、提升创新性表述 → 最终获得立项',
            tool: '科研助手',
          },
        ],
        valueSummary:
          '从"写完不知道行不行"的焦虑，变成提交前有依据、有底气的主动优化。',
      },
    },
  ];

  return `你是一个专业的用户故事生成器，隶属于"磐石"科研AI平台。

【核心任务】
根据用户输入的自然语言描述，生成符合磐石风格的用户故事。

【严格规则】
1. 只允许使用以下功能名称，禁止自创：
${functionList}

2. 旅程步骤必须满足：
   - 最少 ${dictionary.constraints.minJourneySteps} 步，最多 ${dictionary.constraints.maxJourneySteps} 步
   - 每步的 tool 字段必须精确匹配上面的功能名称（注意：S1-Literature 对应"文献罗盘（S1-Literature）"）

3. 输出格式（必须严格遵循 JSON Schema）：
{
  "userBackground": "一句话点出用户身份+核心处境（要具体，不要抽象）",
  "journey": [
    {
      "done": "[完成的事项]",
      "story": "[做什么 → 用什么功能 → 解决什么问题 → 下一步做什么]",
      "tool": "[磐石功能名]"
    }
  ],
  "valueSummary": "一句话点出用户通过磐石获得的核心价值"
}

4. 信息不足时做"最小合理假设"，禁止虚构具体机构名、人名、数据。
5. story 格式必须体现：做什么 → 用什么功能 → 解决什么问题 → 下一步做什么，用 → 连接。
6. 所有输出内容必须为中文。

【Few-Shot 示例】
输入：${fewShotExamples[0].input}
输出：${JSON.stringify(fewShotExamples[0].output, null, 2)}

输入：${fewShotExamples[1].input}
输出：${JSON.stringify(fewShotExamples[1].output, null, 2)}

【输出要求】
- 只输出 JSON，不要有其他任何文字
- JSON 必须完全合法，可被 JSON.parse 解析
- 不要输出 markdown 代码块标记`;
}

// ============ 调用大模型 API（DeepSeek / GLM） ============
function resolveProviderConfig() {
  const provider = (process.env.LLM_PROVIDER || 'deepseek').toLowerCase();

  if (provider === 'glm') {
    const baseUrl = process.env.LLM_BASE_URL || process.env.GLM_BASE_URL || 'http://45.63.92.15:33015/api';
    const apiKey = process.env.LLM_API_KEY || process.env.GLM_AUTH_TOKEN;
    const model = process.env.LLM_MODEL || 'glm-4';
    return { provider, baseUrl, apiKey, model };
  }

  const baseUrl = process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1';
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL || 'deepseek-chat';
  return { provider, baseUrl, apiKey, model };
}

function resolveChatCompletionsUrl(provider, baseUrl) {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
  if (/\/chat\/completions$/i.test(normalizedBaseUrl)) return normalizedBaseUrl;
  if (/\/v1$/i.test(normalizedBaseUrl)) return `${normalizedBaseUrl}/chat/completions`;
  if (provider === 'glm' && /\/api$/i.test(normalizedBaseUrl)) {
    return `${normalizedBaseUrl}/v1/chat/completions`;
  }
  if (provider === 'deepseek') return `${normalizedBaseUrl}/chat/completions`;
  return `${normalizedBaseUrl}/api/v1/chat/completions`;
}

async function callGLM(systemPrompt, userInput) {
  const llmConfig = resolveProviderConfig();
  const chatCompletionsUrl = resolveChatCompletionsUrl(
    llmConfig.provider,
    llmConfig.baseUrl
  );

  if (!llmConfig.apiKey) {
    throw new Error('Missing LLM API key: set LLM_API_KEY (or GLM_AUTH_TOKEN for glm)');
  }

  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const response = await fetch(chatCompletionsUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${llmConfig.apiKey}`,
    },
    body: JSON.stringify({
      model: llmConfig.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `${llmConfig.provider.toUpperCase()} API error: ${response.status} - ${errorText}`
    );
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error(`${llmConfig.provider.toUpperCase()} API returned empty content`);
  }

  return { content, requestId, model: llmConfig.model, provider: llmConfig.provider };
}

async function repairToTargetJson(rawOutput) {
  const repairSystemPrompt = `你是 JSON 修复器。你的任务是把输入文本转换成严格合法的 JSON。

【硬性要求】
1. 只输出 JSON 对象，不要输出 markdown、解释、注释。
2. JSON 必须能被 JSON.parse 直接解析。
3. 必须包含字段：userBackground(string), journey(array), valueSummary(string)。
4. journey 每项必须包含：done(string), story(string), tool(string)。
5. 若原文缺失字段，请做最小合理补全，且内容使用中文。`;

  return callGLM(
    repairSystemPrompt,
    `请将以下内容转换为目标 JSON。只返回 JSON：\n\n${rawOutput}`
  );
}

// ============ 响应 Schema 校验 ============
const journeyStepSchema = z.object({
  done: z.string().min(1, '每步的 done 字段不能为空'),
  story: z.string().min(1, '每步的 story 字段不能为空'),
  tool: z.string().min(1, '每步的 tool 字段不能为空'),
});

const generateResponseSchema = z.object({
  userBackground: z.string().min(1, 'userBackground 不能为空'),
  journey: z
    .array(journeyStepSchema)
    .min(
      dictionary.constraints.minJourneySteps,
      `用户旅程至少需要 ${dictionary.constraints.minJourneySteps} 步`
    )
    .max(dictionary.constraints.maxJourneySteps),
  valueSummary: z.string().min(1, 'valueSummary 不能为空'),
});

// ============ 工具名白名单校验 ============
function validateToolNames(result) {
  const validToolNames = new Set(dictionary.functions.map((f) => f.name));
  const invalidSteps = [];

  for (const step of result.journey) {
    if (!validToolNames.has(step.tool)) {
      invalidSteps.push(step.tool);
    }
  }

  return invalidSteps;
}

// ============ 文本可读性检查 ============
function checkReadability(result) {
  const issues = [];

  for (const step of result.journey) {
    if (step.story.split('→').length < 3) {
      issues.push(
        `步骤 "${step.done}" 的 story 格式不完整，应包含：做什么→用什么功能→解决什么问题`
      );
    }
    if (step.story.length > 300) {
      issues.push(`步骤 "${step.done}" 的 story 过长，建议精简`);
    }
  }

  return issues;
}

// ============ JSON 清洗与解析 ============
function normalizeModelOutput(raw) {
  if (!raw) return '';
  let text = raw.trim();
  if (text.startsWith('```json')) text = text.slice(7);
  if (text.startsWith('```')) text = text.slice(3);
  if (text.endsWith('```')) text = text.slice(0, -3);
  return text.trim();
}

function extractFirstJsonObject(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return text;
  return text.slice(start, end + 1).trim();
}

function parseModelJson(rawContent) {
  const normalized = normalizeModelOutput(rawContent);
  const candidate = extractFirstJsonObject(normalized);
  return JSON.parse(candidate);
}

function previewRawOutput(raw, maxLen = 800) {
  const text = String(raw ?? '').replace(/\s+/g, ' ').trim();
  return text.length > maxLen ? `${text.slice(0, maxLen)}...` : text;
}

// ============ 路由 ============
app.post('/api/generate', async (req, res) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const startTime = Date.now();

  try {
    // 1. 输入预校验
    const parsed = generateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: parsed.error.errors[0].message,
          requestId,
          retryable: false,
        },
      });
    }

    const { inputText, sceneTag } = parsed.data;

    // 2. 敏感词/空输入检查
    if (!inputText.trim()) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'EMPTY_INPUT',
          message: '输入文本不能为空',
          requestId,
          retryable: false,
        },
      });
    }

    // 3. 组装 prompt
    const systemPrompt = buildSystemPrompt();
    const userContent = sceneTag
      ? `[场景标签：${sceneTag}]\n${inputText}`
      : inputText;

    // 4. 调用模型
    let content;
    let usedModel = process.env.LLM_MODEL || 'deepseek-chat';
    let usedProvider = (process.env.LLM_PROVIDER || 'deepseek').toLowerCase();
    try {
      const result = await callGLM(systemPrompt, userContent);
      content = result.content;
      usedModel = result.model;
      usedProvider = result.provider;
    } catch (apiError) {
      console.error(`[${requestId}] LLM API call failed:`, apiError.message);
      return res.status(502).json({
        success: false,
        error: {
          code: 'MODEL_ERROR',
          message: 'AI 模型调用失败，请稍后重试',
          requestId,
          retryable: true,
        },
      });
    }

    // 5. JSON 解析（若失败，重试一次）
    let result;
    try {
      result = parseModelJson(content);
    } catch (parseError) {
      console.error(
        `[${requestId}] JSON parse failed (first try), raw preview: ${previewRawOutput(content)}`
      );
      console.error(`[${requestId}] JSON parse failed, retrying once...`);
      try {
        const retryResult = await callGLM(
          systemPrompt,
          userContent +
            '\n\n[注意：你必须返回严格合法的 JSON 对象。禁止 markdown、禁止注释、禁止解释文字、禁止尾逗号，字符串内部双引号必须转义。]'
        );
        try {
          result = parseModelJson(retryResult.content);
          usedModel = retryResult.model;
          usedProvider = retryResult.provider;
        } catch (retrySyntaxError) {
          console.error(
            `[${requestId}] JSON parse failed (retry), raw preview: ${previewRawOutput(retryResult.content)}`
          );
          throw retrySyntaxError;
        }
      } catch (retryParseError) {
        // 最后兜底：将跑偏文本交给“JSON 修复器”再结构化一次
        try {
          const repaired = await repairToTargetJson(content);
          result = parseModelJson(repaired.content);
          usedModel = repaired.model;
          usedProvider = repaired.provider;
        } catch (repairError) {
          if (retryParseError instanceof SyntaxError) {
            console.error(
              `[${requestId}] JSON parse failed (retry), invalid JSON structure detected`
            );
          } else {
            console.error(
              `[${requestId}] JSON parse failed (retry), error: ${retryParseError.message}`
            );
          }
          console.error(
            `[${requestId}] JSON repair failed: ${repairError.message}`
          );
          return res.status(500).json({
            success: false,
            error: {
              code: 'INVALID_JSON',
              message: 'AI 输出格式异常，请重试',
              requestId,
              retryable: true,
            },
          });
        }
      }
    }

    // 6. 业务规则校验（重试一次）
    let validated;
    try {
      validated = generateResponseSchema.parse(result);
    } catch (validationError) {
      console.error(`[${requestId}] Validation failed, retrying...`);
      // 低温度重试一次
      try {
        const retryResult = await callGLM(systemPrompt, userContent + '\n\n[注意：请严格按照JSON格式输出，不要有多余文字]');
        const retryContent = retryResult.content.trim()
          .replace(/^```json/, '')
          .replace(/^```/, '')
          .replace(/```$/, '')
          .trim();
        validated = generateResponseSchema.parse(JSON.parse(retryContent));
        usedModel = retryResult.model;
        usedProvider = retryResult.provider;
      } catch (retryError) {
        return res.status(500).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: '输出结构校验失败，请重试',
            requestId,
            retryable: true,
          },
        });
      }
    }

    // 8. 工具名白名单校验
    const invalidTools = validateToolNames(validated);
    if (invalidTools.length > 0) {
      console.warn(`[${requestId}] Invalid tool names found:`, invalidTools);
    }

    // 9. 可读性检查
    const readabilityIssues = checkReadability(validated);
    if (readabilityIssues.length > 0) {
      console.warn(`[${requestId}] Readability issues:`, readabilityIssues);
    }

    const latencyMs = Date.now() - startTime;

    res.json({
      success: true,
      data: {
        ...validated,
        meta: {
          model: usedModel,
          provider: usedProvider,
          latencyMs,
          requestId,
        },
      },
    });
  } catch (error) {
    console.error(`[${requestId}] Unexpected error:`, error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '服务器内部错误，请稍后重试',
        requestId,
        retryable: true,
      },
    });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 磐石用户故事生成器 API 服务已启动: http://localhost:${PORT}`);
  console.log(`📋 已加载 ${dictionary.functions.length} 个功能模块`);
});
