export function response(
  mode: number,
  n: number,
  attempt: number,
  elapsedMs: number,
) {
  const remaining = Math.ceil((n * 1000 - elapsedMs) / 1000);
  if (mode === 0 && attempt <= n)
    return {
      code: 503,
      detail:
        attempt === n
          ? "A próxima chamada retorna 200."
          : "Falha temporária. Tente de novo.",
    };
  if (mode === 1 && remaining > 0)
    return { code: 429, detail: "Retry-After: " + remaining + " s." };
  return {
    code: 200,
    detail: mode === 2 ? "Resposta após " + n + " s." : "Requisição aceita.",
  };
}

export type Instance = {
  port: string;
  pid: number;
  start: string;
  project: string;
  process: string;
  eligible: boolean;
};
export function canStop(expected: Instance, actual?: Instance) {
  return (
    expected.eligible &&
    !!actual?.eligible &&
    actual.pid === expected.pid &&
    actual.start === expected.start &&
    actual.port === expected.port &&
    actual.process === expected.process
  );
}

type Example = Record<string, string | number | boolean>;
export function differences(before: Example, after: Example) {
  return Object.keys(before)
    .filter((k) => before[k] !== after[k])
    .map((key) => ({
      key,
      structural: typeof before[key] !== typeof after[key],
      description:
        "/" +
        key +
        " · " +
        JSON.stringify(before[key]) +
        " → " +
        JSON.stringify(after[key]),
    }));
}

export function cropBounds(w: number, h: number, zoom: number) {
  const size = Math.max(w, h) * Math.max(1, zoom);
  return { size, x: (size - w) / 2, y: (size - h) / 2 };
}
