type DeviceNavigator = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

/** Whether this device should be asked to draw the bottle in 3D. */
export function canRender3D(device: DeviceNavigator = navigator): boolean {
  if (device.connection?.saveData) return false
  if (/(^|-)[23]g$/.test(device.connection?.effectiveType ?? '')) return false
  if ((device.hardwareConcurrency || 8) < 4) return false
  if ((device.deviceMemory ?? 8) <= 4) return false
  // Refused when the browser could only draw it in software.
  const context = document
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(context)
}
