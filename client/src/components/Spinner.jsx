export default function Spinner({ label = 'Loading' }) {
  return (
    <div className="center-block" role="status" aria-label={label}>
      <div className="spinner" />
    </div>
  );
}
