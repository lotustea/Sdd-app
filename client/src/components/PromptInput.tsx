interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PromptInput({ value, onChange, disabled }: PromptInputProps) {
  const charCount = value.length;
  const isValid = charCount >= 50;

  return (
    <div className="space-y-2">
      <label htmlFor="prompt" className="block text-sm font-medium text-gray-700">
        Describe your idea or project
      </label>
      <textarea
        id="prompt"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Example: I want to create a task management app with user authentication, project organization, and real-time collaboration features..."
        className="w-full h-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
      />
      <div className="flex justify-between text-sm">
        <span className={charCount < 50 ? 'text-red-500' : 'text-green-600'}>
          {charCount}/50 minimum characters {isValid && '✓'}
        </span>
        <span className="text-gray-500">{charCount}/10000</span>
      </div>
    </div>
  );
}
