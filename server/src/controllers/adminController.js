const adminService = require('../services/adminService');

async function getOverview(_req, res) {
  const data = await adminService.getAdminOverview();
  res.status(200).json({
    success: true,
    data,
  });
}

async function getEventAttendees(req, res) {
  const data = await adminService.getEventAttendees(req.params.id);
  res.status(200).json({
    success: true,
    data,
  });
}

module.exports = { getOverview, getEventAttendees };
