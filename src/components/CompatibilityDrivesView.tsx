import { FormEvent, useState } from 'react';
import { CheckCircle2, Plus, UserPlus } from 'lucide-react';
import {
  BLOOD_GROUPS,
  COMPATIBLE_DONORS_FOR_RECIPIENT,
  COMPATIBLE_RECIPIENTS_FOR_DONOR,
  DONATION_DRIVE_IMAGE,
  SCREENING_BENCH_IMAGE,
} from '../data/initialData';
import { BloodGroup, BloodUnit, DonationDrive } from '../types';
import { ResilientImage } from './ResilientImage';

interface CompatibilityDrivesViewProps {
  inventory: BloodUnit[];
  drives: DonationDrive[];
  onRegisterDriveDonor: (driveId: string) => void;
  onAddDrive: (drive: DonationDrive) => void;
}

export function CompatibilityDrivesView({
  inventory,
  drives,
  onRegisterDriveDonor,
  onAddDrive,
}: CompatibilityDrivesViewProps) {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>('A-');
  const [mode, setMode] = useState<'recipient' | 'donor'>('recipient');

  // Add drive form state
  const [showAddDrive, setShowAddDrive] = useState(false);
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [venue, setVenue] = useState('');
  const [date, setDate] = useState('Dec 20, 2026');
  const [targetUnits, setTargetUnits] = useState('80');

  const compatibleList =
    mode === 'recipient'
      ? COMPATIBLE_DONORS_FOR_RECIPIENT[selectedGroup]
      : COMPATIBLE_RECIPIENTS_FOR_DONOR[selectedGroup];

  const usableInventory = inventory.filter((u) => u.status !== 'Reserved');

  function handleAddDrive(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !venue.trim()) return;

    onAddDrive({
      id: `drv-${Date.now()}`,
      title: title.trim(),
      organizer: organizer.trim() || 'Campus Medical Unit',
      venue: venue.trim(),
      date: date.trim() || 'TBD',
      timeWindow: '09:30 AM – 03:30 PM',
      targetUnits: Math.max(10, Number(targetUnits) || 80),
      registeredDonors: 1,
    });

    setTitle('');
    setOrganizer('');
    setVenue('');
    setShowAddDrive(false);
  }

  return (
    <div className="space-y-8">
      {/* Interactive ABO / Rh Compatibility Explorer */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Interactive ABO / Rh Compatibility Matrix
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Select a blood group to inspect safe Red Blood Cell (RBC)
                  matching and current stock
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setMode('recipient')}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'recipient'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Can Receive From
                </button>
                <button
                  type="button"
                  onClick={() => setMode('donor')}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'donor'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Can Donate To
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {BLOOD_GROUPS.map((group) => {
                const isSelected = group === selectedGroup;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedGroup(group)}
                    className={`min-h-[42px] rounded-lg border px-2 py-2 font-mono text-sm font-semibold transition-colors ${
                      isSelected
                        ? 'border-rose-700 bg-rose-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs font-medium text-slate-500">
                {mode === 'recipient'
                  ? `Patient with blood group ${selectedGroup} can safely receive RBC units from:`
                  : `Donor with blood group ${selectedGroup} can safely donate RBC units to:`}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {BLOOD_GROUPS.map((group) => {
                  const isCompatible = compatibleList.includes(group);
                  const stockCount = usableInventory.filter(
                    (u) => u.bloodGroup === group,
                  ).length;

                  return (
                    <div
                      key={group}
                      className={`rounded-lg border p-3 ${
                        isCompatible
                          ? 'border-emerald-200 bg-white'
                          : 'border-slate-200 bg-slate-100/50 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                          {group}
                        </span>
                        {isCompatible && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-600"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">
                        {isCompatible ? 'Compatible' : 'Incompatible'}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                        {stockCount} in bank
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col border-t border-slate-200 bg-slate-50 lg:col-span-4 lg:border-l lg:border-t-0">
            <div className="h-48 w-full overflow-hidden border-b border-slate-200">
              <ResilientImage
                src={SCREENING_BENCH_IMAGE}
                alt="Automated blood typing and cross-matching laboratory analyzer"
                title="Serology & Cross-Matching Bench"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-3 p-6 text-xs leading-relaxed text-slate-600">
              <p className="text-sm font-semibold text-slate-900">
                Clinical Cross-Match Protocol
              </p>
              <p>
                <span className="font-mono font-semibold text-slate-900">
                  O-
                </span>{' '}
                serves as the universal Red Blood Cell donor for emergency
                trauma when group typing is pending.
              </p>
              <p>
                <span className="font-mono font-semibold text-slate-900">
                  AB+
                </span>{' '}
                is the universal RBC recipient and universal plasma donor.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Voluntary Donation Camps & Drives */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Blood Donation Camps &amp; Campus Drives
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Schedule new collection camps and track registered student/public
              donors
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddDrive((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showAddDrive ? 'Close Form' : 'Schedule Camp'}</span>
          </button>
        </div>

        {showAddDrive && (
          <form
            onSubmit={handleAddDrive}
            className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/60 p-5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
          >
            <div className="lg:col-span-3">
              <label
                htmlFor="drive-title"
                className="block text-xs font-medium text-slate-700"
              >
                Camp Title
              </label>
              <input
                id="drive-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Hostel Block Blood Drive"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="drive-venue"
                className="block text-xs font-medium text-slate-700"
              >
                Venue
              </label>
              <input
                id="drive-venue"
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Student Activity Center"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="drive-org"
                className="block text-xs font-medium text-slate-700"
              >
                Organizer
              </label>
              <input
                id="drive-org"
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="NSS Unit"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="drive-date"
                className="block text-xs font-medium text-slate-700"
              >
                Date
              </label>
              <input
                id="drive-date"
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="h-10 w-full rounded-lg bg-rose-700 px-4 text-xs font-medium text-white hover:bg-rose-800 whitespace-nowrap shrink-0"
              >
                Save Camp
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-y-0">
          {drives.map((drive) => {
            const pct = Math.min(
              100,
              Math.round((drive.registeredDonors / drive.targetUnits) * 100),
            );
            return (
              <div key={drive.id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="mb-4 h-40 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    <ResilientImage
                      src={DONATION_DRIVE_IMAGE}
                      alt={drive.title}
                      title={drive.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    {drive.date} · {drive.timeWindow}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {drive.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {drive.venue} · Organized by {drive.organizer}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Donor Turnout Goal</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {drive.registeredDonors} / {drive.targetUnits} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-rose-700"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onRegisterDriveDonor(drive.id)}
                    className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>+1 Walk-in Donor Registration</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
