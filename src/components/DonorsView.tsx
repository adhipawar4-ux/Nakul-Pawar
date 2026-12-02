import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Droplet,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../data/initialData';
import { BloodGroup, DonorRecord } from '../types';

interface DonorsViewProps {
  donors: DonorRecord[];
  onRegisterDonor: (donor: DonorRecord) => void;
  onRecordDonation: (donorId: string) => void;
  onDeleteDonor: (donorId: string) => void;
}

function evaluateEligibility(
  age: number,
  weightKg: number,
  hemoglobin: number,
  lastDonationDate: string,
): { eligible: boolean; reason?: string } {
  const issues: string[] = [];
  if (age < 18 || age > 65) {
    issues.push('Age must be 18–65 years');
  }
  if (weightKg < 50) {
    issues.push('Weight below 50 kg minimum');
  }
  if (hemoglobin < 12.5) {
    issues.push('Hemoglobin below 12.5 g/dL');
  }
  if (lastDonationDate && lastDonationDate !== 'Never') {
    const last = new Date(lastDonationDate);
    const today = new Date();
    const diffDays = Math.floor(
      (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (!Number.isNaN(diffDays) && diffDays < 90) {
      issues.push(`${90 - diffDays} days left in 90-day cooling period`);
    }
  }

  if (issues.length > 0) {
    return { eligible: false, reason: issues.join(' · ') };
  }
  return { eligible: true };
}

export function DonorsView({
  donors,
  onRegisterDonor,
  onRecordDonation,
  onDeleteDonor,
}: DonorsViewProps) {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'All' | BloodGroup>('All');
  const [eligibilityFilter, setEligibilityFilter] = useState<
    'all' | 'eligible' | 'deferred'
  >('all');
  const [showModal, setShowModal] = useState(false);

  // Donor form state
  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [age, setAge] = useState('22');
  const [weightKg, setWeightKg] = useState('64');
  const [hemoglobin, setHemoglobin] = useState('14.0');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Pune');
  const [lastDonationDate, setLastDonationDate] = useState('Never');

  const previewCheck = evaluateEligibility(
    Number(age) || 0,
    Number(weightKg) || 0,
    Number(hemoglobin) || 0,
    lastDonationDate,
  );

  const filteredDonors = donors.filter((donor) => {
    const matchesGroup =
      groupFilter === 'All' || donor.bloodGroup === groupFilter;
    const matchesEligibility =
      eligibilityFilter === 'all' ||
      (eligibilityFilter === 'eligible' && donor.eligible) ||
      (eligibilityFilter === 'deferred' && !donor.eligible);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      donor.name.toLowerCase().includes(q) ||
      donor.city.toLowerCase().includes(q) ||
      donor.phone.toLowerCase().includes(q);
    return matchesGroup && matchesEligibility && matchesSearch;
  });

  function handleRegister(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const ageNum = Number(age) || 21;
    const weightNum = Number(weightKg) || 60;
    const hbNum = Number(hemoglobin) || 13.5;
    const check = evaluateEligibility(
      ageNum,
      weightNum,
      hbNum,
      lastDonationDate,
    );

    onRegisterDonor({
      id: `d-${Date.now()}`,
      name: name.trim(),
      bloodGroup,
      age: ageNum,
      weightKg: weightNum,
      hemoglobin: hbNum,
      phone: phone.trim() || '+91 98000 00000',
      city: city.trim() || 'Pune',
      lastDonationDate: lastDonationDate.trim() || 'Never',
      totalDonations: lastDonationDate === 'Never' ? 0 : 1,
      eligible: check.eligible,
      deferralReason: check.reason,
    });

    setName('');
    setPhone('');
    setLastDonationDate('Never');
    setShowModal(false);
  }

  return (
    <div className="space-y-6">
      {/* Filter & Register Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['all', 'eligible', 'deferred'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setEligibilityFilter(tab)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  eligibilityFilter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'all' ? 'All Donors' : tab}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter donors by blood group"
            value={groupFilter}
            onChange={(e) =>
              setGroupFilter(e.target.value as 'All' | BloodGroup)
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs font-medium text-slate-700 focus:border-rose-600 focus:outline-none"
          >
            <option value="All">All Groups</option>
            {BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search donor or city..."
              aria-label="Search donors"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Register Donor</span>
          </button>
        </div>
      </div>

      {/* Donor Directory Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filteredDonors.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No donors found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing filters or register a new voluntary donor.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setGroupFilter('All');
                setEligibilityFilter('all');
              }}
              className="mt-4 min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Donor</th>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3">Vitals (Age / Wt / Hb)</th>
                  <th className="px-4 py-3">Last Donation</th>
                  <th className="px-4 py-3">Clinical Screening</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredDonors.map((donor) => (
                  <tr
                    key={donor.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{donor.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {donor.city} · {donor.phone}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 font-mono text-sm font-semibold text-rose-700">
                      {donor.bloodGroup}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                      {donor.age} yrs · {donor.weightKg} kg ·{' '}
                      {donor.hemoglobin.toFixed(1)} g/dL
                    </td>

                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                      {donor.lastDonationDate} ({donor.totalDonations}x)
                    </td>

                    <td className="px-4 py-3.5">
                      {donor.eligible ? (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                          <span>Eligible Now</span>
                        </div>
                      ) : (
                        <div className="flex items-start gap-1.5 text-xs font-medium text-rose-700">
                          <XCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
                            aria-hidden="true"
                          />
                          <span>
                            Deferred
                            {donor.deferralReason
                              ? ` · ${donor.deferralReason}`
                              : ''}
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={!donor.eligible}
                          onClick={() => onRecordDonation(donor.id)}
                          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                            donor.eligible
                              ? 'border-slate-200 bg-white text-slate-800 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800'
                              : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                          }`}
                        >
                          <Droplet className="h-3 w-3" aria-hidden="true" />
                          <span>Collect Unit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDonor(donor.id)}
                          aria-label={`Remove donor ${donor.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Register Donor Modal with Live Eligibility Pre-Check */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-donor-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2
                id="register-donor-title"
                className="text-base font-semibold text-slate-900"
              >
                Register Voluntary Blood Donor
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="donor-name"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Full Name
                  </label>
                  <input
                    id="donor-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aditya Pawar"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donor-group"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Blood Group
                  </label>
                  <select
                    id="donor-group"
                    value={bloodGroup}
                    onChange={(e) =>
                      setBloodGroup(e.target.value as BloodGroup)
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  >
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="donor-age"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Age (yrs)
                  </label>
                  <input
                    id="donor-age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donor-weight"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Weight (kg)
                  </label>
                  <input
                    id="donor-weight"
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donor-hb"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Hb (g/dL)
                  </label>
                  <input
                    id="donor-hb"
                    type="number"
                    step="0.1"
                    value={hemoglobin}
                    onChange={(e) => setHemoglobin(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="donor-phone"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Phone
                  </label>
                  <input
                    id="donor-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98230..."
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donor-city"
                    className="block text-xs font-medium text-slate-700"
                  >
                    City
                  </label>
                  <input
                    id="donor-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="donor-last"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Last Donation
                  </label>
                  <input
                    id="donor-last"
                    type="text"
                    value={lastDonationDate}
                    onChange={(e) => setLastDonationDate(e.target.value)}
                    placeholder="YYYY-MM-DD or Never"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-xs text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Automated Eligibility Screening Preview */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <p className="font-medium text-slate-700">
                  Automated Eligibility Screening
                </p>
                <p
                  className={`mt-1 font-medium ${
                    previewCheck.eligible
                      ? 'text-emerald-700'
                      : 'text-rose-700'
                  }`}
                >
                  {previewCheck.eligible
                    ? 'Cleared: Donor meets age, weight (≥50 kg), Hb (≥12.5 g/dL), and 90-day interval rules.'
                    : `Deferred: ${previewCheck.reason}`}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800 whitespace-nowrap shrink-0"
                >
                  Save Donor Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
