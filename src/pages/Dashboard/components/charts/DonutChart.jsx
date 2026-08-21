import './DonutChart.css';

function DonutChart({ segments, size = 176, strokeWidth = 28, centerValue, centerLabel }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  let accumulatedPercent = 0;

  return (
    <div className="donut-chart" style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        role="img"
        aria-label={segments
          .map((segment) => `${segment.label}: ${segment.value}`)
          .join(', ')}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        {total > 0 &&
          segments.map((segment) => {
            const percent = segment.value / total;
            const dash = percent * circumference;
            const strokeDashoffset = -accumulatedPercent * circumference;
            accumulatedPercent += percent;

            return (
              <circle
                key={segment.label}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${center} ${center})`}
              />
            );
          })}
      </svg>
      <div className="donut-chart__center">
        <span className="donut-chart__center-value">{centerValue}</span>
        <span className="donut-chart__center-label">{centerLabel}</span>
      </div>
    </div>
  );
}

export default DonutChart;
