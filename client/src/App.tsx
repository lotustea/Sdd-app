import { useGenerate } from './hooks/useGenerate';
import { PromptInput } from './components/PromptInput';
import { ProviderSelect } from './components/ProviderSelect';
import { MarkdownViewer } from './components/MarkdownViewer';
import { ActionButtons } from './components/ActionButtons';
import { LoadingState } from './components/LoadingState';
import { StepIndicator } from './components/StepIndicator';

function App() {
  const {
    step,
    rawPrompt,
    prdContent,
    prdContentAlt,
    specContent,
    selectedProvider,
    isLoading,
    error,
    tokensUsed,
    setRawPrompt,
    setProvider,
    generatePRD,
    generateSPEC,
    selectPRD,
    reset,
    goBack,
  } = useGenerate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                SDD Prompt Refiner
              </h1>
              <p className="text-sm text-gray-500">
                Transform raw ideas into structured documentation
              </p>
            </div>
            {step !== 'input' && (
              <button
                onClick={reset}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Start Over
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Step Indicator */}
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="max-w-5xl mx-auto px-4">
          <StepIndicator currentStep={step} />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <LoadingState
            message={
              step === 'input'
                ? 'Generating PRD...'
                : step === 'prd'
                ? 'Generating SPEC...'
                : 'Processing...'
            }
          />
        )}

        {/* Step 1: Input */}
        {step === 'input' && !isLoading && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Step 1: Describe Your Idea
              </h2>
              <div className="space-y-6">
                <PromptInput
                  value={rawPrompt}
                  onChange={setRawPrompt}
                  disabled={isLoading}
                />
                <ProviderSelect
                  value={selectedProvider}
                  onChange={setProvider}
                  disabled={isLoading}
                />
                <button
                  onClick={generatePRD}
                  disabled={isLoading || rawPrompt.length < 50}
                  className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Generate PRD
                </button>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">
                What is SDD (Spec Driven Development)?
              </h3>
              <p className="text-blue-800 text-sm">
                SDD is an "Anti-Vibe Coding" methodology that separates planning from
                execution. Instead of jumping straight into code, you first create a
                PRD (Product Requirements Document) and then a SPEC (Technical
                Specification). This prevents AI hallucinations and produces cleaner,
                more maintainable code.
              </p>
            </div>
          </div>
        )}

        {/* Step 2: PRD Review */}
        {step === 'prd' && !isLoading && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Step 2: Review PRD
              </h2>
              <button
                onClick={goBack}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Back to Input
              </button>
            </div>

            {/* Comparison View for Both */}
            {prdContentAlt ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Select the PRD you prefer to continue:
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div
                    className={`cursor-pointer border-2 rounded-lg transition-all ${
                      prdContent && !prdContentAlt
                        ? 'border-blue-500'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => selectPRD(prdContent!)}
                  >
                    <div className="bg-gray-50 px-4 py-2 border-b flex justify-between items-center">
                      <span className="font-medium">Claude</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          selectPRD(prdContent!);
                        }}
                        className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Select
                      </button>
                    </div>
                    <div className="p-4 max-h-96 overflow-y-auto markdown-body text-sm">
                      <MarkdownViewer content={prdContent!} />
                    </div>
                  </div>
                  <div
                    className="cursor-pointer border-2 border-gray-200 hover:border-gray-300 rounded-lg transition-all"
                    onClick={() => selectPRD(prdContentAlt)}
                  >
                    <div className="bg-gray-50 px-4 py-2 border-b flex justify-between items-center">
                      <span className="font-medium">Gemini</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          selectPRD(prdContentAlt);
                        }}
                        className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Select
                      </button>
                    </div>
                    <div className="p-4 max-h-96 overflow-y-auto markdown-body text-sm">
                      <MarkdownViewer content={prdContentAlt} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <MarkdownViewer content={prdContent!} title="PRD.md" />
                <ActionButtons content={prdContent!} filename="PRD.md" />
              </>
            )}

            <button
              onClick={generateSPEC}
              disabled={isLoading}
              className="w-full py-3 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Generate SPEC from this PRD
            </button>
          </div>
        )}

        {/* Step 3: SPEC Review */}
        {step === 'spec' && !isLoading && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Step 3: Review SPEC
              </h2>
              <button
                onClick={goBack}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Back to PRD
              </button>
            </div>

            <MarkdownViewer content={specContent!} title="SPEC.md" />
            <ActionButtons content={specContent!} filename="SPEC.md" />

            {/* Success Message */}
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">
                Ready for Implementation!
              </h3>
              <p className="text-green-800 text-sm mb-4">
                Your PRD and SPEC are ready. Download both files and use them with
                Claude Code or your preferred AI coding tool. The SPEC contains
                step-by-step instructions that the AI can follow without ambiguity.
              </p>
              <div className="flex gap-3">
                <ActionButtons content={prdContent!} filename="PRD.md" />
                <ActionButtons content={specContent!} filename="SPEC.md" />
              </div>
            </div>
          </div>
        )}

        {/* Token Counter */}
        {tokensUsed > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Total tokens used: {tokensUsed.toLocaleString()}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>
            Built following the{' '}
            <a
              href="https://dfolloni.substack.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              SDD Methodology
            </a>{' '}
            by Deborah Folloni
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
