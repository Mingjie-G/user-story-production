import { useState, useRef } from 'react';
import { useUserStory } from '../hooks/useUserStory';

// ============ Icons ============
function IconSparkles({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}

function IconCopy({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function IconCheck({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconRefresh({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function IconAlertCircle({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  );
}

function IconLoader({ className }) {
  return (
    <svg
      className={`${className} animate-spin`}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

// ============ 格式化工具 ============
function formatResultAsText(result) {
  const lines = [
    '【用户背景】',
    result.userBackground,
    '',
    '【平台用户旅程】',
  ];

  result.journey.forEach((step, i) => {
    lines.push(`✓ ${step.done}`);
    lines.push(`[${step.story}]  |  工具：${step.tool}`);
    if (i < result.journey.length - 1) lines.push('');
  });

  lines.push('');
  lines.push('【价值总结】');
  lines.push(result.valueSummary);

  return lines.join('\n');
}

// ============ Toast ============
function Toast({ message, type = 'info', onClose }) {
  const bgClass =
    type === 'success'
      ? 'bg-primary-900 text-white'
      : type === 'error'
      ? 'bg-red-600 text-white'
      : 'bg-primary-800 text-white';

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${bgClass}`}
    >
      {type === 'success' && <IconCheck className="w-4 h-4 shrink-0" />}
      {type === 'error' && <IconAlertCircle className="w-4 h-4 shrink-0" />}
      <span className="text-sm">{message}</span>
      <button
        onClick={onClose}
        className="ml-2 text-xs opacity-70 hover:opacity-100"
      >
        ✕
      </button>
    </div>
  );
}

// ============ 主组件 ============
export default function UserStoryGenerator() {
  const [inputText, setInputText] = useState('');
  const [sceneTag, setSceneTag] = useState('');
  const [toast, setToast] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null); // null | 'full' | number
  const { status, result, error, latencyMs, generate, reset } = useUserStory();

  const textareaRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  };

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      showToast('请输入描述内容', 'error');
      textareaRef.current?.focus();
      return;
    }
    if (inputText.trim().length < 10) {
      showToast('描述内容至少需要10个字', 'error');
      return;
    }
    await generate({ inputText: inputText.trim(), sceneTag: sceneTag.trim() });
  };

  const handleCopyFull = async () => {
    if (!result) return;
    const text = formatResultAsText(result);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex('full');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      showToast('复制失败，请手动选择复制', 'error');
    }
  };

  const handleCopySection = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      showToast('复制失败', 'error');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const MAX_CHARS = 2000;
  const charCount = inputText.length;
  const isOverLimit = charCount > MAX_CHARS;

  return (
    <div className="space-y-6">
      {/* 输入区 */}
      <div className="card">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              用户描述
            </label>
            <textarea
              ref={textareaRef}
              className={`input-field resize-none ${isOverLimit ? 'border-red-400 focus:border-red-500 focus:ring-red-400/20' : ''}`}
              rows={6}
              placeholder={`请用自然语言描述：客户是谁、所在机构、面临什么问题、有什么需求\n\n示例：中科院广州能源所课题组长，项目申请书写完准备提交，但不确定创新点是否突出……`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={status === 'loading'}
            />
            <div className="flex justify-between mt-1.5">
              <span className={`text-xs ${isOverLimit ? 'text-red-500' : 'text-primary-400'}`}>
                {isOverLimit ? `超过 ${charCount - MAX_CHARS} 字` : `${charCount} / ${MAX_CHARS}`}
              </span>
              <span className="text-xs text-primary-400">Ctrl+Enter 生成</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              场景标签{' '}
              <span className="text-primary-400 font-normal">(可选)</span>
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="例如：科研管理、青年教师、工程实现者"
              value={sceneTag}
              onChange={(e) => setSceneTag(e.target.value)}
              disabled={status === 'loading'}
            />
          </div>

          <div className="flex gap-3">
            <button
              className="btn-primary"
              onClick={handleGenerate}
              disabled={status === 'loading' || isOverLimit || !inputText.trim()}
            >
              {status === 'loading' ? (
                <>
                  <IconLoader className="w-4 h-4" />
                  生成中...
                </>
              ) : (
                <>
                  <IconSparkles className="w-4 h-4" />
                  生成用户故事
                </>
              )}
            </button>

            {status === 'success' && (
              <button className="btn-secondary" onClick={reset}>
                <IconRefresh className="w-4 h-4" />
                重新输入
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 加载态 */}
      {status === 'loading' && (
        <div className="card flex flex-col items-center justify-center py-16 space-y-4">
          <IconLoader className="w-8 h-8 text-primary-400" />
          <p className="text-sm text-primary-400">
            正在调用 AI 生成用户故事，请稍候...
          </p>
        </div>
      )}

      {/* 错误态 */}
      {status === 'error' && (
        <div className="card border-red-200 bg-red-50/50">
          <div className="flex gap-3">
            <IconAlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-700">{error.message}</p>
              <p className="text-xs text-red-400 mt-1">
                错误码：{error.code}
                {error.retryable && ' · 支持重试'}
              </p>
            </div>
            <button
              className="btn-secondary text-red-600 border-red-200 hover:bg-red-50"
              onClick={handleGenerate}
            >
              <IconRefresh className="w-4 h-4" />
              重试
            </button>
          </div>
        </div>
      )}

      {/* 成功态 */}
      {status === 'success' && result && (
        <div className="space-y-4">
          {/* 操作栏 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-primary-400">
                生成完成
                {latencyMs && ` · 耗时 ${(latencyMs / 1000).toFixed(1)}s`}
              </span>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary" onClick={handleGenerate}>
                <IconRefresh className="w-4 h-4" />
                重新生成
              </button>
              <button className="btn-primary" onClick={handleCopyFull}>
                {copiedIndex === 'full' ? (
                  <>
                    <IconCheck className="w-4 h-4" />
                    已复制
                  </>
                ) : (
                  <>
                    <IconCopy className="w-4 h-4" />
                    复制全部
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 结果卡片 */}
          <div className="card space-y-6">
            {/* 用户背景 */}
            <div className="result-section">
              <div className="flex items-center justify-between mb-2">
                <span className="result-label">用户背景</span>
                <button
                  className="text-xs text-primary-400 hover:text-primary-700 flex items-center gap-1 transition-colors"
                  onClick={() =>
                    handleCopySection(
                      `【用户背景】\n${result.userBackground}`,
                      'background'
                    )
                  }
                >
                  {copiedIndex === 'background' ? (
                    <>
                      <IconCheck className="w-3 h-3" /> 已复制
                    </>
                  ) : (
                    <>
                      <IconCopy className="w-3 h-3" /> 复制
                    </>
                  )}
                </button>
              </div>
              <div className="result-content bg-primary-50 rounded-lg p-4 border border-primary-100">
                {result.userBackground}
              </div>
            </div>

            {/* 平台用户旅程 */}
            <div className="result-section">
              <span className="result-label">平台用户旅程</span>
              <div className="space-y-3">
                {result.journey.map((step, i) => (
                  <div
                    key={i}
                    className="border border-primary-200 rounded-lg p-4 bg-white hover:border-primary-300 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="text-primary-900 font-semibold text-sm mt-0.5 select-none">
                          ✓
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-primary-900 mb-2">
                            {step.done}
                          </p>
                          <p className="text-sm text-primary-700 leading-relaxed">
                            {step.story}
                          </p>
                          <div className="mt-2 inline-flex items-center gap-1.5">
                            <span className="inline-block px-2 py-0.5 rounded bg-primary-100 text-primary-600 text-xs font-medium">
                              工具：{step.tool}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        className="text-primary-400 hover:text-primary-700 transition-colors shrink-0"
                        onClick={() =>
                          handleCopySection(
                            `✓ ${step.done}\n[${step.story}]  |  工具：${step.tool}`,
                            i
                          )
                        }
                      >
                        {copiedIndex === i ? (
                          <IconCheck className="w-4 h-4 text-primary-600" />
                        ) : (
                          <IconCopy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 价值总结 */}
            <div className="result-section mb-0">
              <div className="flex items-center justify-between mb-2">
                <span className="result-label">价值总结</span>
                <button
                  className="text-xs text-primary-400 hover:text-primary-700 flex items-center gap-1 transition-colors"
                  onClick={() =>
                    handleCopySection(
                      `【价值总结】\n${result.valueSummary}`,
                      'value'
                    )
                  }
                >
                  {copiedIndex === 'value' ? (
                    <>
                      <IconCheck className="w-3 h-3" /> 已复制
                    </>
                  ) : (
                    <>
                      <IconCopy className="w-3 h-3" /> 复制
                    </>
                  )}
                </button>
              </div>
              <div className="result-content bg-primary-50 rounded-lg p-4 border border-primary-100">
                {result.valueSummary}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
