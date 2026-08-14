# Homeownership Readiness

A calm, private-banking-inspired platform for high-income UAE renters. It turns
a short financial questionnaire into an instant readiness score, a rent-versus-
buy comparison, a savings sandbox, and a shortlist of illustrative properties.

## Routes

- `/` — introduction and Sarah/Omar sample-profile shortcuts
- `/profile` — profile summary, document vault, and purchase milestones
- `/assess` — three-step readiness assessment
- `/results` — readiness hero, score, path to ownership, and five matches
- `/rent-vs-buy` — monthly comparison, crossover graph, and long-term horizons
- `/properties` — five matches with a session-persisted shortlist
- `/financials` — live affordability sandbox without changing the saved profile

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The other useful commands are:

```bash
npm run test   # run the Vitest suite
npm run lint   # run ESLint
npm run build  # create a production build
```

The app is entirely client-side and needs no environment variables, backend,
database, authentication, or API keys.

## Illustrative data

The readiness and rent-versus-buy calculations use fixed illustrative
assumptions, including a 7% upfront fee buffer, a 5% home loan over 25 years,
5% annual rent escalation, 3% annual appreciation, and 1.2% annual service
charges. The property inventory is illustrative sample data, not live
listings. A bank must confirm final eligibility and figures.
