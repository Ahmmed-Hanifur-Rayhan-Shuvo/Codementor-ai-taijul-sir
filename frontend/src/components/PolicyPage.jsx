import { useEffect, useState } from 'react';
import { getPolicy } from '../api/client';
import { Shield, FileText, Code, Loader2 } from 'lucide-react';

const ICONS = { privacy: Shield, terms: FileText, code: Code };

const PolicyPage = ({ type }) => {
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPolicy(type)
      .then((data) => setPolicy(data))
      .catch(() => setPolicy(null))
      .finally(() => setLoading(false));
  }, [type]);

  const Icon = ICONS[type] || Shield;

  if (loading) {
    return (
      <div className="glass-card p-8 flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="glass-card p-8 text-center text-red-400">
        Failed to load policy. Please check backend.
      </div>
    );
  }

  return (
    <div className="glass-card p-6 sm:p-8 animate-slide-up border border-white/10">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary/20 rounded-xl">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white">{policy.title}</h2>
      </div>
      
      <p className="text-sm text-gray-400 mb-6">
        Version {policy.version} • Last updated {policy.last_updated}
      </p>

      <div className="space-y-6">
        {(policy.sections || policy.rules || []).map((item, i) => (
          <div key={i}>
            <h3 className="font-semibold text-gray-200 mb-1 capitalize">
              {item.heading || item.id?.replace(/_/g, ' ')}
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              {item.content || item.description}
            </p>
            {item.blocked !== undefined && (
              <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-md font-medium ${
                item.blocked ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
              }`}>
                {item.blocked ? 'Blocked' : 'Allowed'}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PolicyPage;