'use client';

interface SuccessAlertProps {
  message: string;
  onDismiss?: () => void;
}

export default function SuccessAlert({ message, onDismiss }: SuccessAlertProps) {
  return (
    <div className="rounded-lg bg-green-50 border border-green-200 p-4 flex items-start gap-3">
      <span className="text-green-500 text-lg mt-0.5">✓</span>
      <p className="text-sm text-green-700 flex-1">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-green-600 hover:text-green-800 text-sm font-medium ml-2"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
