import data from "./data/examples.json";
import ml from "./data/ml.json";
import type { Chart } from "./components/LiquidChart";

/** The picture beside an example: a liquid illustration or a visual from the archive. */
export type Visual = "tide" | "battery" | "gather" | "dial" | "tree";

/** One example: a question an energy trader or forecaster would ask, a short answer, a chart and its source. */
export interface Example {
  slug: string;
  question: string;
  body: string;
  chartTitle: string;
  chart: Chart;
  alt: string;
  visual: Visual;
  source: { label: string; url: string };
}

const mark = (items: { label: string }[], label: string) => items.findIndex((i) => i.label === label);
const ML_SOURCE = { label: "NESO historic demand data and Open-Meteo weather; models trained October 2021 to September 2024", url: "https://www.neso.energy/data-portal/historic-demand-data" };

export const EXAMPLES: Example[] = [
  {
    slug: "negative-prices",
    question: "How often does GB power now trade below zero?",
    body: "I counted the half hours where Elexon's market index price settled below £0/MWh. There were 65 in 2021 and 488 in 2025, about ten days' worth of half hours where someone was paid to take power, and 349 so far in 2026. Those are the cheapest charging slots a battery or a flexible load will see, so a price forecast that floors at zero throws them away.",
    chartTitle: "Negative Price Half Hours",
    chart: { kind: "bars", unit: data.negative.unit, items: data.negative.items, mark: mark(data.negative.items, "2025") },
    alt: "Bars of half hours with a negative market index price each year: 65 in 2021, 131 in 2022, 428 in 2023, 495 in 2024, 488 in 2025 and 349 in 2026 to 20 December.",
    visual: "tide",
    source: data.sources.negative,
  },
  {
    slug: "battery-spread",
    question: "How wide does the GB imbalance price swing each day?",
    body: "I took the gap between the highest and lowest half hour of the system price, the price imbalances are cashed out at, for every day since 2021. It averaged £307/MWh through the 2022 gas crisis, fell to £116 in 2024 and is back to £157 this year. That range is a ceiling on what flexibility can capture, since the high can land before the low. On an average 2025 day the price bottomed out at 03:00 and peaked at 18:00, the cycle a battery is built to trade.",
    chartTitle: "Average Daily Imbalance Price Range",
    chart: { kind: "bars", unit: data.spread.unit, items: data.spread.items, mark: mark(data.spread.items, "2026") },
    alt: "Bars of the average daily range of the system price: £241.80/MWh in 2021, £307.00 in 2022, £161.90 in 2023, £115.90 in 2024, £127.90 in 2025 and £157.00 in 2026 to 20 December.",
    visual: "battery",
    source: data.sources.spread,
  },
  {
    slug: "demand-flexibility",
    question: "How much demand does the Demand Flexibility Service actually move?",
    body: "Homes and businesses in the Demand Flexibility Service get paid to cut their use when NESO calls an event. They delivered 3,321 MWh across 21 events in the first winter, 3,942 MWh across 44 events in 2024/25 and 2,349 MWh across 38 events last winter. Events now run outside winter too, so winter totals undercount it. I'd flag every event evening in a demand model's training data, because part of that dip was bought and won't repeat on a normal night.",
    chartTitle: "Demand Flexibility Service Delivery",
    chart: { kind: "bars", unit: data.dfs.unit, items: data.dfs.items.map(({ label, value }) => ({ label, value })), mark: mark(data.dfs.items, "2024/25") },
    alt: "Bars of energy delivered by the Demand Flexibility Service each winter: 3,321 MWh in 2022/23, 3,760 MWh in 2023/24, 3,942 MWh in 2024/25 and 2,349 MWh in 2025/26.",
    visual: "gather",
    source: data.sources.dfs,
  },
  {
    slug: "day-ahead-accuracy",
    question: "How accurate is the national day-ahead demand forecast?",
    body: "I matched NESO's day-ahead national demand forecast to the initial outturn for every half hour since 2022. Its mean absolute percentage error was 2.27% that year and 2.84% so far in 2026, a little worse each year since 2023. If a trading desk leans on that forecast, its error is a cost the desk carries, so test your own forecast against it before you trade.",
    chartTitle: "Day-Ahead Demand Forecast Error",
    chart: { kind: "bars", unit: data.dayahead.unit, items: data.dayahead.items, mark: mark(data.dayahead.items, "2026") },
    alt: "Bars of the mean absolute percentage error of the day-ahead national demand forecast: 2.27% in 2022, 2.24% in 2023, 2.37% in 2024, 2.6% in 2025 and 2.84% in 2026 to 20 December.",
    visual: "dial",
    source: data.sources.dayahead,
  },
  {
    slug: "boosting-vs-regression",
    question: "Does gradient boosting beat regression at forecasting demand?",
    body: "I tested three models on national demand for the year to September 2025, after training on the three years before: last week's value as a naive baseline, a regression on weather and calendar terms, and LightGBM, a gradient-boosted tree model. Boosting scored a 2.82% mean absolute percentage error to the regression's 3.08%, and 3.5% to 5.2% on bank holidays. The regression tied in October and won in November and July, so the answer is mostly, and not by much.",
    chartTitle: "Forecast Error by Month",
    chart: {
      kind: "lines", unit: "%", x: ml.months,
      series: [
        { name: "Naive", values: ml.by_month.naive, tone: "mute" },
        { name: "Regression", values: ml.by_month.linear, tone: "ink" },
        { name: "Boosting", values: ml.by_month.gbm, tone: "mark" },
      ],
    },
    alt: "Three lines of monthly forecast error from October 2024 to September 2025. The naive model is worst in most months, peaking at 8.4% in January. Boosting is lowest in most months, between 1.9% and 4%; regression ties it in October and beats it in November and July.",
    visual: "tree",
    source: ML_SOURCE,
  },
];
