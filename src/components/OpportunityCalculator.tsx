import React, { useMemo, useState } from 'react';
import { Calculator, Info } from 'lucide-react';
import { ProjectRecord } from '../types';
import { formatCurrency } from '../services/api';

type ModelOption = 'ACQUISITION' | 'PARTNERSHIP' | 'REGIONAL' | 'RECURRING';

function extractPercent(text: string | undefined, fallback: number): number {
  if (!text) return fallback;
  const m = /(\d+(?:\.\d+)?)\s*%/.exec(text);
  if (!m) return fallback;
  const val = parseFloat(m[1]);
  return isNaN(val) ? fallback : Math.min(100, Math.max(1, val));
}

function extractNumericPrice(project?: ProjectRecord): number {
  if (!project) return 225000;
  if (project.extension?.NumericAcquisitionPrice > 0) {
    return project.extension.NumericAcquisitionPrice;
  }
  const cleaned = (project.Price || '').replace(/[^0-9.]/g, '');
  const parsed = parseFloat(cleaned);
  return !isNaN(parsed) && parsed > 0 ? parsed : 100000;
}

export const OpportunityCalculator: React.FC<{
  project?: ProjectRecord;
  defaultCurrency?: string;
}> = ({ project, defaultCurrency = 'INR' }) => {
  const currency = project?.extension?.Currency || defaultCurrency;
  const initialUpfront = extractNumericPrice(project);
  const initialShare = extractPercent(project?.ProfitShare, 40);

  const [model, setModel] = useState<ModelOption>('PARTNERSHIP');
  const [activeCustomers, setActiveCustomers] = useState<number>(30);
  const [pricePerCustomer, setPricePerCustomer] = useState<number>(currency === 'INR' ? 999 : 49);
  const [upfrontCost, setUpfrontCost] = useState<number>(initialUpfront);
  const [operatingCostPercent, setOperatingCostPercent] = useState<number>(15);
  const [partnerSharePercent, setPartnerSharePercent] = useState<number>(initialShare);
  const [monthlyRetainerFee, setMonthlyRetainerFee] = useState<number>(
    project?.extension?.NumericMonthlyRetainer || (currency === 'INR' ? 4999 : 199)
  );

  const calc = useMemo(() => {
    const grossMonthly = activeCustomers * pricePerCustomer;
    const operatingCost = grossMonthly * (operatingCostPercent / 100);
    const netBeforeSplit = Math.max(0, grossMonthly - operatingCost);

    let partnerMonthlyNet = 0;
    let effectiveUpfront = 0;

    if (model === 'ACQUISITION') {
      effectiveUpfront = upfrontCost;
      partnerMonthlyNet = netBeforeSplit;
    } else if (model === 'PARTNERSHIP') {
      effectiveUpfront = 0;
      partnerMonthlyNet = netBeforeSplit * (partnerSharePercent / 100);
    } else if (model === 'REGIONAL') {
      effectiveUpfront = Math.round(upfrontCost * 0.4);
      partnerMonthlyNet = Math.max(0, netBeforeSplit * (partnerSharePercent / 100));
    } else {
      // RECURRING reseller / agency retainer
      effectiveUpfront = 0;
      partnerMonthlyNet = Math.max(0, netBeforeSplit - monthlyRetainerFee);
    }

    const annualProjected = partnerMonthlyNet * 12;
    const paybackMonths =
      effectiveUpfront > 0 && partnerMonthlyNet > 0
        ? Math.ceil(effectiveUpfront / partnerMonthlyNet)
        : 0;

    return {
      grossMonthly,
      operatingCost,
      netBeforeSplit,
      partnerMonthlyNet,
      annualProjected,
      effectiveUpfront,
      paybackMonths,
    };
  }, [
    model,
    activeCustomers,
    pricePerCustomer,
    upfrontCost,
    operatingCostPercent,
    partnerSharePercent,
    monthlyRetainerFee,
  ]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Deterministic Unit-Economics Estimator
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Model your target customer volume &amp; participation structure transparently.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Currency: {currency}
        </span>
      </div>

      {/* Model Selector Tabs (Responsive Adaptive Wrap) */}
      <div className="mt-4 flex flex-wrap gap-2 sm:grid sm:grid-cols-4">
        {(
          [
            { id: 'PARTNERSHIP', label: 'Founding Partner' },
            { id: 'ACQUISITION', label: 'Turnkey Buyout' },
            { id: 'REGIONAL', label: 'Regional License' },
            { id: 'RECURRING', label: 'Recurring SaaS' },
          ] as Array<{ id: ModelOption; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setModel(tab.id)}
            className={`flex-1 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
              model === tab.id
                ? 'border-brand-700 bg-brand-700 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* User Parameters */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Paying Customers / Stores</span>
            <span className="tabular-nums text-brand-700 dark:text-brand-400">{activeCustomers}</span>
          </label>
          <input
            type="range"
            min={5}
            max={250}
            step={5}
            value={activeCustomers}
            onChange={(e) => setActiveCustomers(Number(e.target.value))}
            className="mt-2 w-full accent-brand-700"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Monthly Subscription / Client ({currency})
          </label>
          <input
            type="number"
            min={0}
            value={pricePerCustomer}
            onChange={(e) => setPricePerCustomer(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        {(model === 'PARTNERSHIP' || model === 'REGIONAL') && (
          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Partner Net Profit Share (%)</span>
              <span className="tabular-nums text-emerald-600">{partnerSharePercent}%</span>
            </label>
            <input
              type="range"
              min={10}
              max={80}
              step={5}
              value={partnerSharePercent}
              onChange={(e) => setPartnerSharePercent(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
          </div>
        )}

        {(model === 'ACQUISITION' || model === 'REGIONAL') && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Turnkey / Base Asset Value ({currency})
            </label>
            <input
              type="number"
              min={0}
              value={upfrontCost}
              onChange={(e) => setUpfrontCost(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        )}

        {model === 'RECURRING' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Monthly Platform / SLA Retainer ({currency})
            </label>
            <input
              type="number"
              min={0}
              value={monthlyRetainerFee}
              onChange={(e) => setMonthlyRetainerFee(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        )}

        <div>
          <label className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Estimated Support / Sales Overhead (%)</span>
            <span className="tabular-nums">{operatingCostPercent}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={operatingCostPercent}
            onChange={(e) => setOperatingCostPercent(Number(e.target.value))}
            className="mt-2 w-full accent-slate-600"
          />
        </div>
      </div>

      {/* Deterministic Breakdown */}
      <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/50">
        <div>
          <div className="text-[11px] font-medium text-slate-500">Gross Monthly Billing</div>
          <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(calc.grossMonthly, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Your Monthly Net</div>
          <div className="mt-1 text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(calc.partnerMonthlyNet, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">Annualized Run Rate</div>
          <div className="mt-1 text-base font-bold tabular-nums text-brand-700 dark:text-brand-400">
            {formatCurrency(calc.annualProjected, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-medium text-slate-500">
            {calc.effectiveUpfront > 0 ? 'Modeled Payback' : 'Upfront Capital'}
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
            {calc.effectiveUpfront > 0
              ? calc.paybackMonths > 0
                ? `${calc.paybackMonths} months`
                : 'N/A'
              : formatCurrency(0, currency)}
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Formula: <code>(Customers × Price × (1 - Overhead%))</code>
          {model === 'PARTNERSHIP' || model === 'REGIONAL' ? ` × ${partnerSharePercent}% Partner Share` : ''}
          {model === 'RECURRING' ? ` − Monthly Retainer` : ''}. Scenario output reflects your chosen parameters and is not a guarantee of sales.
        </span>
      </p>
    </div>
  );
};
