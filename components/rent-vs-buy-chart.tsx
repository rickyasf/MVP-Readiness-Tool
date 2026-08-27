"use client";

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RentVsBuyPoint } from "@/lib/types";

function formatAED(value: number) {
  return `AED ${Math.round(value).toLocaleString("en-US")}`;
}

export function RentVsBuyChart({
  points,
  crossoverMonth,
}: {
  points: RentVsBuyPoint[];
  crossoverMonth: number | null;
}) {
  const data = points.map((point) => ({
    ...point,
    renter: Math.round(point.renterNet),
    owner: Math.round(point.ownerNet),
    crossover:
      crossoverMonth === point.month ? Math.round(point.ownerNet) : undefined,
  }));
  return (
    <div className="rounded-card border border-stone bg-white p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center gap-5 text-sm text-ink/70">
        <span className="flex items-center gap-2">
          <i className="h-2.5 w-2.5 rounded-full bg-rust" /> Renting
        </span>
        <span className="flex items-center gap-2">
          <i className="h-2.5 w-2.5 rounded-full bg-sage" /> Owning
        </span>
      </div>
      <div className="h-64 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 12, right: 8, left: 4, bottom: 5 }}
          >
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11 }}
              tickFormatter={(value) =>
                value % 24 === 0 ? `${value / 12}y` : ""
              }
            />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(value) => `${Math.round(value / 1000)}k`}
              width={38}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;

                const visiblePayload = payload.filter(
                  (entry) => entry.dataKey !== "crossover",
                );

                return (
                  <div className="rounded-card border border-stone bg-paper px-3 py-2 text-sm shadow-sm">
                    <p className="mb-1 text-ink/60">Month {label}</p>
                    {visiblePayload.map((entry) => (
                      <div
                        key={String(entry.dataKey)}
                        className="flex items-center justify-between gap-5"
                      >
                        <span className="text-ink/70">
                          {entry.dataKey === "renter" ? "Renting" : "Owning"}
                        </span>
                        <span className="font-mono text-ink">
                          {formatAED(Number(entry.value ?? 0))}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="renter"
              stroke="#A6462F"
              strokeWidth={2.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="owner"
              stroke="#3F6B57"
              strokeWidth={2.5}
              dot={false}
            />
            {crossoverMonth !== null && (
              <Line
                type="monotone"
                dataKey="crossover"
                stroke="#AD8A4E"
                strokeWidth={0}
                dot={{
                  r: 5,
                  fill: "#AD8A4E",
                  stroke: "#16202B",
                  strokeWidth: 1,
                }}
                connectNulls={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-sm text-ink/60">
        {crossoverMonth === null ? (
          "Ownership does not overtake renting within 10 years under these assumptions."
        ) : (
          <>
            Ownership overtakes renting around month{" "}
            <span className="font-mono text-ink">{crossoverMonth}</span>.
          </>
        )}
      </p>
    </div>
  );
}
