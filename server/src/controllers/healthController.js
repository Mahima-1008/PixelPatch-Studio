/**
 * Health check controller for verifying API availability.
 */
export function getHealthStatus(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'pixelpatch-studio-api',
    phase: 1,
    timestamp: new Date().toISOString(),
  });
}
