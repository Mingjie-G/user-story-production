# User Story Generator - 磐石用户故事生成器

输入一段对客户/用户的自然语言描述，自动生成符合磐石风格的用户故事。

## 技术栈

- **前端**：React + Tailwind CSS + Vite
- **后端**：Node.js + Express
- **AI 模型**：DeepSeek（默认）/ GLM（可切换）

## 项目结构

```
user-story-generator/
├── client/          # 前端 React 应用
├── server/          # 后端 Express API
├── dictionary.json  # 磐石功能词典
└── README.md
```

## 功能模块

- 用户输入自然语言描述
- 生成符合磐石风格的用户故事（【用户背景】【平台用户旅程】【价值总结】）
- 支持一键复制
- 支持重新生成

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/Mingjie-G/User-story-production.git
cd User-story-production
```

### 2. 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装前端依赖
cd client && npm install && cd ..

# 安装后端依赖
cd server && npm install && cd ..
```

### 3. 配置环境变量

在 `server/` 目录下创建 `.env` 文件：

```env
PORT=3001
LLM_PROVIDER=deepseek
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=your_deepseek_api_key_here
LLM_MODEL=deepseek-chat

# 如需切换到 GLM，可改为：
# LLM_PROVIDER=glm
# LLM_BASE_URL=http://45.63.92.15:33015/api
# LLM_API_KEY=your_glm_token_here
# LLM_MODEL=glm-4
```

### 4. 启动开发服务器

```bash
# 启动后端（端口 3001）
cd server && npm run dev

# 另起终端启动前端（端口 5173）
cd client && npm run dev
```

访问 http://localhost:5173 即可使用。

## 开发步骤（Step 1~8）

| Step | 内容 | 状态 |
|------|------|------|
| Step 1 | 定义前后端接口契约 | ✅ |
| Step 2 | 构建磐石功能词典（JSON） | ✅ |
| Step 3 | 提示词工程 + GLM 结构化输出 | ✅ |
| Step 4 | 后端 API 服务 | ✅ |
| Step 5 | 前端 React 页面 | ✅ |
| Step 6 | 文本可读性规则 | ✅ |
| Step 7 | 质量与观测基线 | ✅ |
| Step 8 | 上线前检查清单 | ✅ |

## 接口说明

### POST /api/generate

**请求体：**

```json
{
  "inputText": "中科院广州能源所课题组长，项目申请书写完准备提交，但不确定创新点是否突出……",
  "sceneTag": "科研管理"
}
```

**成功响应：**

```json
{
  "success": true,
  "data": {
    "userBackground": "中科院某院长，每年组织立项...",
    "journey": [
      {
        "done": "课题申请书质量诊断",
        "story": "科研管理部门需在几天内出初步研判报告 → 调用「创新评价」对项目从选题重要性、创新性等维度自动评估 → 替代人工逐条梳理 → 形成初步结论供专家讨论",
        "tool": "创新评价"
      }
    ],
    "valueSummary": "从依赖人工经验的主观评审，变成有据可查、可回溯的结构化决策流程。"
  }
}
```

**错误响应：**

```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "输入文本不能为空",
    "requestId": "req_xxx",
    "retryable": false
  }
}
```

## 许可

MIT License
