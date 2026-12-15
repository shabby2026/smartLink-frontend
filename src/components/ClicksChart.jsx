import "./ClicksChart.css";

const formatDay = (dateStr) =>
  new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });

// DOM/flexbox bar chart (not SVG) — matches walink's own chart structure:
// a left y-axis column, a grid of hairline gridlines behind flex-aligned
// bars, a hover tooltip per bar, and an x-axis row that only labels every
// 3rd day to avoid crowding.
//
// `previousSeries` is optional — when given (same length/date-alignment as
// `series`), each bar gets a lighter "previous period" ghost bar behind it
// for comparison, with a small legend above the plot, matching the
// account-wide Analytics page's chart. Omit it on pages (Dashboard, a single
// link's analytics) that only ever show one period.
const ClicksChart = ({ series = [], previousSeries = null }) => {
  const max = Math.max(1, ...series.map((d) => d.clicks), ...(previousSeries || []).map((d) => d.clicks));
  const niceMax = Math.ceil(max / 4) * 4 || 4;
  const yTicks = [4, 3, 2, 1, 0].map((i) => Math.round((niceMax * i) / 4));

  return (
    <div className="clicks-chart" role="img" aria-label="Clicks Over Time — Across all published links, Last 30 days">
      {previousSeries && (
        <div className="cc-legend">
          <span><span className="cc-legend-dot this"></span> This period</span>
          <span><span className="cc-legend-dot prev"></span> Previous period</span>
        </div>
      )}
      <div className="cc-grid">
        <div className="cc-yaxis">
          {yTicks.map((v, i) => (
            <span key={i}>{v}</span>
          ))}
        </div>
        <div className="cc-plot">
          <div className="cc-gridlines">
            {yTicks.map((_, i) => (
              <div key={i} className="cc-gridline" />
            ))}
          </div>
          <div className="cc-bars">
            {series.map((d, i) => {
              const pct = Math.max(1, Math.round((d.clicks / niceMax) * 100));
              const prev = previousSeries?.[i];
              const prevPct = prev ? Math.max(1, Math.round((prev.clicks / niceMax) * 100)) : 0;
              return (
                <div className="cc-bar-col" key={d.date}>
                  {previousSeries && (
                    <div className="cc-bar-wrap cc-bar-wrap-prev" style={{ height: `${prevPct}%` }}>
                      <div className="cc-bar cc-bar-prev" />
                    </div>
                  )}
                  <div className="cc-bar-wrap" style={{ height: `${pct}%` }}>
                    <div className="cc-tooltip">
                      {formatDay(d.date)} &middot; {d.clicks}
                      {prev && <span className="cc-tooltip-prev">{formatDay(prev.date)} &middot; {prev.clicks}</span>}
                    </div>
                    <div className="cc-bar" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="cc-xaxis-spacer" />
        <div className="cc-xaxis">
          {series.map((d, i) => (
            <span key={d.date}>{i % 3 === 2 ? formatDay(d.date) : ""}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClicksChart;
