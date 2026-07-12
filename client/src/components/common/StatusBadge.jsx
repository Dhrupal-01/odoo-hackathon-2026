import React from 'react';

const statusMap = {
  // Vehicle statuses
  'AVAILABLE': { label: 'Available', className: 'badge-available' },
  'ON_TRIP': { label: 'On Trip', className: 'badge-on-trip' },
  'IN_SHOP': { label: 'In Shop', className: 'badge-in-shop' },
  'RETIRED': { label: 'Retired', className: 'badge-retired' },
  // Driver statuses
  'OFF_DUTY': { label: 'Off Duty', className: 'badge-off-duty' },
  'SUSPENDED': { label: 'Suspended', className: 'badge-suspended' },
  // Trip statuses
  'DRAFT': { label: 'Draft', className: 'badge-draft' },
  'DISPATCHED': { label: 'Dispatched', className: 'badge-dispatched' },
  'COMPLETED': { label: 'Completed', className: 'badge-completed' },
  'CANCELLED': { label: 'Cancelled', className: 'badge-cancelled' },
  // Maintenance statuses
  'ACTIVE': { label: 'Active', className: 'badge-active' },
};

export default function StatusBadge({ status, size = 'sm' }) {
  const normalized = (status || '').toUpperCase().replace(/\s+/g, '_');
  const config = statusMap[normalized] || { label: status || 'Unknown', className: 'badge-draft' };

  const sizeClasses = size === 'xs' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span className={`inline-flex items-center rounded-md font-semibold whitespace-nowrap ${config.className} ${sizeClasses}`}>
      {config.label}
    </span>
  );
}
