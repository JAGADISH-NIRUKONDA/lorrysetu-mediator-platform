import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Truck,
  Navigation,
  WifiOff,
  List,
  Map as MapIcon,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import FleetStatusBadge from './FleetStatusBadge';

export default function LiveFleetTrackingView({
  currentUser,
  trucks = [],
}) {
  const companyId = currentUser?.id || 'USR-COMPANY-1';
  const companyTrucks = useMemo(
    () => trucks.filter((t) => !t.companyId || t.companyId === companyId),
    [trucks, companyId]
  );

  const [viewMode, setViewMode] = useState('map');
  const [selectedTruckId, setSelectedTruckId] = useState(
    () => companyTrucks[0]?.id || ''
  );
  const [simulationMode, setSimulationMode] = useState(false);

  const selectedTruck =
    companyTrucks.find((t) => t.id === selectedTruckId) || companyTrucks[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
              Live GPS Fleet Tracking & Route Monitoring
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
              <WifiOff className="w-3 h-3" />
              GPS Provider Unavailable
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Monitor company vehicles, assigned drivers, and route milestones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSimulationMode((s) => !s)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              simulationMode
                ? 'bg-[#F97316] text-white border-[#F97316]'
                : 'bg-white text-[#1E293B] border-slate-200 hover:bg-slate-50'
            }`}
          >
            {simulationMode ? 'Test Simulation: ON' : 'Test Simulation: OFF'}
          </button>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#1E293B] text-white'
                  : 'text-slate-600'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#1E293B] text-white'
                  : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Integration Notice */}
      <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
        <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
        <span>
          Live Google Maps & Socket.IO GPS telemetry are not configured in this
          environment. Coordinates and speed are not fabricated; enable{' '}
          <strong>Test Simulation</strong> only for UI preview.
        </span>
      </div>

      {companyTrucks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <Truck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-extrabold text-[#1E293B]">
            No fleet vehicles to track
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add trucks in Fleet Management to monitor them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Map / List Area */}
          <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            {viewMode === 'map' ? (
              <div className="h-80 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-6 space-y-2">
                <Navigation className="w-8 h-8 text-[#F97316]" />
                <p className="text-sm font-extrabold text-[#1E293B]">
                  {simulationMode
                    ? 'Test Simulation Map Preview'
                    : 'Interactive Fleet Map (Awaiting Maps API Key)'}
                </p>
                <p className="text-xs text-slate-500 max-w-md">
                  {selectedTruck
                    ? `Selected: ${selectedTruck.regNumber} • ${selectedTruck.location || 'Location unavailable'}`
                    : 'Select a vehicle from the panel to inspect its status.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {companyTrucks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTruckId(t.id)}
                    className={`w-full text-left py-3 px-3 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      selectedTruck?.id === t.id
                        ? 'bg-orange-50/50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#1E293B]">
                        {t.regNumber}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t.assignedDriver || 'Driver unassigned'}
                      </p>
                    </div>
                    <FleetStatusBadge status={t.status || 'Available'} />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Vehicle Tracking Details */}
          <aside className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Vehicle Tracking Details
            </h3>
            {selectedTruck && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-[#1E293B]">
                    {selectedTruck.regNumber}
                  </span>
                  <FleetStatusBadge status={selectedTruck.status || 'Available'} />
                </div>
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5">
                  <p className="flex items-center gap-1.5 text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                    <span>
                      {simulationMode
                        ? '16.5062° N, 80.6480° E (Test Simulation)'
                        : 'Coordinates unavailable'}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Last update: Unavailable</span>
                  </p>
                </div>
                <p className="text-slate-600">
                  Driver:{' '}
                  <strong className="text-[#1E293B]">
                    {selectedTruck.assignedDriver || 'Unassigned'}
                  </strong>
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
