type Audit = {
  count: number;
  verified: number;
  patterns: readonly string[];
  fragments: readonly string[];
  familyCombinations: readonly string[];
  distinctFingerprints: number;
};

export function v2AuditIssues(audit: Audit): string[] {
  const issues = [];
  if (audit.verified !== audit.count) issues.push('Not every seed passed authoritative validation');
  if (new Set(audit.patterns).size < 12) issues.push('Fewer than 12 objective patterns verified');
  if (new Set(audit.fragments).size < 30) issues.push('Fewer than 30 fragments verified');
  if (new Set(audit.familyCombinations).size < 10) issues.push('Fewer than 10 mechanism-family combinations verified');
  if (audit.distinctFingerprints < 50) issues.push('Insufficient semantic diversity in the stratified corpus');
  return issues;
}
