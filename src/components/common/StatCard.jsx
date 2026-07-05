export default function StatCard({ label, value, sub, accent = 'primary' }) {
  const accents = {
    primary: 'text-primary-700 bg-primary-50',
    green: 'text-green-700 bg-green-50',
    amber: 'text-amber-700 bg-amber-50',
    red: 'text-red-700 bg-red-50',
  };
  return (
    <div className="card p-4">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
      {sub && (
        <span className={`badge mt-2 ${accents[accent] || accents.primary}`}>{sub}</span>
      )}
    </div>
  );
}
