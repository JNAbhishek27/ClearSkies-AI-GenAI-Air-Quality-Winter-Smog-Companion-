import {
  AlertTriangle,
  CheckCircle2,
  Info,
  OctagonAlert,
  ShieldAlert,
} from 'lucide-react';
import { SEVERITY_META } from '../../../shared/aqi.ts';
import type { AqiSeverityLevel } from '../../../shared/types.ts';

interface SeverityIndicatorProps {
  severity: AqiSeverityLevel;
  customLabel?: string;
}

export function SeverityIndicator({ severity, customLabel }: SeverityIndicatorProps) {
  const meta = SEVERITY_META[severity];
  const label = customLabel ?? meta.usLabel;

  const renderIcon = () => {
    switch (severity) {
      case 'good':
        return <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'moderate':
        return <Info className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'sensitive':
        return <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'unhealthy':
      case 'very_unhealthy':
        return <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'hazardous':
        return <OctagonAlert className="h-4 w-4 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${meta.badgeClass}`}
    >
      {renderIcon()}
      <span>{label}</span>
    </span>
  );
}
