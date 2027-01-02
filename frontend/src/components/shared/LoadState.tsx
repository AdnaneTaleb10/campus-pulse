type Props = {
  error: string;
  onRetry: () => void;
};

/** Placeholder shown until data arrives, or when it can't be loaded. */
export default function LoadState({ error, onRetry }: Props) {
  if (!error) {
    return <p className="p-6 text-center text-sm text-gray-500">Loading...</p>;
  }

  return (
    <div role="alert" className="p-6 text-center text-sm text-red-600">
      <p>{error}</p>
      <button type="button" onClick={onRetry} className="mt-2 underline">
        Retry
      </button>
    </div>
  );
}
