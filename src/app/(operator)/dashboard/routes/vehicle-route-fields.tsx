'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { NIGERIA_STATES, getCitiesForState } from '@/lib/nigeria-locations';
import { VEHICLE_TYPES } from '@/lib/constants';

export interface GeneralRouteOption {
  id: string;
  origin_city: string;
  origin_state: string;
  destination_city: string;
  destination_state: string;
}

export interface VehicleRouteDefaultValues {
  originState?: string;
  originCity?: string;
  destState?: string;
  destCity?: string;
  pickupTerminal?: string;
  pickupAddress?: string;
  dropoffTerminal?: string;
  dropoffAddress?: string;
  vehicleType?: string;
  busNumber?: string;
  departureTime?: string;
  fare?: string | number;
  seatsTotal?: string | number;
  durationHours?: string | number;
  durationMinutes?: string | number;
}

const SELECT_CLASS =
  'w-full px-4 py-3 rounded-xl border border-mist dark:border-white/10 bg-white dark:bg-dark-surface text-sm font-body text-foreground focus:outline-none focus:ring-2 focus:ring-pine/20 dark:focus:ring-emerald/30 focus:border-pine dark:focus:border-emerald disabled:opacity-50 disabled:cursor-not-allowed transition-colors';

function RequiredStar() {
  return <span className="text-emerald ml-0.5" aria-hidden="true">*</span>;
}

export function VehicleRouteFields({
  generalRoutes = [],
  locationsMap,
  defaultValues,
  disabled = false,
}: {
  generalRoutes?: GeneralRouteOption[];
  locationsMap?: Record<string, string[]>;
  defaultValues?: VehicleRouteDefaultValues;
  disabled?: boolean;
}) {
  const [selectedCorridorId, setSelectedCorridorId] = useState('');
  const [originState, setOriginState] = useState(defaultValues?.originState ?? '');
  const [originCity, setOriginCity] = useState(defaultValues?.originCity ?? '');
  const [destState, setDestState] = useState(defaultValues?.destState ?? '');
  const [destCity, setDestCity] = useState(defaultValues?.destCity ?? '');
  const [vehicleType, setVehicleType] = useState(defaultValues?.vehicleType || 'Bus');

  const rawOriginCities = getCitiesForState(originState, locationsMap);
  const rawDestCities   = getCitiesForState(destState, locationsMap);
  const originCities = originCity && !rawOriginCities.includes(originCity)
    ? [originCity, ...rawOriginCities]
    : rawOriginCities;
  const destCities = destCity && !rawDestCities.includes(destCity)
    ? [destCity, ...rawDestCities]
    : rawDestCities;

  function handleCorridorPreset(corridorId: string) {
    setSelectedCorridorId(corridorId);
    const match = generalRoutes.find((r) => r.id === corridorId);
    if (!match) return;
    setOriginState(match.origin_state);
    setOriginCity(match.origin_city);
    setDestState(match.destination_state);
    setDestCity(match.destination_city);
  }

  return (
    <>
      {generalRoutes.length > 0 && (
        <div className="p-3.5 rounded-xl bg-mist/60 dark:bg-white/5 border border-mist dark:border-white/10">
          <label htmlFor="corridor-preset" className="block font-body text-xs font-semibold text-foreground/70 uppercase tracking-wider mb-1.5">
            Existing Route Corridor (optional quick fill)
          </label>
          <select
            id="corridor-preset"
            value={selectedCorridorId}
            disabled={disabled}
            onChange={(e) => handleCorridorPreset(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Choose an existing corridor or pick states below</option>
            {generalRoutes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.origin_city}, {r.origin_state} to {r.destination_city}, {r.destination_state}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Origin */}
      <div>
        <p className="font-body text-xs font-semibold text-foreground/40 uppercase tracking-widest mb-2">Origin</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="font-body text-sm font-medium text-foreground">
              State<RequiredStar />
            </label>
            <select
              name="origin_state"
              required
              disabled={disabled}
              value={originState}
              onChange={(e) => {
                setSelectedCorridorId('');
                setOriginState(e.target.value);
                setOriginCity('');
              }}
              className={SELECT_CLASS}
            >
              <option value="">Select state</option>
              {NIGERIA_STATES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-body text-sm font-medium text-foreground">
              Region / City<RequiredStar />
            </label>
            <select
              name="origin_city"
              required
              disabled={disabled || !originState}
              value={originCity}
              onChange={(e) => {
                setSelectedCorridorId('');
                setOriginCity(e.target.value);
              }}
              className={SELECT_CLASS}
            >
              <option value="">{originState ? 'Select region' : 'Select state first'}</option>
              {originCities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Destination */}
      <div>
        <p className="font-body text-xs font-semibold text-foreground/40 uppercase tracking-widest mb-2">Destination</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="font-body text-sm font-medium text-foreground">
              State<RequiredStar />
            </label>
            <select
              name="destination_state"
              required
              disabled={disabled}
              value={destState}
              onChange={(e) => {
                setSelectedCorridorId('');
                setDestState(e.target.value);
                setDestCity('');
              }}
              className={SELECT_CLASS}
            >
              <option value="">Select state</option>
              {NIGERIA_STATES.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-body text-sm font-medium text-foreground">
              Region / City<RequiredStar />
            </label>
            <select
              name="destination_city"
              required
              disabled={disabled || !destState}
              value={destCity}
              onChange={(e) => {
                setSelectedCorridorId('');
                setDestCity(e.target.value);
              }}
              className={SELECT_CLASS}
            >
              <option value="">{destState ? 'Select region' : 'Select state first'}</option>
              {destCities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Terminal details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Pickup Terminal/Park"
          name="pickup_terminal"
          placeholder="e.g. Upper Sakponba Motor Park"
          defaultValue={defaultValues?.pickupTerminal ?? ''}
          disabled={disabled}
          showRequiredMark
          required
        />
        <Input
          label="Pickup Address (optional)"
          name="pickup_address"
          placeholder="e.g. 12 Sakponba Rd"
          defaultValue={defaultValues?.pickupAddress ?? ''}
          disabled={disabled}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Dropoff Terminal (optional)"
          name="dropoff_terminal"
          placeholder="e.g. Jibowu Bus Stop"
          defaultValue={defaultValues?.dropoffTerminal ?? ''}
          disabled={disabled}
        />
        <Input
          label="Dropoff Address (optional)"
          name="dropoff_address"
          placeholder="e.g. 5 Jibowu St, Yaba"
          defaultValue={defaultValues?.dropoffAddress ?? ''}
          disabled={disabled}
        />
      </div>

      {/* Vehicle + schedule details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="font-body text-sm font-medium text-foreground">
            Vehicle Type<RequiredStar />
          </label>
          <select
            name="vehicle_type"
            required
            disabled={disabled}
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className={SELECT_CLASS}
          >
            {VEHICLE_TYPES.map((vt) => (
              <option key={vt} value={vt}>{vt}</option>
            ))}
          </select>
        </div>
        <Input
          label="Vehicle Number"
          name="bus_number"
          type="number"
          min="1"
          placeholder="e.g. 1"
          defaultValue={defaultValues?.busNumber ?? ''}
          disabled={disabled}
          showRequiredMark
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          label="Departure Time"
          name="departure_time"
          type="time"
          defaultValue={defaultValues?.departureTime ?? ''}
          disabled={disabled}
          showRequiredMark
          required
        />
        <Input
          label="Fare (₦)"
          name="fare"
          type="number"
          min="0"
          step="100"
          defaultValue={defaultValues?.fare ?? ''}
          disabled={disabled}
          showRequiredMark
          required
        />
        <Input
          label="Total Seats"
          name="seats_total"
          type="number"
          min="1"
          defaultValue={defaultValues?.seatsTotal ?? ''}
          disabled={disabled}
          showRequiredMark
          required
        />
      </div>

      {/* Expected trip duration */}
      <div className="flex flex-col gap-1.5">
        <label className="font-body text-sm font-medium text-foreground">
          Expected Trip Duration (optional)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            label=""
            name="duration_hours"
            type="number"
            min="0"
            max="48"
            placeholder="Hours"
            defaultValue={defaultValues?.durationHours ?? '1'}
            disabled={disabled}
          />
          <Input
            label=""
            name="duration_minutes"
            type="number"
            min="0"
            max="59"
            placeholder="Minutes"
            defaultValue={defaultValues?.durationMinutes ?? '0'}
            disabled={disabled}
          />
        </div>
        <p className="text-[10px] text-foreground/40 font-body">
          Used to time-gate trip completion. Default: 1 hour.
        </p>
      </div>
    </>
  );
}
