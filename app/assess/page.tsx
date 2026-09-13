"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PageFrame, PlatformShell } from "@/components/platform";
import { useProfile } from "@/lib/profile-context";
import type {
  CreditHistory,
  Employment,
  Residency,
  UserProfile,
} from "@/lib/types";

type FormState = {
  monthlyIncome: string;
  residency: Residency;
  employmentStatus: Employment;
  creditHistory: CreditHistory;
  monthlyRent: string;
  existingMonthlyDebt: string;
  currentSavings: string;
  savingsCapacity: string;
  documentsReady: UserProfile["documentsReady"];
  targetPropertyPrice: string;
  desiredTimelineMonths: string;
  preferredLocation: string;
  preferredPropertyType: UserProfile["preferredPropertyType"];
};

const initialForm: FormState = {
  monthlyIncome: "",
  residency: "UAE Resident",
  employmentStatus: "Salaried",
  creditHistory: "Established",
  monthlyRent: "",
  existingMonthlyDebt: "",
  currentSavings: "",
  savingsCapacity: "30",
  documentsReady: {
    emiratesIdOrVisa: true,
    salaryCertificateOrTradeLicense: true,
    bankStatements: true,
    proofOfFundsSource: true,
  },
  targetPropertyPrice: "",
  desiredTimelineMonths: "6",
  preferredLocation: "",
  preferredPropertyType: "Studio",
};

const creditOptions: Array<{
  value: CreditHistory;
  label: string;
  detail: string;
}> = [
  {
    value: "Established",
    label: "I have UAE credit history",
    detail: "You have a borrowing record lenders can check.",
  },
  {
    value: "Limited",
    label: "Limited UAE credit history",
    detail: "You have some borrowing history, but not much yet.",
  },
  {
    value: "None",
    label: "None yet",
    detail: "You have not borrowed in the UAE before.",
  },
];

function parseAmount(value: string) {
  const parsed = Number(value.replace(/,/g, ""));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function hasAmount(value: string) {
  const parsed = Number(value.replace(/,/g, ""));
  return value.trim() !== "" && Number.isFinite(parsed) && parsed >= 0;
}

function fieldClassName() {
  return "mt-2 w-full rounded-card border border-stone bg-paper px-4 py-3 text-right font-mono text-ink outline-none transition focus:border-brass";
}

function formFromProfile(profile: UserProfile): FormState {
  return {
    monthlyIncome: String(profile.monthlyIncome),
    residency: profile.residency,
    employmentStatus: profile.employmentStatus,
    creditHistory: profile.creditHistory,
    monthlyRent: String(profile.monthlyRent),
    existingMonthlyDebt: String(profile.existingMonthlyDebt),
    currentSavings: String(profile.currentSavings),
    savingsCapacity: String(Math.round(profile.savingsCapacity * 100)),
    documentsReady: profile.documentsReady,
    targetPropertyPrice: String(profile.targetPropertyPrice),
    desiredTimelineMonths: String(profile.desiredTimelineMonths),
    preferredLocation: profile.preferredLocation,
    preferredPropertyType: profile.preferredPropertyType,
  };
}

export default function AssessPage() {
  const router = useRouter();
  const { hydrated, profile, setProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(initialForm);
  const [error, setError] = useState("");
  const hasEditedForm = useRef(false);
  const hasSeededProfile = useRef(false);

  useEffect(() => {
    if (!hydrated || !profile || hasEditedForm.current || hasSeededProfile.current)
      return;
    setForm(formFromProfile(profile));
    hasSeededProfile.current = true;
  }, [hydrated, profile]);

  const savingsPercentage = parseAmount(form.savingsCapacity);
  const savingsAmount =
    parseAmount(form.monthlyIncome) * (savingsPercentage / 100);

  function updateField<K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) {
    hasEditedForm.current = true;
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function validateCurrentStep() {
    if (
      step === 1 &&
      (!hasAmount(form.monthlyIncome) || parseAmount(form.monthlyIncome) <= 0)
    ) {
      setError("Add your monthly income to continue.");
      return false;
    }
    if (
      step === 2 &&
      (!hasAmount(form.monthlyRent) ||
        !hasAmount(form.existingMonthlyDebt) ||
        !hasAmount(form.currentSavings) ||
        !hasAmount(form.savingsCapacity))
    ) {
      setError(
        "Complete your rent, debt, savings and savings capacity to continue.",
      );
      return false;
    }
    if (
      step === 3 &&
      (!hasAmount(form.targetPropertyPrice) ||
        parseAmount(form.targetPropertyPrice) <= 0 ||
        !form.preferredLocation.trim() ||
        !hasAmount(form.desiredTimelineMonths))
    ) {
      setError("Add a target price and preferred location to continue.");
      return false;
    }
    return true;
  }

  function nextStep() {
    if (!validateCurrentStep()) return;
    setStep((current) => Math.min(3, current + 1));
  }

  function submitAssessment() {
    if (!validateCurrentStep()) return;
    const profile: UserProfile = {
      monthlyIncome: parseAmount(form.monthlyIncome),
      residency: form.residency,
      employmentStatus: form.employmentStatus,
      monthlyRent: parseAmount(form.monthlyRent),
      existingMonthlyDebt: parseAmount(form.existingMonthlyDebt),
      currentSavings: parseAmount(form.currentSavings),
      savingsCapacity: Math.min(1, Math.max(0, savingsPercentage / 100)),
      creditHistory: form.creditHistory,
      targetPropertyPrice: parseAmount(form.targetPropertyPrice),
      desiredTimelineMonths: Math.min(
        36,
        Math.max(6, parseAmount(form.desiredTimelineMonths) || 6),
      ),
      preferredLocation: form.preferredLocation.trim(),
      preferredPropertyType: form.preferredPropertyType,
      documentsReady: form.documentsReady,
    };
    setProfile(profile);
    router.push("/results");
  }

  return (
    <PlatformShell active="Assessment">
      <PageFrame className="max-w-3xl">
        <Link
          href="/"
          className="text-sm text-ink/60 transition hover:text-brass"
        >
          ← Home
        </Link>
        <div
          className="mt-12 flex items-center gap-2"
          aria-label={`Step ${step} of 3`}
        >
          {[1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={`h-2.5 w-2.5 rounded-full ${
                dot <= step ? "bg-brass" : "bg-stone"
              }`}
            />
          ))}
        </div>
        <div className="mt-8">
          <p className="text-sm font-medium text-brass">
            A few details about you
          </p>
          <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">
            {step === 1 && "About you"}
            {step === 2 && "Where you are now"}
            {step === 3 && "Your goal"}
          </h1>
          <p className="mt-4 text-ink/65">
            {step === 1 &&
              "Start with the basics so we can understand your position."}
            {step === 2 &&
              "Tell us what you have today and what you can set aside."}
            {step === 3 && "Choose the home and timeline you have in mind."}
          </p>
        </div>

        <section className="mt-8 rounded-card border border-stone bg-white p-6 shadow-sm sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <label className="block text-sm font-medium">
                Monthly income
                <span className="mt-1 block font-normal text-ink/60">
                  Your gross income in AED
                </span>
                <input
                  type="number"
                  min="0"
                  inputMode="decimal"
                  placeholder="e.g. 30,000"
                  value={form.monthlyIncome}
                  onChange={(event) =>
                    updateField("monthlyIncome", event.target.value)
                  }
                  className={fieldClassName()}
                />
              </label>
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Residency
                  <select
                    value={form.residency}
                    onChange={(event) =>
                      updateField("residency", event.target.value as Residency)
                    }
                    className={fieldClassName().replace(
                      "text-right",
                      "text-left",
                    )}
                  >
                    <option>UAE Resident</option>
                    <option>UAE National</option>
                    <option>Non-Resident</option>
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  Employment status
                  <select
                    value={form.employmentStatus}
                    onChange={(event) =>
                      updateField(
                        "employmentStatus",
                        event.target.value as Employment,
                      )
                    }
                    className={fieldClassName().replace(
                      "text-right",
                      "text-left",
                    )}
                  >
                    <option>Salaried</option>
                    <option>Self-Employed</option>
                  </select>
                </label>
              </div>
              <fieldset>
                <legend className="text-sm font-medium">
                  UAE credit history
                </legend>
                <div className="mt-3 space-y-3">
                  {creditOptions.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer gap-3 rounded-card border border-stone p-4 transition has-[:checked]:border-brass has-[:checked]:bg-paper"
                    >
                      <input
                        type="radio"
                        name="creditHistory"
                        value={option.value}
                        checked={form.creditHistory === option.value}
                        onChange={() =>
                          updateField("creditHistory", option.value)
                        }
                        className="mt-1 accent-brass"
                      />
                      <span>
                        <span className="block text-sm font-medium">
                          {option.label}
                        </span>
                        <span className="mt-1 block text-sm text-ink/60">
                          {option.detail}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Monthly rent
                  <span className="mt-1 block font-normal text-ink/60">
                    What you pay today in AED
                  </span>
                  <input
                    type="number"
                    min="0"
                    inputMode="decimal"
                    placeholder="e.g. 8,000"
                    value={form.monthlyRent}
                    onChange={(event) =>
                      updateField("monthlyRent", event.target.value)
                    }
                    className={fieldClassName()}
                  />
                </label>
                <label className="block text-sm font-medium">
                  Existing monthly debt payments
                  <span className="mt-1 block font-normal text-ink/60">
                    All current payments in AED
                  </span>
                  <input
                    type="number"
                    min="0"
                    inputMode="decimal"
                    placeholder="e.g. 2,000"
                    value={form.existingMonthlyDebt}
                    onChange={(event) =>
                      updateField("existingMonthlyDebt", event.target.value)
                    }
                    className={fieldClassName()}
                  />
                </label>
                <label className="block text-sm font-medium">
                  Current savings
                  <span className="mt-1 block font-normal text-ink/60">
                    Cash you could use upfront in AED
                  </span>
                  <input
                    type="number"
                    min="0"
                    inputMode="decimal"
                    placeholder="e.g. 150,000"
                    value={form.currentSavings}
                    onChange={(event) =>
                      updateField("currentSavings", event.target.value)
                    }
                    className={fieldClassName()}
                  />
                </label>
                <label className="block text-sm font-medium">
                  Share of income you can save
                  <span className="mt-1 block font-normal text-ink/60">
                    A percentage of your monthly income
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      inputMode="decimal"
                      placeholder="30"
                      value={form.savingsCapacity}
                      onChange={(event) =>
                        updateField("savingsCapacity", event.target.value)
                      }
                      className={`${fieldClassName()} pr-10`}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-ink/60">
                      %
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink/60">
                    That is{" "}
                    <span className="font-mono text-ink">
                      AED {Math.round(savingsAmount).toLocaleString("en-US")}
                    </span>{" "}
                    each month.
                  </p>
                </label>
              </div>
              <fieldset>
                <legend className="text-sm font-medium">
                  Documents you have ready
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["emiratesIdOrVisa", "My Emirates ID or valid visa"],
                      [
                        "salaryCertificateOrTradeLicense",
                        "My salary certificate or trade licence",
                      ],
                      ["bankStatements", "My recent bank statements"],
                      [
                        "proofOfFundsSource",
                        "Proof of where my funds came from",
                      ],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-start gap-3 rounded-card border border-stone p-4 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={form.documentsReady[key]}
                        onChange={(event) => {
                          hasEditedForm.current = true;
                          setForm((current) => ({
                            ...current,
                            documentsReady: {
                              ...current.documentsReady,
                              [key]: event.target.checked,
                            },
                          }));
                        }}
                        className="mt-0.5 h-4 w-4 accent-brass"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <label className="block text-sm font-medium">
                Target property price
                <span className="mt-1 block font-normal text-ink/60">
                  The home price you are considering in AED
                </span>
                <input
                  type="number"
                  min="0"
                  inputMode="decimal"
                  placeholder="e.g. 1,500,000"
                  value={form.targetPropertyPrice}
                  onChange={(event) =>
                    updateField("targetPropertyPrice", event.target.value)
                  }
                  className={fieldClassName()}
                />
              </label>
              <label className="block text-sm font-medium">
                Desired timeline
                <span className="mt-1 block font-normal text-ink/60">
                  How many months until you would like to be ready
                </span>
                <select
                  value={form.desiredTimelineMonths}
                  onChange={(event) =>
                    updateField("desiredTimelineMonths", event.target.value)
                  }
                  className={fieldClassName().replace(
                    "text-right",
                    "text-left",
                  )}
                >
                  {Array.from({ length: 31 }, (_, index) => index + 6).map(
                    (months) => (
                      <option key={months} value={months}>
                        {months} months
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Preferred location
                <input
                  type="text"
                  placeholder="e.g. Dubai Hills"
                  value={form.preferredLocation}
                  onChange={(event) =>
                    updateField("preferredLocation", event.target.value)
                  }
                  className={`${fieldClassName()} text-left font-sans`}
                />
              </label>
              <label className="block text-sm font-medium">
                Preferred property type
                <select
                  value={form.preferredPropertyType}
                  onChange={(event) =>
                    updateField(
                      "preferredPropertyType",
                      event.target
                        .value as UserProfile["preferredPropertyType"],
                    )
                  }
                  className={fieldClassName().replace(
                    "text-right",
                    "text-left",
                  )}
                >
                  <option>Studio</option>
                  <option>1 Bedroom Apartment</option>
                  <option>2 bedroom Apartment</option>
                </select>
              </label>
            </div>
          )}

          {error && (
            <p className="mt-6 text-sm text-rust" role="alert">
              {error}
            </p>
          )}
          <div className="mt-8 flex justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setStep((current) => current - 1);
                  setError("");
                }}
                className="rounded-card border border-ink/20 px-5 py-3 font-medium text-ink transition hover:border-brass hover:text-brass"
              >
                Back
              </button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="rounded-card bg-brass px-6 py-3 font-medium text-white shadow-sm transition hover:bg-brass/90"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={submitAssessment}
                className="rounded-card bg-brass px-6 py-3 font-medium text-white shadow-sm transition hover:bg-brass/90"
              >
                See my readiness
              </button>
            )}
          </div>
        </section>
        {profile && (
          <div className="mt-8 border-t border-stone pt-6">
            <Link
              href="/results"
              className="text-sm font-medium text-brass transition hover:text-ink"
            >
              Return to your saved results
            </Link>
          </div>
        )}
      </PageFrame>
    </PlatformShell>
  );
}
