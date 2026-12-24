/* Checks the statistics the charts print (src/lib/stats.ts): against sums done by hand, and against the score
   scikit-learn gave the linear regression article's line in scripts/maths/fit.py. Run: node scripts/stats.ts */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { corr, mae, mean, quantile, r2, readAt, rmse, sd } from "../src/lib/stats.ts";

const near = (a: number, b: number, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
near(mean([1, 2, 6]), 3); near(sd([2, 4, 4, 4, 5, 5, 7, 9]), 2.13809, 1e-5); near(quantile([1, 2, 3, 4], 0.5), 2.5); near(quantile([3, 1, 2], 1), 3);
near(mae([-1, 3]), 2); near(rmse([3, -4]), Math.sqrt(12.5)); near(corr([1, 2, 3], [2, 4, 6]), 1); near(corr([1, 2, 3], [3, 2, 1]), -1);
near(r2([1, 2, 3], [0, 0, 0]), 1); near(r2([1, 2, 3], [-1, 0, 1]), 0);
near(readAt([0, 10], [0, 5], 4), 2); near(readAt([0, 10], [0, 5], 12), 5); near(readAt([0, 10], [0, 5], -3), 0);
near(readAt([0, 5, 5, 9], [1, 1, 3, 3], 4.9), 1); near(readAt([0, 5, 5, 9], [1, 1, 3, 3], 5), 3);   // a staircase

const json = (p: string) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const d = json("src/data/maths/days.json");
const miss = d.gw.map((g: number, i: number) => g - (36.92 - 0.591 * d.temp[i] - 3.47 * d.off[i]));
near(r2(d.gw, miss), 0.821, 0.002);
console.log("stats ok");
