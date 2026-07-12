import { Router } from 'express';
import { getActivity, getAlerts, getSummary } from '../controllers/dashboardController.js';
import authenticate from '../middleware/authenticate.js';
import validateRequest from '../middleware/validate.js';
import { dashboardFilterSchema } from '../validators/dashboardValidators.js';

const router = Router();

// Production endpoints (require token auth)
router.get('/summary', authenticate, validateRequest(dashboardFilterSchema), getSummary);
router.get('/alerts', authenticate, validateRequest(dashboardFilterSchema), getAlerts);
router.get('/recent-activity', authenticate, validateRequest(dashboardFilterSchema), getActivity);

// Hackathon Mock endpoints
router.get('/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      totalVehicles: { value: 120, trend: 4, trendDirection: 'up', title: 'Total Vehicles' },
      availableVehicles: { value: 85, trend: 2, trendDirection: 'up', title: 'Available Vehicles' },
      vehiclesInMaintenance: { value: 15, trend: -12, trendDirection: 'down', title: 'Vehicles In Maintenance' },
      driversOnDuty: { value: 92, trend: 8, trendDirection: 'up', title: 'Drivers On Duty' },
      activeTrips: { value: 48, trend: 15, trendDirection: 'up', title: 'Active Trips' },
      pendingTrips: { value: 14, trend: -5, trendDirection: 'down', title: 'Pending Trips' },
      fleetUtilization: { value: 78.5, trend: 3, trendDirection: 'up', title: 'Fleet Utilization %' }
    }
  });
});

router.get('/recent-trips', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 'TRIP-1024', vehicle: 'Volvo FH16 (KA-01-F-1234)', driver: 'Marcus Vance', status: 'Dispatched', distance: '342 km' },
      { id: 'TRIP-1023', vehicle: 'Scania R500 (KA-01-G-5678)', driver: 'Sarah Connor', status: 'Completed', distance: '120 km' },
      { id: 'TRIP-1022', vehicle: 'MAN TGX (KA-01-H-9012)', driver: 'John Doe', status: 'Draft', distance: '0 km' },
      { id: 'TRIP-1021', vehicle: 'Mercedes Actros (KA-01-J-3456)', driver: 'Jane Smith', status: 'Cancelled', distance: '450 km' },
      { id: 'TRIP-1020', vehicle: 'Volvo FH16 (KA-01-F-1234)', driver: 'Marcus Vance', status: 'Completed', distance: '280 km' }
    ]
  });
});

router.get('/notifications', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 1, type: 'warning', message: 'Driver license expiring for Marcus Vance (in 5 days)', time: '10 mins ago' },
      { id: 2, type: 'info', message: 'Vehicle Volvo FH16 entered maintenance', time: '1 hr ago' },
      { id: 3, type: 'dispatch', message: 'Pending trip TRIP-1022 awaiting dispatch', time: '2 hrs ago' },
      { id: 4, type: 'success', message: 'Trip TRIP-1020 completed successfully by Sarah Connor', time: '3 hrs ago' }
    ]
  });
});

export default router;
