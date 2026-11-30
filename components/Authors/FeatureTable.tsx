import StyleFeature from "@/app/types/style_feature"

const FEATURE_TYPE_LABELS: Record<string, string> = {
  function_word_freq: "Function Word Frequency",
}

export const formatFeatureType = (featureType: string) =>
  FEATURE_TYPE_LABELS[featureType] ??
  featureType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

const formatValue = (value: number) => value.toPrecision(3)

const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`

// Pairs each feature name with its value and works out how it compares to the rest of the set.
const buildRows = (feature: StyleFeature) => {
  const count = Math.min(feature.feature_names.length, feature.profile_vector.length)
  const values = feature.profile_vector.slice(0, count)
  const total = values.reduce((sum, value) => sum + value, 0)
  const mean = count ? total / count : 0
  const max = Math.max(0, ...values)

  return values
    .map((value, index) => ({
      name: feature.feature_names[index],
      value,
      share: total ? value / total : 0,
      vsAverage: mean ? value / mean : 0,
      barWidth: max ? (value / max) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value)
}

const FeatureTable = ({ feature }: { feature: StyleFeature }) => {
  const rows = buildRows(feature)
  const label = formatFeatureType(feature.feature_type)

  return (
    <section className="overflow-hidden rounded-lg border border-black bg-white text-black">
      <h4 className="bg-black px-3 py-2 text-white">{label}</h4>
      {rows.length ? (
        <table className="w-full border-collapse text-left font-normal">
          <caption className="sr-only">{label} values, highest first</caption>
          <thead>
            <tr className="divide-x divide-black/10 border-b border-black bg-red-50">
              <th scope="col" className="p-3 font-bold">Rank</th>
              <th scope="col" className="p-3 font-bold">Feature</th>
              <th scope="col" className="p-3 text-right font-bold">Value</th>
              <th scope="col" className="p-3 text-right font-bold">Share of Set</th>
              <th scope="col" className="p-3 text-right font-bold">vs. Average</th>
              <th scope="col" className="w-1/3 p-3 font-bold">Relative Weight</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {rows.map((row, index) => (
              <tr key={row.name} className="divide-x divide-black/10 hover:bg-red-50">
                <td className="p-3 tabular-nums">{index + 1}</td>
                <td className="p-3 font-bold">{row.name}</td>
                <td className="p-3 text-right tabular-nums">{formatValue(row.value)}</td>
                <td className="p-3 text-right tabular-nums">{formatPercent(row.share)}</td>
                <td
                  className={`p-3 text-right tabular-nums ${row.vsAverage >= 1 ? "font-bold text-red-800" : "text-black/70"}`}
                >
                  {row.vsAverage.toFixed(2)}×
                </td>
                <td className="p-3">
                  <div className="h-3 w-full rounded-full bg-black/10" aria-hidden="true">
                    <div className="h-3 rounded-full bg-red-800" style={{ width: `${row.barWidth}%` }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="p-3 font-normal">No values recorded for this feature.</p>
      )}
      <p className="border-t border-black/10 px-3 py-2 text-sm font-normal text-black/70">
        <strong>Share of Set</strong> is each value as a percentage of this feature set&apos;s total.{" "}
        <strong>vs. Average</strong> compares it to the set&apos;s mean, so 1.00× is average. The bars are
        scaled to the largest value.
      </p>
    </section>
  )
}

export default FeatureTable
