import type { Provider } from '../services/api';

interface ProviderSelectProps {
  value: Provider;
  onChange: (value: Provider) => void;
  disabled?: boolean;
}

const providers: { value: Provider; label: string; description: string }[] = [
  {
    value: 'claude',
    label: 'Claude (Anthropic)',
    description: 'Best for detailed, structured outputs',
  },
  {
    value: 'gemini',
    label: 'Gemini (Google)',
    description: 'Fast and cost-effective',
  },
  {
    value: 'both',
    label: 'Both (Compare)',
    description: 'Generate with both and compare results',
  },
];

export function ProviderSelect({ value, onChange, disabled }: ProviderSelectProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Select AI Provider
      </label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {providers.map((provider) => (
          <button
            key={provider.value}
            type="button"
            onClick={() => onChange(provider.value)}
            disabled={disabled}
            className={`p-4 border-2 rounded-lg text-left transition-all ${
              value === provider.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div className="font-medium text-gray-900">{provider.label}</div>
            <div className="text-sm text-gray-500 mt-1">{provider.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
