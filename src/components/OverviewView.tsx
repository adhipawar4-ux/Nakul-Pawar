import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  ShieldAlert,
} from 'lucide-react';
import {
  BLOOD_GROUPS,
  DONATION_DRIVE_IMAGE,
  LAB_HERO_IMAGE,
} from '../data/initialData';
import {
  BloodGroup,
  BloodRequest,
  BloodUnit,
  DonationDrive,
  DonorRecord,
  NavSection,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface OverviewViewProps {
  inventory: BloodUnit[];
  donors: DonorRecord[];
  requests: BloodRequest[];
  drives: DonationDrive[];
  onNavigate: (section: NavSection) => void;
  onFilterInventoryByGroup: (group: BloodGroup) => void;
}

export function OverviewView({
  inventory,
  donors,
  requests,
  drives,
  onNavigate,
  onFilterInventoryByGroup,
}: OverviewViewProps) {
  const usableUnits = inventory.filter((u) => u.status !== 'Reserved');
  const totalVolumeLiters = (
    usableUnits.reduce((sum, u) => sum + u.volumeMl, 0) / 1000
  ).toFixed(2);
  const expiringCount = inventory.filter(
    (u) => u.status === 'Expiring Soon',
  ).length;

  const stockByGroup = BLOOD_GROUPS.map((group) => {
    const count = usableUnits.filter((u) => u.bloodGroup === group).length;
    return {
      group,
      count,
      level:
        count === 0
          ? ('critical' as const)
          : count === 1
            ? ('low' as const)
            : ('adequate' as const),
    };
  });

  const criticalGroups = stockByGroup.filter((g) => g.count <= 1);
  const pendingRequests = requests.filter((r) => r.status === 'Pending');
  const emergencyCount = pendingRequests.filter(
    (r) => r.urgency === 'Emergency',
  ).length;
  const eligibleDonors = donors.filter((d) => d.eligible).length;

  return (
    <div className="space-y-8">
      {/* 4-Column Clinical Telemetry Strip */}
      <section
        aria-label="Blood Bank Summary"
        className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">
            Available Blood Units
          </p>
          <p className="mt-2 font-mono text-2xl font-medium tracking-tight text-slate-900 tabular-nums">
            {usableUnits.length}{' '}
            <span className="text-xs font-normal text-slate-400">units</span>
          </p>
          <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
            {totalVolumeLiters} L total · {expiringCount} expiring soon
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">
            Low &amp; Critical Groups
          </p>
          <p className="mt-2 font-mono text-2xl font-medium tracking-tight text-slate-900 tabular-nums">
            {criticalGroups.length}{' '}
            <span className="text-xs font-normal text-slate-400">groups</span>
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs">
            {criticalGroups.length > 0 ? (
              <>
                <AlertTriangle
                  className="h-3.5 w-3.5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <span className="text-amber-700 truncate">
                  {criticalGroups.map((g) => g.group).join(', ')}
                </span>
              </>
            ) : (
              <>
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span className="text-emerald-700">All 8 groups stocked</span>
              </>
            )}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">
            Pending Requisitions
          </p>
          <p className="mt-2 font-mono text-2xl font-medium tracking-tight text-slate-900 tabular-nums">
            {pendingRequests.length}{' '}
            <span className="text-xs font-normal text-slate-400">active</span>
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs">
            {emergencyCount > 0 ? (
              <>
                <ShieldAlert
                  className="h-3.5 w-3.5 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <span className="font-medium text-rose-700">
                  {emergencyCount} emergency dispatch
                </span>
              </>
            ) : (
              <span className="text-slate-600">No emergency backlog</span>
            )}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">
            Eligible Donors Ready
          </p>
          <p className="mt-2 font-mono text-2xl font-medium tracking-tight text-slate-900 tabular-nums">
            {eligibleDonors}{' '}
            <span className="text-xs font-normal text-slate-400">
              / {donors.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Cleared 90-day &amp; Hb screening
          </p>
        </div>
      </section>

      {/* 2-Column Split: Facility Cold-Chain + Live 8-Group Stock & Active Requests */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="relative h-52 w-full overflow-hidden bg-slate-100 sm:h-60">
            <ResilientImage
              src={LAB_HERO_IMAGE}
              alt="Hospital blood bank laboratory with refrigerated cold-storage vaults"
              title="Central Blood Bank Cold-Chain Storage"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="font-mono text-xs text-slate-200">
                Cold Storage Nominal · 4.0 °C RBC Vault · -30.0 °C Plasma
              </p>
              <h2 className="mt-1 text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
                Live ABO / Rh Inventory Snapshot
              </h2>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-6">
            <div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {stockByGroup.map((item) => (
                  <button
                    key={item.group}
                    type="button"
                    onClick={() => onFilterInventoryByGroup(item.group)}
                    className="flex flex-col items-start rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-left transition-colors hover:border-rose-300 hover:bg-rose-50/40 focus-visible:outline-2 focus-visible:outline-rose-600"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono text-base font-semibold text-slate-900">
                        {item.group}
                      </span>
                      <Droplets
                        className={`h-3.5 w-3.5 ${
                          item.level === 'critical'
                            ? 'text-rose-600'
                            : item.level === 'low'
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2 font-mono text-lg font-medium text-slate-900 tabular-nums">
                      {item.count}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-medium ${
                        item.level === 'critical'
                          ? 'text-rose-700'
                          : item.level === 'low'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {item.level === 'critical'
                        ? 'Critical'
                        : item.level === 'low'
                          ? 'Low Stock'
                          : 'Adequate'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-500">
                Select any blood group above to inspect bag expiry &amp; storage
              </p>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <span>Open Full Inventory</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Hospital Requests Queue */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Hospital Dispatch Queue
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Active cross-match &amp; ward requisitions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('requests')}
              className="text-xs font-medium text-rose-700 hover:text-rose-800 hover:underline whitespace-nowrap shrink-0"
            >
              Manage Queue
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-200">
            {requests.slice(0, 4).map((req) => (
              <div
                key={req.id}
                className="flex items-start justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-800">
                      {req.requestCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-rose-700">
                      {req.bloodGroup}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {req.unitsRequired} unit{req.unitsRequired > 1 ? 's' : ''}{' '}
                      {req.component}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-900 truncate">
                    {req.hospitalName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 truncate">
                    Patient: {req.patientName} · {req.ward}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={`text-xs font-medium ${
                      req.status === 'Issued'
                        ? 'text-emerald-700'
                        : req.urgency === 'Emergency'
                          ? 'text-rose-700'
                          : req.urgency === 'Urgent'
                            ? 'text-amber-700'
                            : 'text-slate-600'
                    }`}
                  >
                    {req.status === 'Issued' ? 'Issued' : req.urgency}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {req.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Blood Donation Drives */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="h-48 border-b border-slate-200 bg-slate-100 md:col-span-4 md:h-auto md:border-b-0 md:border-r">
            <ResilientImage
              src={DONATION_DRIVE_IMAGE}
              alt="Clean organized campus hall for blood donation drive"
              title="Campus Blood Donation Camp"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between md:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Scheduled Collection Camps
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upcoming university and community voluntary donor drives
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('compatibility')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <span>Compatibility &amp; Camps</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-slate-200">
              {drives.map((drive) => (
                <div
                  key={drive.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {drive.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {drive.date} · {drive.timeWindow} · {drive.venue}
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs text-slate-700 tabular-nums shrink-0">
                    <span className="font-semibold text-slate-900">
                      {drive.registeredDonors}
                    </span>{' '}
                    / {drive.targetUnits} donors registered
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
