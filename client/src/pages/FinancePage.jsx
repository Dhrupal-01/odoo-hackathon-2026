import { useCallback, useEffect, useMemo, useState } from 'react';
import { DollarSign, Fuel } from 'lucide-react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import FormField from '../components/common/FormField';
import InlineMessage from '../components/common/InlineMessage';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SelectInput from '../components/common/SelectInput';
import SurfaceCard from '../components/common/SurfaceCard';
import TextArea from '../components/common/TextArea';
import TextInput from '../components/common/TextInput';
import { hasPermission } from '../constants/permissions';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { createExpense, createFuelLog, getExpenses, getFuelLogs } from '../services/financeService';
import { getTrips } from '../services/tripService';
import { getVehicles } from '../services/vehicleService';
import { formatCurrency, formatDate, formatDistanceKm, formatNumber } from '../utils/formatters';
import { humanizeToken } from '../utils/labels';

const EXPENSE_TYPE_OPTIONS = ['TOLL', 'MAINTENANCE', 'PARKING', 'PERMIT', 'OTHER'];

const EMPTY_FUEL_FORM = {
  vehicleId: '',
  tripId: '',
  liters: '',
  cost: '',
  odometerReading: '',
  date: new Date().toISOString().slice(0, 10)
};

const EMPTY_EXPENSE_FORM = {
  vehicleId: '',
  tripId: '',
  type: 'TOLL',
  amount: '',
  description: '',
  date: new Date().toISOString().slice(0, 10)
};

export default function FinancePage() {
  const auth = useAuth();
  const { showToast } = useToast();
  const canManageFinance = hasPermission(auth.user, 'finance.manage');
  const canViewTrips = hasPermission(auth.user, 'trips.view');
  const [activeTab, setActiveTab] = useState('fuel');
  const [resourcesState, setResourcesState] = useState({
    loading: true,
    error: null,
    vehicles: [],
    trips: []
  });
  const [fuelState, setFuelState] = useState({
    loading: true,
    error: null,
    records: []
  });
  const [expenseState, setExpenseState] = useState({
    loading: true,
    error: null,
    records: []
  });
  const [fuelForm, setFuelForm] = useState({
    values: EMPTY_FUEL_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false
  });
  const [expenseForm, setExpenseForm] = useState({
    values: EMPTY_EXPENSE_FORM,
    fieldErrors: {},
    formError: '',
    isSubmitting: false
  });

  const loadResources = useCallback(async () => {
    try {
      const requests = [getVehicles()];

      if (canViewTrips) {
        requests.push(getTrips());
      }

      const responses = await Promise.all(requests);
      const vehiclesResponse = responses[0];
      const tripsResponse = canViewTrips ? responses[1] : null;

      setResourcesState({
        loading: false,
        error: null,
        vehicles: vehiclesResponse.data.vehicles || [],
        trips: tripsResponse?.data?.trips || []
      });
    } catch (error) {
      setResourcesState({
        loading: false,
        error,
        vehicles: [],
        trips: []
      });
    }
  }, [canViewTrips]);

  const loadFinanceData = useCallback(async () => {
    try {
      const [fuelResponse, expenseResponse] = await Promise.all([
        getFuelLogs(),
        getExpenses()
      ]);

      setFuelState({
        loading: false,
        error: null,
        records: fuelResponse.data.records || []
      });
      setExpenseState({
        loading: false,
        error: null,
        records: expenseResponse.data.records || []
      });
    } catch (error) {
      setFuelState({
        loading: false,
        error,
        records: []
      });
      setExpenseState({
        loading: false,
        error,
        records: []
      });
    }
  }, []);

  useEffect(() => {
    loadResources();
    loadFinanceData();
  }, [loadFinanceData, loadResources]);

  const availableTripsForFuel = useMemo(
    () => resourcesState.trips.filter((trip) => !fuelForm.values.vehicleId || String(trip.vehicleId) === String(fuelForm.values.vehicleId)),
    [resourcesState.trips, fuelForm.values.vehicleId]
  );

  const availableTripsForExpense = useMemo(
    () => resourcesState.trips.filter((trip) => !expenseForm.values.vehicleId || String(trip.vehicleId) === String(expenseForm.values.vehicleId)),
    [resourcesState.trips, expenseForm.values.vehicleId]
  );

  const costSummary = useMemo(() => {
    const totalFuelCost = fuelState.records.reduce((sum, record) => sum + Number(record.cost || 0), 0);
    const totalExpenseCost = expenseState.records.reduce((sum, record) => sum + Number(record.amount || 0), 0);

    return {
      totalFuelCost,
      totalExpenseCost,
      totalOperationalCost: totalFuelCost + totalExpenseCost
    };
  }, [expenseState.records, fuelState.records]);

  function updateFuelField(field, value) {
    setFuelForm(current => ({
      ...current,
      values: {
        ...current.values,
        [field]: value,
        ...(field === 'vehicleId' ? { tripId: '' } : {})
      },
      formError: '',
      fieldErrors: {
        ...current.fieldErrors,
        [field]: undefined
      }
    }));
  }

  function updateExpenseField(field, value) {
    setExpenseForm(current => ({
      ...current,
      values: {
        ...current.values,
        [field]: value,
        ...(field === 'vehicleId' ? { tripId: '' } : {})
      },
      formError: '',
      fieldErrors: {
        ...current.fieldErrors,
        [field]: undefined
      }
    }));
  }

  function validateFuelForm() {
    const errors = {};

    if (!fuelForm.values.vehicleId) {
      errors.vehicleId = 'Select a vehicle.';
    }

    if (fuelForm.values.liters === '' || Number(fuelForm.values.liters) <= 0) {
      errors.liters = 'Liters must be greater than zero.';
    }

    if (fuelForm.values.cost === '' || Number(fuelForm.values.cost) < 0) {
      errors.cost = 'Cost cannot be negative.';
    }

    if (fuelForm.values.odometerReading !== '' && Number(fuelForm.values.odometerReading) < 0) {
      errors.odometerReading = 'Odometer reading cannot be negative.';
    }

    if (!fuelForm.values.date) {
      errors.date = 'Date is required.';
    }

    return errors;
  }

  function validateExpenseForm() {
    const errors = {};

    if (!expenseForm.values.vehicleId) {
      errors.vehicleId = 'Select a vehicle.';
    }

    if (expenseForm.values.amount === '' || Number(expenseForm.values.amount) < 0) {
      errors.amount = 'Amount cannot be negative.';
    }

    if (!expenseForm.values.date) {
      errors.date = 'Date is required.';
    }

    return errors;
  }

  async function handleFuelSubmit(event) {
    event.preventDefault();

    const fieldErrors = validateFuelForm();
    if (Object.keys(fieldErrors).length > 0) {
      setFuelForm(current => ({
        ...current,
        fieldErrors
      }));
      return;
    }

    setFuelForm(current => ({
      ...current,
      isSubmitting: true,
      formError: ''
    }));

    try {
      await createFuelLog({
        vehicleId: Number(fuelForm.values.vehicleId),
        tripId: fuelForm.values.tripId ? Number(fuelForm.values.tripId) : undefined,
        liters: Number(fuelForm.values.liters),
        cost: Number(fuelForm.values.cost),
        odometerReading: fuelForm.values.odometerReading === '' ? undefined : Number(fuelForm.values.odometerReading),
        date: fuelForm.values.date
      });

      showToast({
        title: 'Fuel log created',
        message: 'Finance lists and cost totals were refreshed from the backend.'
      });
      setFuelForm({
        values: EMPTY_FUEL_FORM,
        fieldErrors: {},
        formError: '',
        isSubmitting: false
      });
      await loadFinanceData();
    } catch (error) {
      setFuelForm(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  async function handleExpenseSubmit(event) {
    event.preventDefault();

    const fieldErrors = validateExpenseForm();
    if (Object.keys(fieldErrors).length > 0) {
      setExpenseForm(current => ({
        ...current,
        fieldErrors
      }));
      return;
    }

    setExpenseForm(current => ({
      ...current,
      isSubmitting: true,
      formError: ''
    }));

    try {
      await createExpense({
        vehicleId: Number(expenseForm.values.vehicleId),
        tripId: expenseForm.values.tripId ? Number(expenseForm.values.tripId) : undefined,
        type: expenseForm.values.type,
        amount: Number(expenseForm.values.amount),
        description: expenseForm.values.description.trim() || undefined,
        date: expenseForm.values.date
      });

      showToast({
        title: 'Expense created',
        message: 'Expense history and cost totals were refreshed from the backend.'
      });
      setExpenseForm({
        values: EMPTY_EXPENSE_FORM,
        fieldErrors: {},
        formError: '',
        isSubmitting: false
      });
      await loadFinanceData();
    } catch (error) {
      setExpenseForm(current => ({
        ...current,
        isSubmitting: false,
        fieldErrors: error.fieldErrors || {},
        formError: error.message
      }));
    }
  }

  if (resourcesState.loading && fuelState.loading && expenseState.loading) {
    return <LoadingState message="Loading finance data..." />;
  }

  const pageError = resourcesState.error || fuelState.error || expenseState.error;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Financial operations"
        title="Finance"
        description="Create fuel logs, capture operational expenses, and review the current cost picture for the demo fleet."
        actions={(
          <Button onClick={() => {
            loadResources();
            loadFinanceData();
          }}
          >
            Refresh finance
          </Button>
        )}
      />

      {!canViewTrips ? (
        <InlineMessage tone="info">
          Trip linking is optional here. Your role can create finance records without direct trip-list access.
        </InlineMessage>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'fuel', label: 'Fuel Logs' },
          { key: 'expenses', label: 'Expenses' },
          { key: 'summary', label: 'Cost Summary' }
        ].map((tab) => (
          <Button
            key={tab.key}
            variant={activeTab === tab.key ? 'primary' : 'secondary'}
            className="min-h-[38px] px-3 py-2"
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {pageError ? (
        <ErrorState
          title="Finance data unavailable"
          message={pageError.message}
          errors={pageError.errors}
          onRetry={() => {
            loadResources();
            loadFinanceData();
          }}
        />
      ) : null}

      {!pageError && activeTab === 'fuel' ? (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          {canManageFinance ? (
            <SurfaceCard className="p-5">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-text-primary">Create fuel log</h2>
                <p className="mt-1 text-sm text-text-secondary">Trip selection is optional and limited to the chosen vehicle.</p>
              </div>
              <form className="space-y-4" onSubmit={handleFuelSubmit}>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField id="fuel-vehicle" label="Vehicle" required error={fuelForm.fieldErrors.vehicleId}>
                    <SelectInput id="fuel-vehicle" value={fuelForm.values.vehicleId} onChange={(event) => updateFuelField('vehicleId', event.target.value)}>
                      <option value="">Select vehicle</option>
                      {resourcesState.vehicles.map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.registrationNumber} - {vehicle.name}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField
                    id="fuel-trip"
                    label="Trip"
                    hint={!canViewTrips ? 'Trip list is unavailable for your role. Leave this blank unless trip access is granted.' : undefined}
                  >
                    <SelectInput
                      id="fuel-trip"
                      value={fuelForm.values.tripId}
                      onChange={(event) => updateFuelField('tripId', event.target.value)}
                      disabled={!canViewTrips}
                    >
                      <option value="">No linked trip</option>
                      {availableTripsForFuel.map((trip) => (
                        <option key={trip.id} value={trip.id}>
                          {trip.tripNumber} - {trip.source} to {trip.destination}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField id="fuel-liters" label="Liters" required error={fuelForm.fieldErrors.liters}>
                    <TextInput id="fuel-liters" type="number" min="0" step="0.01" value={fuelForm.values.liters} onChange={(event) => updateFuelField('liters', event.target.value)} />
                  </FormField>
                  <FormField id="fuel-cost" label="Cost" required error={fuelForm.fieldErrors.cost}>
                    <TextInput id="fuel-cost" type="number" min="0" step="0.01" value={fuelForm.values.cost} onChange={(event) => updateFuelField('cost', event.target.value)} />
                  </FormField>
                  <FormField id="fuel-date" label="Date" required error={fuelForm.fieldErrors.date}>
                    <TextInput id="fuel-date" type="date" value={fuelForm.values.date} onChange={(event) => updateFuelField('date', event.target.value)} />
                  </FormField>
                  <FormField id="fuel-odometer" label="Odometer reading" error={fuelForm.fieldErrors.odometerReading}>
                    <TextInput id="fuel-odometer" type="number" min="0" step="0.01" value={fuelForm.values.odometerReading} onChange={(event) => updateFuelField('odometerReading', event.target.value)} />
                  </FormField>
                </div>

                {fuelForm.formError ? <InlineMessage tone="error">{fuelForm.formError}</InlineMessage> : null}

                <Button type="submit" className="gap-2" disabled={fuelForm.isSubmitting}>
                  <Fuel className="h-4 w-4" />
                  {fuelForm.isSubmitting ? 'Saving...' : 'Create fuel log'}
                </Button>
              </form>
            </SurfaceCard>
          ) : null}

          <SurfaceCard className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg font-semibold text-text-primary">Fuel logs</h2>
              <p className="mt-1 text-sm text-text-secondary">Live fuel history from the backend.</p>
            </div>
            <div className="divide-y divide-border">
              {fuelState.records.length ? fuelState.records.map((record) => (
                <div key={record.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{record.vehicle?.registrationNumber}</p>
                      <p className="mt-1 text-sm text-text-secondary">
                        {record.trip?.tripNumber || 'No linked trip'} · {formatNumber(record.liters)} L
                      </p>
                    </div>
                    <div className="text-right text-sm text-text-primary">
                      <p className="font-semibold">{formatCurrency(record.cost)}</p>
                      <p className="mt-1 text-xs text-text-secondary">{formatDate(record.date)}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-5">
                  <EmptyState title="No fuel logs" message="Fuel entries will appear here once created." />
                </div>
              )}
            </div>
          </SurfaceCard>
        </div>
      ) : null}

      {!pageError && activeTab === 'expenses' ? (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          {canManageFinance ? (
            <SurfaceCard className="p-5">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-text-primary">Create expense</h2>
                <p className="mt-1 text-sm text-text-secondary">Trip selection is optional and limited to the chosen vehicle.</p>
              </div>
              <form className="space-y-4" onSubmit={handleExpenseSubmit}>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField id="expense-vehicle" label="Vehicle" required error={expenseForm.fieldErrors.vehicleId}>
                    <SelectInput id="expense-vehicle" value={expenseForm.values.vehicleId} onChange={(event) => updateExpenseField('vehicleId', event.target.value)}>
                      <option value="">Select vehicle</option>
                      {resourcesState.vehicles.map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.registrationNumber} - {vehicle.name}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField
                    id="expense-trip"
                    label="Trip"
                    hint={!canViewTrips ? 'Trip list is unavailable for your role. Leave this blank unless trip access is granted.' : undefined}
                  >
                    <SelectInput
                      id="expense-trip"
                      value={expenseForm.values.tripId}
                      onChange={(event) => updateExpenseField('tripId', event.target.value)}
                      disabled={!canViewTrips}
                    >
                      <option value="">No linked trip</option>
                      {availableTripsForExpense.map((trip) => (
                        <option key={trip.id} value={trip.id}>
                          {trip.tripNumber} - {trip.source} to {trip.destination}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField id="expense-type" label="Expense type">
                    <SelectInput id="expense-type" value={expenseForm.values.type} onChange={(event) => updateExpenseField('type', event.target.value)}>
                      {EXPENSE_TYPE_OPTIONS.map((type) => (
                        <option key={type} value={type}>{humanizeToken(type)}</option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField id="expense-amount" label="Amount" required error={expenseForm.fieldErrors.amount}>
                    <TextInput id="expense-amount" type="number" min="0" step="0.01" value={expenseForm.values.amount} onChange={(event) => updateExpenseField('amount', event.target.value)} />
                  </FormField>
                  <FormField id="expense-date" label="Date" required error={expenseForm.fieldErrors.date}>
                    <TextInput id="expense-date" type="date" value={expenseForm.values.date} onChange={(event) => updateExpenseField('date', event.target.value)} />
                  </FormField>
                </div>
                <FormField id="expense-description" label="Description">
                  <TextArea id="expense-description" rows={3} value={expenseForm.values.description} onChange={(event) => updateExpenseField('description', event.target.value)} placeholder="Purpose or supporting context" />
                </FormField>

                {expenseForm.formError ? <InlineMessage tone="error">{expenseForm.formError}</InlineMessage> : null}

                <Button type="submit" className="gap-2" disabled={expenseForm.isSubmitting}>
                  <DollarSign className="h-4 w-4" />
                  {expenseForm.isSubmitting ? 'Saving...' : 'Create expense'}
                </Button>
              </form>
            </SurfaceCard>
          ) : null}

          <SurfaceCard className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg font-semibold text-text-primary">Expenses</h2>
              <p className="mt-1 text-sm text-text-secondary">Live operational expenses from the backend.</p>
            </div>
            <div className="divide-y divide-border">
              {expenseState.records.length ? expenseState.records.map((record) => (
                <div key={record.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{record.vehicle?.registrationNumber}</p>
                      <p className="mt-1 text-sm text-text-secondary">
                        {humanizeToken(record.type)} · {record.trip?.tripNumber || 'No linked trip'}
                      </p>
                      <p className="mt-1 text-sm text-text-secondary">{record.description || 'No description provided.'}</p>
                    </div>
                    <div className="text-right text-sm text-text-primary">
                      <p className="font-semibold">{formatCurrency(record.amount)}</p>
                      <p className="mt-1 text-xs text-text-secondary">{formatDate(record.date)}</p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="p-5">
                  <EmptyState title="No expenses" message="Expense entries will appear here once created." />
                </div>
              )}
            </div>
          </SurfaceCard>
        </div>
      ) : null}

      {!pageError && activeTab === 'summary' ? (
        <div className="grid gap-6 md:grid-cols-3">
          <SurfaceCard className="p-5">
            <p className="text-sm font-medium text-text-secondary">Fuel cost</p>
            <p className="mt-3 text-3xl font-semibold text-text-primary">{formatCurrency(costSummary.totalFuelCost)}</p>
          </SurfaceCard>
          <SurfaceCard className="p-5">
            <p className="text-sm font-medium text-text-secondary">Other expense cost</p>
            <p className="mt-3 text-3xl font-semibold text-text-primary">{formatCurrency(costSummary.totalExpenseCost)}</p>
          </SurfaceCard>
          <SurfaceCard className="p-5">
            <p className="text-sm font-medium text-text-secondary">Operational cost</p>
            <p className="mt-3 text-3xl font-semibold text-text-primary">{formatCurrency(costSummary.totalOperationalCost)}</p>
          </SurfaceCard>

          <SurfaceCard className="p-5 md:col-span-3">
            <h2 className="text-lg font-semibold text-text-primary">Current finance snapshot</h2>
            <p className="mt-2 text-sm text-text-secondary">
              Fuel entries: {fuelState.records.length} · Expense entries: {expenseState.records.length} ·
              Trips loaded: {resourcesState.trips.length} · Fleet odometer coverage: {formatDistanceKm(
                resourcesState.vehicles.reduce((sum, vehicle) => sum + Number(vehicle.odometer || 0), 0)
              )}
            </p>
          </SurfaceCard>
        </div>
      ) : null}
    </div>
  );
}
