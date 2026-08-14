"use client";

import { GuardedPage, NextLink, PageFrame } from "@/components/platform";
import { RentVsBuyChart } from "@/components/rent-vs-buy-chart";
import { calculateReadiness } from "@/lib/calculateReadiness";
import {
  compareRentVsBuy,
  APPRECIATION_RATE,
  OWNERSHIP_COST_RATE,
  RENT_ESCALATION_RATE,
} from "@/lib/rentVsBuy";
import { useProfile } from "@/lib/profile-context";

function formatAED(value: number) {
  return `AED ${Math.round(value).toLocaleString("en-US")}`;
}

export default function RentVsBuyPage() {
  const { profile } = useProfile();
  const readiness = profile ? calculateReadiness(profile) : null;
  const comparison =
    profile && readiness
      ? compareRentVsBuy(
          profile,
          readiness.loanAmount,
          readiness.downPayment,
          readiness.feeBuffer,
        )
      : null;

  return (
    <GuardedPage active="Rent vs Buy">
      <PageFrame>
        {profile && readiness && comparison && (
          <>
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-brass">Rent vs Buy</p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl">
                Turn a monthly payment into a longer-term position.
              </h1>
              <p className="mt-5 leading-7 text-ink/65">
                The same money can either keep paying for a home you do not own,
                or build equity in one you do.
              </p>
            </div>
            <section className="mt-10 grid gap-3 sm:grid-cols-2">
              <div className="rounded-card border border-stone bg-white p-6">
                <p className="text-sm text-ink/60">Current rent</p>
                <p className="mt-3 font-mono text-3xl">
                  {formatAED(comparison.monthlyRent)}
                </p>
                <p className="mt-2 text-sm text-ink/60">
                  Paid to your landlord each month.
                </p>
              </div>
              <div className="rounded-card border border-brass bg-brass p-6 text-white">
                <p className="text-sm text-white/75">Monthly cost of owning</p>
                <p className="mt-3 font-mono text-3xl">
                  {formatAED(
                    comparison.monthlyPaymentAmount +
                      comparison.monthlyOwnershipCost,
                  )}
                </p>
                <p className="mt-2 text-sm text-white/75">
                  Mortgage payment plus{" "}
                  {formatAED(comparison.monthlyOwnershipCost)} service charge.
                </p>
              </div>
            </section>
            <p className="mt-4 rounded-card bg-sage/10 p-4 text-center text-sm text-ink/75">
              {comparison.monthlyDifference <= 0 ? (
                <>
                  Owning is{" "}
                  <span className="font-mono text-ink">
                    {formatAED(Math.abs(comparison.monthlyDifference))}
                  </span>{" "}
                  cheaper per month than renting today.
                </>
              ) : (
                <>
                  Owning is{" "}
                  <span className="font-mono text-ink">
                    {formatAED(comparison.monthlyDifference)}
                  </span>{" "}
                  more per month than renting today.
                </>
              )}
            </p>
            <section className="mt-12 rounded-card border border-stone bg-white p-6 sm:p-8">
              <p className="font-display text-2xl leading-tight">
                A down payment is the moment your monthly payment stops paying
                your landlord&apos;s mortgage and starts building your own
                equity.
              </p>
              <p className="mt-5 text-sm leading-6 text-ink/60">
                The buyer starts behind by the upfront fees, then catches up as
                rent escalates and the loan principal is repaid.
              </p>
            </section>
            <section className="mt-12">
              <p className="text-sm font-medium text-brass">The crossover</p>
              <h2 className="mt-3 font-display text-3xl">
                Your net position over 10 years
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/60">
                This compares what remains after the money paid out, including
                property equity for the owner.
              </p>
              <div className="mt-6">
                <RentVsBuyChart
                  points={comparison.points}
                  crossoverMonth={comparison.crossoverMonth}
                />
              </div>
            </section>
            <section className="mt-12">
              <p className="text-sm font-medium text-brass">The horizons</p>
              <div className="mt-5 grid gap-3 lg:grid-cols-3">
                {comparison.horizons.map((horizon) => (
                  <div
                    key={horizon.years}
                    className="rounded-card border border-stone bg-white p-5"
                  >
                    <p className="font-display text-2xl">
                      {horizon.years} years
                    </p>
                    <dl className="mt-5 space-y-3 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink/60">Rent paid</dt>
                        <dd className="font-mono">
                          {formatAED(horizon.rentPaid)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink/60">Owner paid</dt>
                        <dd className="font-mono">
                          {formatAED(horizon.ownerPaid)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink/60">Equity built</dt>
                        <dd className="font-mono">
                          {formatAED(horizon.equity)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-stone pt-3">
                        <dt className="text-ink/60">Net advantage</dt>
                        <dd className="font-mono text-sage">
                          {formatAED(horizon.netAdvantage)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>
            <section className="mt-12 rounded-card bg-ink p-6 text-paper sm:p-8">
              <p className="text-sm uppercase tracking-[.14em] text-brass">
                Rent avoided over 10 years
              </p>
              <p className="mt-3 font-display text-5xl text-brass">
                {formatAED(comparison.rentAvoidedOverTerm)}
              </p>
              <p className="mt-3 max-w-xl text-sm leading-6 text-paper/70">
                That is the rent this target property could replace over the
                full comparison period.
              </p>
            </section>
            <section className="mt-12 rounded-card border border-stone bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl">
                Illustrative assumptions
              </h2>
              <ul className="mt-4 space-y-2 text-sm leading-6 text-ink/65">
                <li>
                  <span className="font-mono">
                    {RENT_ESCALATION_RATE * 100}%
                  </span>{" "}
                  annual rent escalation
                </li>
                <li>
                  <span className="font-mono">{APPRECIATION_RATE * 100}%</span>{" "}
                  annual property appreciation
                </li>
                <li>
                  <span className="font-mono">
                    {OWNERSHIP_COST_RATE * 100}%
                  </span>{" "}
                  annual service charges
                </li>
                <li>
                  <span className="font-mono">5%</span> mortgage rate over{" "}
                  <span className="font-mono">25 years</span>
                </li>
                <li>Buying the target property today at the target price</li>
              </ul>
              <p className="mt-5 text-xs leading-5 text-ink/50">
                These are fixed illustrative assumptions, not a promise of
                future returns. Your bank will confirm final figures.
              </p>
            </section>
            <div className="mt-12 flex justify-end border-t border-stone pt-6">
              <NextLink href="/properties">Next: Properties</NextLink>
            </div>
          </>
        )}
      </PageFrame>
    </GuardedPage>
  );
}
