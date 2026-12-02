/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Activity,
  Droplets,
  GitCompareArrows,
  Hospital,
  Menu,
  Plus,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { CompatibilityDrivesView } from './components/CompatibilityDrivesView';
import { DonorsView } from './components/DonorsView';
import { InventoryView } from './components/InventoryView';
import { OverviewView } from './components/OverviewView';
import { RequestsView } from './components/RequestsView';
import {
  INITIAL_DONORS,
  INITIAL_DRIVES,
  INITIAL_INVENTORY,
  INITIAL_REQUESTS,
} from './data/initialData';
import {
  BloodGroup,
  BloodRequest,
  BloodUnit,
  DonationDrive,
  DonorRecord,
  NavSection,
  UnitStatus,
} from './types';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Activity;
}> = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'inventory', label: 'Blood Inventory', icon: Droplets },
  { id: 'donors', label: 'Donor Registry', icon: Users },
  { id: 'requests', label: 'Hospital Requests', icon: Hospital },
  { id: 'compatibility', label: 'Compatibility & Camps', icon: GitCompareArrows },
];

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  overview: {
    title: 'Blood Bank Operations',
    subtitle: 'Live ABO/Rh stock status, urgent hospital requisitions, and scheduled camps',
  },
  inventory: {
    title: 'Blood Component Inventory',
    subtitle: 'Cold-chain unit ledger across Whole Blood, Packed RBC, Plasma, and Platelets',
  },
  donors: {
    title: 'Voluntary Donor Registry',
    subtitle: 'Donor screening, hemoglobin eligibility verification, and unit collection',
  },
  requests: {
    title: 'Hospital Requests & Dispatch',
    subtitle: 'Cross-match compatible units in stock and issue bags to hospital wards',
  },
  compatibility: {
    title: 'ABO/Rh Matrix & Camps',
    subtitle: 'Transfusion compatibility reference paired with upcoming blood donation drives',
  },
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inventoryGroupFilter, setInventoryGroupFilter] = useState<'All' | BloodGroup>('All');
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);

  const [inventory, setInventory] = useState<BloodUnit[]>(() =>
    readStored('hemavault_inventory_v1', INITIAL_INVENTORY),
  );
  const [donors, setDonors] = useState<DonorRecord[]>(() =>
    readStored('hemavault_donors_v1', INITIAL_DONORS),
  );
  const [requests, setRequests] = useState<BloodRequest[]>(() =>
    readStored('hemavault_requests_v1', INITIAL_REQUESTS),
  );
  const [drives, setDrives] = useState<DonationDrive[]>(() =>
    readStored('hemavault_drives_v1', INITIAL_DRIVES),
  );

  useEffect(() => {
    window.localStorage.setItem('hemavault_inventory_v1', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    window.localStorage.setItem('hemavault_donors_v1', JSON.stringify(donors));
  }, [donors]);

  useEffect(() => {
    window.localStorage.setItem('hemavault_requests_v1', JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    window.localStorage.setItem('hemavault_drives_v1', JSON.stringify(drives));
  }, [drives]);

  function handleFilterInventoryByGroup(group: BloodGroup) {
    setInventoryGroupFilter(group);
    setActiveSection('inventory');
  }

  function handleAddUnit(unit: BloodUnit) {
    setInventory((prev) => [unit, ...prev]);
  }

  function handleUpdateUnitStatus(unitId: string, status: UnitStatus) {
    setInventory((prev) =>
      prev.map((u) => (u.id === unitId ? { ...u, status } : u)),
    );
  }

  function handleDeleteUnit(unitId: string) {
    setInventory((prev) => prev.filter((u) => u.id !== unitId));
  }

  function handleRegisterDonor(donor: DonorRecord) {
    setDonors((prev) => [donor, ...prev]);
  }

  function handleRecordDonation(donorId: string) {
    const donor = donors.find((d) => d.id === donorId);
    if (!donor || !donor.eligible) return;

    const today = new Date();
    const expiry = new Date(today);
    expiry.setDate(expiry.getDate() + 42);
    const todayStr = today.toISOString().slice(0, 10);

    const newUnit: BloodUnit = {
      id: `u-${Date.now()}`,
      bagNumber: `BAG-26-${Math.floor(1000 + Math.random() * 8999)}`,
      bloodGroup: donor.bloodGroup,
      component: 'Whole Blood',
      volumeMl: 450,
      collectedDate: todayStr,
      expiryDate: expiry.toISOString().slice(0, 10),
      storageChamber: 'Cold Vault A1 · 4.1 °C',
      status: 'Available',
    };

    setInventory((prev) => [newUnit, ...prev]);
    setDonors((prev) =>
      prev.map((d) =>
        d.id === donorId
          ? {
              ...d,
              lastDonationDate: todayStr,
              totalDonations: d.totalDonations + 1,
              eligible: false,
              deferralReason: '90-day cooling period active after today’s donation',
            }
          : d,
      ),
    );
  }

  function handleDeleteDonor(donorId: string) {
    setDonors((prev) => prev.filter((d) => d.id !== donorId));
  }

  function handleAddRequest(req: BloodRequest) {
    setRequests((prev) => [req, ...prev]);
  }

  function handleIssueRequest(
    requestId: string,
    bagIds: string[],
    bagNumbers: string[],
  ) {
    setInventory((prev) => prev.filter((u) => !bagIds.includes(u.id)));
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'Issued', issuedFromBags: bagNumbers }
          : r,
      ),
    );
  }

  function handleCancelRequest(requestId: string) {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Cancelled' } : r)),
    );
  }

  function handleRegisterDriveDonor(driveId: string) {
    setDrives((prev) =>
      prev.map((d) =>
        d.id === driveId ? { ...d, registeredDonors: d.registeredDonors + 1 } : d,
      ),
    );
  }

  function handleAddDrive(drive: DonationDrive) {
    setDrives((prev) => [drive, ...prev]);
  }

  function handleResetSampleData() {
    setInventory(INITIAL_INVENTORY);
    setDonors(INITIAL_DONORS);
    setRequests(INITIAL_REQUESTS);
    setDrives(INITIAL_DRIVES);
    setInventoryGroupFilter('All');
  }

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white lg:flex">
        <div>
          <div className="flex h-16 items-center border-b border-slate-200 px-6">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              HemaVault
            </span>
          </div>

          <nav aria-label="Primary Navigation" className="space-y-1 p-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-rose-50 text-rose-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-rose-700' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="px-2">
            <p className="text-xs font-medium text-slate-900">
              Central Blood Bank
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Clinical Transfusion Unit
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetSampleData}
            className="mt-3 flex min-h-[36px] w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset Sample Data</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="flex h-full w-64 flex-col justify-between border-r border-slate-200 bg-white">
            <div>
              <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
                <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                  HemaVault
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <nav className="space-y-1 p-3">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-rose-50 text-rose-800'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-rose-700' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-slate-200 p-4">
              <button
                type="button"
                onClick={() => {
                  handleResetSampleData();
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Sample Data</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="text-xs text-slate-500 truncate">
                HemaVault / {currentMeta.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveSection('requests');
              setIsNewRequestOpen(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Blood Request</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {currentMeta.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {currentMeta.subtitle}
            </p>
          </div>

          {activeSection === 'overview' && (
            <OverviewView
              inventory={inventory}
              donors={donors}
              requests={requests}
              drives={drives}
              onNavigate={setActiveSection}
              onFilterInventoryByGroup={handleFilterInventoryByGroup}
            />
          )}

          {activeSection === 'inventory' && (
            <InventoryView
              inventory={inventory}
              selectedGroupFilter={inventoryGroupFilter}
              onSelectGroupFilter={setInventoryGroupFilter}
              onAddUnit={handleAddUnit}
              onUpdateUnitStatus={handleUpdateUnitStatus}
              onDeleteUnit={handleDeleteUnit}
            />
          )}

          {activeSection === 'donors' && (
            <DonorsView
              donors={donors}
              onRegisterDonor={handleRegisterDonor}
              onRecordDonation={handleRecordDonation}
              onDeleteDonor={handleDeleteDonor}
            />
          )}

          {activeSection === 'requests' && (
            <RequestsView
              requests={requests}
              inventory={inventory}
              isNewModalOpen={isNewRequestOpen}
              onOpenNewModal={() => setIsNewRequestOpen(true)}
              onCloseNewModal={() => setIsNewRequestOpen(false)}
              onAddRequest={handleAddRequest}
              onIssueRequest={handleIssueRequest}
              onCancelRequest={handleCancelRequest}
            />
          )}

          {activeSection === 'compatibility' && (
            <CompatibilityDrivesView
              inventory={inventory}
              drives={drives}
              onRegisterDriveDonor={handleRegisterDriveDonor}
              onAddDrive={handleAddDrive}
            />
          )}
        </main>
      </div>
    </div>
  );
}
