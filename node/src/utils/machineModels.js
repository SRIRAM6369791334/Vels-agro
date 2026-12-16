/**
 * Machine models for the app's Machine Finder, derived from products.model_code and
 * products.compatible_models (comma, semicolon or new-line separated).
 * "Kubota SPV-6MD" -> { id: "kubota-spv-6md", make: "Kubota", model: "SPV-6MD" }
 */

export function machineSlug(name) {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function machineNamesOf(row) {
  const compatible = String(row?.compatibleModels ?? '')
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 80);
  if (compatible.length > 0) return [...new Set(compatible)];
  const fallback = String(row?.modelCode ?? '').trim();
  return fallback.length >= 2 && fallback.length <= 80 ? [fallback] : [];
}

export function machineIdsOf(row) {
  return [...new Set(machineNamesOf(row).map(machineSlug).filter(Boolean))];
}

export function parseMachine(name) {
  const parts = String(name).trim().split(/\s+/);
  const make = parts.length > 1 ? parts[0] : 'Other';
  const model = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
  return { id: machineSlug(name), name, make, model, label: name };
}
