import { FormEvent, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import {
  BLOOD_GROUPS,
  COMPATIBLE_DONORS_FOR_RECIPIENT,
} from '../data/initialData';
import {
  BloodComponent,
  BloodGroup,
  BloodRequest,
  BloodUnit,
  RequestStatus,
  RequestUrgency,
} from '../types';

interface RequestsViewProps {
  requests: BloodRequest[];
  inventory: BloodUnit[];
  isNewModalOpen: boolean;
  onOpenNewModal: () => void;
  onCloseNewModal: () => void;
  onAddRequest: (req: BloodRequest) => void;
  onIssueRequest: (requestId: string, bagIds: string[], bagNumbers: string[]) => void;
  onCancelRequest: (requestId: string) => void;
}

export function findMatchingUnits(
  req: BloodRequest,
  inventory: BloodUnit[],
): BloodUnit[] {
  const usable = inventory.filter((u) => u.status !== 'Reserved');
  const compatibleGroups =
    req.component === 'Packed RBC' || req.component === 'Whole Blood'
      ? COMPATIBLE_DONORS_FOR_RECIPIENT[req.bloodGroup]
      : [req.bloodGroup];

  // Prioritize exact blood group match first, then compatible universal donors
  const exactMatches = usable.filter(
    (u) => u.component === req.component && u.bloodGroup === req.bloodGroup,
  );
  const compatibleMatches = usable.filter(
    (u) =>
      u.component === req.component &&
      u.bloodGroup !== req.bloodGroup &&
      compatibleGroups.includes(u.bloodGroup),
  );

  return [...exactMatches, ...compatibleMatches];
}

export function RequestsView({
  requests,
  inventory,
  isNewModalOpen,
  onOpenNewModal,
  onCloseNewModal,
  onAddRequest,
  onIssueRequest,
  onCancelRequest,
}: RequestsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | RequestStatus>('All');

  // New request form state
  const [patientName, setPatientName] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [ward, setWard] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [component, setComponent] = useState<BloodComponent>('Packed RBC');
  const [unitsRequired, setUnitsRequired] = useState('1');
  const [urgency, setUrgency] = useState<RequestUrgency>('Urgent');

  const filteredRequests = requests.filter(
    (r) => statusFilter === 'All' || r.status === statusFilter,
  );

  function handleCreateRequest(e: FormEvent) {
    e.preventDefault();
    if (!patientName.trim() || !hospitalName.trim()) return;

    onAddRequest({
      id: `req-${Date.now()}`,
      requestCode: `REQ-${Math.floor(8850 + Math.random() * 1100)}`,
      patientName: patientName.trim(),
      hospitalName: hospitalName.trim(),
      ward: ward.trim() || 'Emergency Ward',
      bloodGroup,
      component,
      unitsRequired: Math.max(1, Math.min(6, Number(unitsRequired) || 1)),
      urgency,
      requestedAt: 'Just now',
      status: 'Pending',
    });

    setPatientName('');
    setHospitalName('');
    setWard('');
    setUnitsRequired('1');
    onCloseNewModal();
  }

  return (
    <div className="space-y-6">
      {/* Filter & Action Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['All', 'Pending', 'Issued', 'Cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Blood Request</span>
        </button>
      </div>

      {/* Requisitions List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filteredRequests.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-semibold text-slate-900">
              No requisitions in this status
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Switch filters or create a new hospital blood request.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredRequests.map((req) => {
              const matchingUnits = findMatchingUnits(req, inventory);
              const selectedBags = matchingUnits.slice(0, req.unitsRequired);
              const canFulfill = selectedBags.length >= req.unitsRequired;

              return (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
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
                      <span aria-hidden="true">·</span>
                      <span>{req.requestedAt}</span>
                    </div>

                    <p className="text-base font-semibold text-slate-900">
                      {req.hospitalName} — {req.patientName}
                    </p>
                    <p className="text-xs text-slate-600">{req.ward}</p>

                    {req.status === 'Pending' && (
                      <div className="pt-1 text-xs">
                        {canFulfill ? (
                          <span className="font-medium text-emerald-700">
                            Cross-Match Ready:{' '}
                            {selectedBags
                              .map((b) => `${b.bagNumber} (${b.bloodGroup})`)
                              .join(', ')}
                          </span>
                        ) : (
                          <span className="font-medium text-rose-700">
                            Insufficient Stock: {matchingUnits.length} of{' '}
                            {req.unitsRequired} compatible units available
                          </span>
                        )}
                      </div>
                    )}

                    {req.status === 'Issued' && req.issuedFromBags && (
                      <p className="pt-1 font-mono text-xs text-emerald-700">
                        Dispatched Bags: {req.issuedFromBags.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end shrink-0">
                    <div className="flex items-center gap-1.5 text-xs font-medium">
                      {req.status === 'Issued' ? (
                        <>
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-600"
                            aria-hidden="true"
                          />
                          <span className="text-emerald-700">Issued</span>
                        </>
                      ) : req.status === 'Cancelled' ? (
                        <>
                          <XCircle
                            className="h-4 w-4 text-slate-400"
                            aria-hidden="true"
                          />
                          <span className="text-slate-500">Cancelled</span>
                        </>
                      ) : req.urgency === 'Emergency' ? (
                        <>
                          <ShieldAlert
                            className="h-4 w-4 text-rose-600"
                            aria-hidden="true"
                          />
                          <span className="text-rose-700">Emergency</span>
                        </>
                      ) : req.urgency === 'Urgent' ? (
                        <>
                          <AlertTriangle
                            className="h-4 w-4 text-amber-600"
                            aria-hidden="true"
                          />
                          <span className="text-amber-700">Urgent</span>
                        </>
                      ) : (
                        <span className="text-slate-600">Routine</span>
                      )}
                    </div>

                    {req.status === 'Pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!canFulfill}
                          onClick={() =>
                            onIssueRequest(
                              req.id,
                              selectedBags.map((b) => b.id),
                              selectedBags.map((b) => b.bagNumber),
                            )
                          }
                          className={`min-h-[38px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${
                            canFulfill
                              ? 'bg-slate-900 text-white hover:bg-slate-800'
                              : 'cursor-not-allowed border border-slate-200 bg-slate-50 text-slate-400'
                          }`}
                        >
                          Cross-Match &amp; Issue
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelRequest(req.id)}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Hospital Blood Request Modal */}
      {isNewModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-request-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2
                id="new-request-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Create Hospital Blood Requisition
              </h2>
              <button
                type="button"
                onClick={onCloseNewModal}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-4 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-patient"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Patient Name
                  </label>
                  <input
                    id="req-patient"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Suresh Deshpande"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="req-hospital"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Hospital Name
                  </label>
                  <input
                    id="req-hospital"
                    type="text"
                    required
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    placeholder="Ruby Hall Clinic"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="req-ward"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Ward / ICU Unit
                  </label>
                  <input
                    id="req-ward"
                    type="text"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    placeholder="Surgical ICU · Bed 2"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="req-urgency"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Urgency Level
                  </label>
                  <select
                    id="req-urgency"
                    value={urgency}
                    onChange={(e) =>
                      setUrgency(e.target.value as RequestUrgency)
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  >
                    <option value="Emergency">Emergency (Immediate)</option>
                    <option value="Urgent">Urgent (Within 2 hrs)</option>
                    <option value="Routine">Routine (Scheduled)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="req-group"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Blood Group
                  </label>
                  <select
                    id="req-group"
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
                    htmlFor="req-comp"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Component
                  </label>
                  <select
                    id="req-comp"
                    value={component}
                    onChange={(e) =>
                      setComponent(e.target.value as BloodComponent)
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  >
                    <option value="Packed RBC">Packed RBC</option>
                    <option value="Whole Blood">Whole Blood</option>
                    <option value="Fresh Frozen Plasma">
                      Fresh Frozen Plasma
                    </option>
                    <option value="Platelets">Platelets</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="req-units"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Units
                  </label>
                  <input
                    id="req-units"
                    type="number"
                    min={1}
                    max={6}
                    value={unitsRequired}
                    onChange={(e) => setUnitsRequired(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-rose-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={onCloseNewModal}
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800 whitespace-nowrap shrink-0"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
