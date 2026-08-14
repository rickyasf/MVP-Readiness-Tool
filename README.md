# Homeownership Readiness

A calm, private-banking-inspired MVP for high-income UAE renters. It turns a
short financial questionnaire into an instant readiness score, a six-dimension
breakdown, a savings path, and five illustrative property matches.

## Routes

- `/` — introduction and Sarah/Omar sample-profile shortcuts
- `/assess` — three-step readiness assessment
- `/results` — score, path to ownership, property matches, and next step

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

The readiness calculation uses fixed illustrative assumptions, including a 7%
upfront fee buffer and a 5% home loan over 25 years. The property inventory is
also illustrative sample data, not live listings. A bank must confirm final
eligibility and figures.
