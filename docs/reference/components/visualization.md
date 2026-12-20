# Visualization Components

Charts, sparklines, gauges, range navigators, Sankey diagrams, and radar charts colored with `--ui-series-1` through `--ui-series-12` (`src/components/visualization/`).

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Chart` | `categories: string[]`, `series: ChartSeries[]`, `type?: ChartType`, `height?`, `showLegend?`, `showGrid?` | Multi-series SVG chart using the 12-color `--ui-series-*` palette. |
| `Sparkline` | `data: number[]`, `type?: SparklineType`, `width?`, `height?`, `color?`, `strokeWidth?` | Compact inline trend chart for KPI cards and table cells. |
| `ArcGauge` | `value: number`, `min?`, `max?`, `size?`, `strokeWidth?`, `color?`, `label?`, `unit?` | Semi-circular arc meter with optional label and unit. |
| `RadialGauge` | `value: number`, `min?`, `max?`, `size?`, `ranges?: RadialGaugeRange[]`, `label?`, `unit?` | Dial gauge with configurable threshold ranges. |
| `RangeNavigator` | `values: number[]`, `categories?`, `range: [number, number]`, `height?`, `onRangeChange` | Interactive mini-chart brush with dual start/end range sliders. |
| `Sankey` | `nodes: SankeyNode[]`, `links: SankeyLink[]`, `width?`, `height?`, `nodeWidth?`, `nodePadding?` | Multi-stage SVG flow diagram with topological column layout and hover status. |
| `Spider` | `axes: string[]`, `series: SpiderSeries[]`, `maxValue?`, `levels?`, `size?`, `showLegend?` | Multi-axis SVG spider/radar polygon comparison chart. |
