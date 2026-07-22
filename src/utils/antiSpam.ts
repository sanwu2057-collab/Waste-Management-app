import { Report, AntiSpamCheck } from '../types';

const WINDOW_MINUTES = 15;

/**
 * Checks whether an IP address is submitting a duplicate report for the same bin within the 15-minute window.
 */
export function checkBinReportAntiSpam(
  binId: string,
  ipAddress: string,
  reports: Report[],
  windowMinutes: number = WINDOW_MINUTES,
  now: Date = new Date()
): AntiSpamCheck {
  if (!ipAddress) {
    return { allowed: true, message: 'Valid submission' };
  }

  // Find recent report for the same bin from the same IP address
  const recentReport = reports.find(r => {
    if (r.binId !== binId || r.ipAddress !== ipAddress) return false;
    const reportTime = new Date(r.timestamp).getTime();
    const diffMinutes = (now.getTime() - reportTime) / (1000 * 60);
    return diffMinutes < windowMinutes;
  });

  if (recentReport) {
    const reportTime = new Date(recentReport.timestamp).getTime();
    const elapsedMinutes = (now.getTime() - reportTime) / (1000 * 60);
    const minutesRemaining = Math.ceil(windowMinutes - elapsedMinutes);

    return {
      allowed: false,
      minutesRemaining,
      message: `Anti-Spam Policy: A report for bin ${binId} from IP ${ipAddress} was registered ${Math.round(elapsedMinutes)} min ago. Please wait ${minutesRemaining} min before reporting again.`
    };
  }

  return {
    allowed: true,
    message: 'Submission permitted.'
  };
}
