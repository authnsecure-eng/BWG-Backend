import './BarChart.css';

const TICK_COUNT = 5;

function niceAxisMax(value) {
  if (value <= 0) {
    return TICK_COUNT;
  }

  const magnitude = 10 ** Math.floor(Math.log10(value));
  const residual = value / magnitude;
  let niceResidual = 10;

  if (residual <= 1) niceResidual = 1;
  else if (residual <= 2) niceResidual = 2;
  else if (residual <= 5) niceResidual = 5;

  return niceResidual * magnitude;
}

function BarChart({ data, barColor = 'var(--color-green)' }) {
  const maxValue = Math.max(...data.map((item) => item.value), 0);
  const axisMax = niceAxisMax(maxValue);
  const step = axisMax / TICK_COUNT;
  const ticks = Array.from({ length: TICK_COUNT + 1 }, (_, index) =>
    Math.round(axisMax - index * step),
  );

  return (
    <div className="bar-chart">
      <div className="bar-chart__axis" aria-hidden="true">
        {ticks.map((tick, index) => (
          <span key={index}>{tick}</span>
        ))}
      </div>
      <div
        className="bar-chart__plot"
        role="img"
        aria-label={data.map((item) => `${item.label}: ${item.value}`).join(', ')}
      >
        {data.map((item) => (
          <div className="bar-chart__col" key={item.label}>
            <span className="bar-chart__value">{item.value}</span>
            <div className="bar-chart__track">
              <div
                className="bar-chart__bar"
                style={{
                  height: `${axisMax > 0 ? (item.value / axisMax) * 100 : 0}%`,
                  background: barColor,
                }}
              />
            </div>
            <span className="bar-chart__label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BarChart;
