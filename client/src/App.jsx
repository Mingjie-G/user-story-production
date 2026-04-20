import UserStoryGenerator from './components/UserStoryGenerator';

function App() {
  return (
    <div className="min-h-screen bg-[#f7f7f7]">
      {/* Header */}
      <header className="bg-white border-b border-primary-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Logo */}
              <div className="w-8 h-8 rounded-lg bg-primary-900 flex items-center justify-center">
                <span className="text-white text-sm font-bold">磐</span>
              </div>
              <div>
                <h1 className="text-base font-semibold text-primary-900">
                  磐石用户故事生成器
                </h1>
                <p className="text-xs text-primary-400">
                  输入自然语言描述，生成结构化用户故事
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <UserStoryGenerator />
      </main>

      {/* Footer */}
      <footer className="border-t border-primary-200 bg-white mt-8">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <p className="text-xs text-primary-400 text-center">
            磐石科研AI平台 · User Story Generator v1.0
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
