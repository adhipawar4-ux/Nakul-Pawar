import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../data/initialData';
import {
  BloodComponent,
  BloodGroup,
  BloodUnit,
  UnitStatus,
} from '../types';

interface InventoryViewProps {
  inventory: BloodUnit[];
  selectedGroupFilter: 'All' | BloodGroup;
  onSelectGroupFilter: (group: 'All' | BloodGroup) => void;
  onAddUnit: (unit: BloodUnit) => void;
  onUpdateUnitStatus: (unitId: string, status: UnitStatus) => void;
  onDeleteUnit: (unitId: string) => void;
}

const COMPONENTS: Array<'All' | BloodComponent> = [
  'All',
  'Whole Blood',
  'Packed RBC',
  'Fresh Frozen Plasma',
  'Platelets',
];

const STATUSES: Array<'All' | UnitStatus> = [
  'All',
  'Available',
  'Reserved',
  'Expiring Soon',
];

export function InventoryView({
  inventory,
  selectedGroupFilter,
  onSelectGroupFilter,
  onAddUnit,
  onUpdateUnitStatus,
  onDeleteUnit,
}: InventoryViewProps) {
  const [componentFilter, setComponentFilter] = useState<'All' | BloodComponent>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | UnitStatus>('All');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add blood bag form state
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [component, setComponent] = useState<BloodComponent>('Packed RBC');
  const [volumeMl, setVolumeMl] = useState('350');
  const [storageChamber, setStorageChamber] = useState('Cold Vault A1 · 4.1 °C');

  const filteredUnits = inventory.filter((unit) => {
    const matchesGroup =
      selectedGroupFilter === 'All' || unit.bloodGroup === selectedGroupFilter;
    const matchesComponent =
      componentFilter === 'All' || unit.component === componentFilter;
    const matchesStatus =
      statusFilter === 'All' || unit.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      unit.bagNumber.toLowerCase().includes(q) ||
      unit.storageChamber.toLowerCase().includes(q) ||
      unit.bloodGroup.toLowerCase().includes(q);
    return matchesGroup && matchesComponent && matchesStatus && matchesSearch;
  });

  function handleAddUnit(e: FormEvent) {
    e.preventDefault();
    const today = new Date();
    const expiry = new Date(today);
    expiry.setDate(
      expiry.getDate() +
        (component === 'Platelets'
          ? 5
          : component === 'Fresh Frozen Plasma'
            ? 365
            : 42),
    );

    const newBagNum = `BAG-26-${Math.floor(1000 + Math.random() * 8999)}`;
    onAddUnit({
      id: `u-${Date.now()}`,
      bagNumber: newBagNum,
      bloodGroup,
      component,
      volumeMl: Math.max(50, Number(volumeMl) || 350),
      collectedDate: today.toISOString().slice(0, 10),
      expiryDate: expiry.toISOString().slice(0, 10),
      storageChamber: storageChamber.trim() || 'Cold Vault A1 · 4.1 °C',
      status: 'Available',
    });
    setShowAddModal(false);
  }

  return (
    <div className="space-y-6">
      {/* 8-Group Live Count Filter Strip */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
        <button
          type="button"
          onClick={() => onSelectGroupFilter('All')}
          className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
            selectedGroupFilter === 'All'
              ? 'border-rose-600 bg-rose-50/60'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <span className="text-xs font-medium text-slate-500">All Groups</span>
          <span className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {inventory.filter((u) => u.status !== 'Reserved').length}
          </span>
        </button>

        {BLOOD_GROUPS.map((group) => {
          const count = inventory.filter(
            (u) => u.bloodGroup === group && u.status !== 'Reserved',
          ).length;
          const active = selectedGroupFilter === group;
          return (
            <button
              key={group}
              type="button"
              onClick={() => onSelectGroupFilter(group)}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                active
                  ? 'border-rose-600 bg-rose-50/60'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span className="font-mono text-xs font-semibold text-slate-700">
                {group}
              </span>
              <span
                className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                  count === 0 ? 'text-rose-700' : 'text-slate-900'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters & Add Blood Bag Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by blood component"
            value={componentFilter}
            onChange={(e) =>
              setComponentFilter(e.target.value as 'All' | BloodComponent)
            }
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-rose-600 focus:outline-none"
          >
            {COMPONENTS.map((comp) => (
              <option key={comp} value={comp}>
                {comp === 'All' ? 'All Components' : comp}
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
              placeholder="Search Bag ID or vault..."
              aria-label="Search blood units"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Log Blood Unit</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filteredUnits.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No blood units match these filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Reset filters or log a newly screened blood bag into cold storage.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectGroupFilter('All');
                setComponentFilter('All');
                setStatusFilter('All');
                setSearch('');
              }}
              className="mt-4 min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Bag ID</th>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3">Component</th>
                  <th className="px-4 py-3 text-right">Volume</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3">Storage Chamber</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredUnits.map((unit) => (
                  <tr
                    key={unit.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-medium text-slate-900">
                      {unit.bagNumber}
                    </td>
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-rose-700">
                      {unit.bloodGroup}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{unit.component}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {unit.volumeMl} mL
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">
                      {unit.expiryDate}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {unit.storageChamber}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        {unit.status === 'Available' && (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <span className="text-emerald-700">Available</span>
                          </>
                        )}
                        {unit.status === 'Reserved' && (
                          <>
                            <Clock
                              className="h-3.5 w-3.5 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                            <span className="text-slate-700">Reserved</span>
                          </>
                        )}
                        {unit.status === 'Expiring Soon' && (
                          <>
                            <AlertTriangle
                              className="h-3.5 w-3.5 shrink-0 text-amber-600"
                              aria-hidden="true"
                            />
                            <span className="text-amber-700">Expiring Soon</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {unit.status === 'Reserved' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateUnitStatus(unit.id, 'Available')
                            }
                            className="min-h-[32px] rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            Release
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateUnitStatus(unit.id, 'Reserved')
                            }
                            className="min-h-[32px] rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                          >
                            Reserve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteUnit(unit.id)}
                          aria-label={`Remove bag ${unit.bagNumber}`}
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

      {/* Log New Blood Unit Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-unit-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2
                id="log-unit-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Log Screened Blood Unit
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddUnit} className="space-y-4 p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="unit-group"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Blood Group
                  </label>
                  <select
                    id="unit-group"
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

                <div>
                  <label
                    htmlFor="unit-volume"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Volume (mL)
                  </label>
                  <input
                    id="unit-volume"
                    type="number"
                    min={50}
                    max={500}
                    value={volumeMl}
                    onChange={(e) => setVolumeMl(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="unit-component"
                  className="block text-xs font-medium text-slate-700"
                >
                  Blood Component
                </label>
                <select
                  id="unit-component"
                  value={component}
                  onChange={(e) => {
                    const comp = e.target.value as BloodComponent;
                    setComponent(comp);
                    if (comp === 'Platelets') {
                      setVolumeMl('60');
                      setStorageChamber('Agitator Incubator P1 · 22.0 °C');
                    } else if (comp === 'Fresh Frozen Plasma') {
                      setVolumeMl('220');
                      setStorageChamber('Deep Freezer F1 · -30.0 °C');
                    } else if (comp === 'Whole Blood') {
                      setVolumeMl('450');
                      setStorageChamber('Cold Vault A1 · 4.1 °C');
                    } else {
                      setVolumeMl('350');
                      setStorageChamber('Cold Vault A1 · 4.1 °C');
                    }
                  }}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                >
                  <option value="Packed RBC">Packed RBC (42-day shelf life)</option>
                  <option value="Whole Blood">Whole Blood (42-day shelf life)</option>
                  <option value="Fresh Frozen Plasma">
                    Fresh Frozen Plasma (1-year frozen)
                  </option>
                  <option value="Platelets">Platelets (5-day agitator)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="unit-vault"
                  className="block text-xs font-medium text-slate-700"
                >
                  Storage Chamber
                </label>
                <input
                  id="unit-vault"
                  type="text"
                  value={storageChamber}
                  onChange={(e) => setStorageChamber(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800 whitespace-nowrap shrink-0"
                >
                  Add to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
