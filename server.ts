import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  INITIAL_BINS,
  INITIAL_REPORTS,
  INITIAL_EMPTY_LOGS,
  INITIAL_USERS
} from "./src/data/initialData.ts";
import { Bin, Report, EmptyLog, User } from "./src/types.ts";
import { checkBinReportAntiSpam } from "./src/utils/antiSpam.ts";
import { processAllBinsRisk, calculateBinRiskBreakdown } from "./src/services/predictiveEngine.ts";

// In-memory data store for server runtime (synced with initial data)
let users: User[] = [...INITIAL_USERS];
let bins: Bin[] = [...INITIAL_BINS];
let reports: Report[] = [...INITIAL_REPORTS];
let emptyLogs: EmptyLog[] = [...INITIAL_EMPTY_LOGS];
let blockedSpamCount = 3; // Initial mock metric for blocked spam attempts

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to refresh risk scores across all bins
  const refreshRiskScores = () => {
    bins = processAllBinsRisk(bins, reports, emptyLogs);
  };

  // Initial risk computation
  refreshRiskScores();

  // Helper to resolve client IP
  const getClientIp = (req: express.Request): string => {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string") {
      return forwarded.split(",")[0].trim();
    }
    return req.ip || req.socket.remoteAddress || "127.0.0.1";
  };

  // ------------------------------------------------------------------
  // API ROUTES
  // ------------------------------------------------------------------

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Get users / Current session simulation
  app.get("/api/users", (req, res) => {
    res.json(users);
  });

  // Get all bins with updated risk scores
  app.get("/api/bins", (req, res) => {
    refreshRiskScores();
    res.json(bins);
  });

  // Get specific bin details for QR scanner route /bin/:binId
  app.get("/api/bins/:id", (req, res) => {
    refreshRiskScores();
    const bin = bins.find((b) => b.id.toUpperCase() === req.params.id.toUpperCase());
    if (!bin) {
      return res.status(404).json({ error: `Bin with identifier '${req.params.id}' not found.` });
    }
    const binReports = reports.filter((r) => r.binId === bin.id && r.status === "ACTIVE");
    const riskBreakdown = calculateBinRiskBreakdown(bin, reports, emptyLogs);

    res.json({
      bin,
      activeReports: binReports,
      riskBreakdown
    });
  });

  // POST /api/reports - Public QR scan submission route
  app.post("/api/reports", (req, res) => {
    const { binId, fillLevel = "FULL", comment, userId, userEmail } = req.body;

    if (!binId) {
      return res.status(400).json({ error: "binId is required." });
    }

    refreshRiskScores();
    const bin = bins.find((b) => b.id.toUpperCase() === binId.toUpperCase());
    if (!bin) {
      return res.status(404).json({ error: `Bin '${binId}' does not exist.` });
    }

    const ipAddress = getClientIp(req);

    // ANTI-SPAM PROTECTION ENFORCEMENT
    const spamCheck = checkBinReportAntiSpam(bin.id, ipAddress, reports, 15);
    if (!spamCheck.allowed) {
      blockedSpamCount += 1;
      return res.status(429).json({
        error: "Rate Limit Exceeded (Anti-Spam)",
        message: spamCheck.message,
        minutesRemaining: spamCheck.minutesRemaining,
        blocked: true
      });
    }

    // Create new report
    const newReport: Report = {
      id: `rep-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`,
      binId: bin.id,
      userId: userId || undefined,
      userEmail: userEmail || undefined,
      ipAddress,
      fillLevel,
      comment: comment || undefined,
      timestamp: new Date().toISOString(),
      status: "ACTIVE"
    };

    reports.unshift(newReport);
    refreshRiskScores();

    const updatedBin = bins.find((b) => b.id === bin.id);

    res.status(201).json({
      success: true,
      message: "Report successfully logged. Thank you for keeping the campus clean!",
      report: newReport,
      bin: updatedBin
    });
  });

  // POST /api/bins/:id/empty - Janitorial Staff "Mark as Emptied" Server Action
  app.post("/api/bins/:id/empty", (req, res) => {
    const { staffId = "usr-staff-1", staffName = "Marcus Vance", fillLevelBeforeEmptying = "FULL" } = req.body;

    refreshRiskScores();
    const bin = bins.find((b) => b.id.toUpperCase() === req.params.id.toUpperCase());
    if (!bin) {
      return res.status(404).json({ error: `Bin '${req.params.id}' not found.` });
    }

    const now = new Date();

    // Calculate response time (time from oldest active report to now)
    const activeReports = reports.filter((r) => r.binId === bin.id && r.status === "ACTIVE");
    let responseTimeMinutes = 12;
    if (activeReports.length > 0) {
      const oldestReportTime = Math.min(...activeReports.map((r) => new Date(r.timestamp).getTime()));
      responseTimeMinutes = Math.max(1, Math.round((now.getTime() - oldestReportTime) / (1000 * 60)));
    }

    // Create EmptyLog entry
    const newLog: EmptyLog = {
      id: `log-${Date.now().toString(36)}`,
      binId: bin.id,
      binLocation: bin.locationZone,
      staffId,
      staffName,
      timestamp: now.toISOString(),
      fillLevelBeforeEmptying: bin.status === "OVERFLOWING" ? "OVERFLOWING" : fillLevelBeforeEmptying,
      timeToEmptyMinutes: responseTimeMinutes
    };

    emptyLogs.unshift(newLog);

    // Resolve active reports for this bin
    reports = reports.map((r) => {
      if (r.binId === bin.id) {
        return { ...r, status: "RESOLVED" };
      }
      return r;
    });

    // Reset bin state
    bin.lastEmptiedAt = now.toISOString();
    bin.status = "NORMAL";
    bin.riskScore = 0;
    bin.activeReportCount = 0;

    refreshRiskScores();

    res.json({
      success: true,
      message: `Bin '${bin.id}' successfully marked as emptied by ${staffName}.`,
      emptyLog: newLog,
      bin: bins.find((b) => b.id === bin.id)
    });
  });

  // GET /api/analytics - Admin Analytics Dashboard Endpoint
  app.get("/api/analytics", (req, res) => {
    refreshRiskScores();

    // Calculate zone report frequencies
    const zoneMap: Record<string, { zone: string; totalBins: number; highRiskCount: number; activeReports: number; totalEmptyTimeMin: number; emptyLogsCount: number }> = {};

    bins.forEach((b) => {
      if (!zoneMap[b.locationZone]) {
        zoneMap[b.locationZone] = {
          zone: b.locationZone,
          totalBins: 0,
          highRiskCount: 0,
          activeReports: 0,
          totalEmptyTimeMin: 0,
          emptyLogsCount: 0
        };
      }
      zoneMap[b.locationZone].totalBins += 1;
      if (b.riskScore >= 65) zoneMap[b.locationZone].highRiskCount += 1;
      zoneMap[b.locationZone].activeReports += b.activeReportCount;
    });

    emptyLogs.forEach((l) => {
      const b = bins.find((bin) => bin.id === l.binId);
      const zoneName = l.binLocation || (b ? b.locationZone : "Campus");
      if (zoneMap[zoneName]) {
        zoneMap[zoneName].totalEmptyTimeMin += l.timeToEmptyMinutes;
        zoneMap[zoneName].emptyLogsCount += 1;
      }
    });

    const zoneAnalytics = Object.values(zoneMap).map((z) => ({
      zone: z.zone,
      totalBins: z.totalBins,
      highRiskCount: z.highRiskCount,
      activeReports: z.activeReports,
      avgEmptyTimeMin: z.emptyLogsCount > 0 ? Math.round(z.totalEmptyTimeMin / z.emptyLogsCount) : 12
    }));

    // Calculate Overall MTTR (Mean Time to Empty in minutes)
    const totalMinutes = emptyLogs.reduce((acc, log) => acc + log.timeToEmptyMinutes, 0);
    const avgTimeToEmpty = emptyLogs.length > 0 ? Math.round(totalMinutes / emptyLogs.length) : 14;

    // Reports submitted today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const reportsTodayCount = reports.filter((r) => new Date(r.timestamp) >= startOfToday).length;

    res.json({
      kpis: {
        totalBins: bins.length,
        highRiskBins: bins.filter((b) => b.riskScore >= 75).length,
        nearFullBins: bins.filter((b) => b.riskScore >= 50 && b.riskScore < 75).length,
        normalBins: bins.filter((b) => b.riskScore < 50).length,
        avgTimeToEmptyMinutes: avgTimeToEmpty,
        reportsToday: reportsTodayCount,
        blockedSpamCount
      },
      zoneAnalytics,
      recentEmptyLogs: emptyLogs.slice(0, 10),
      recentReports: reports.slice(0, 10),
      bins
    });
  });

  // POST /api/bins - Admin route to create a new bin
  app.post("/api/bins", (req, res) => {
    const { id, locationZone, capacityLiters = 100 } = req.body;

    if (!id || !locationZone) {
      return res.status(400).json({ error: "id and locationZone are required." });
    }

    const cleanId = id.trim().toUpperCase();
    if (bins.some((b) => b.id.toUpperCase() === cleanId)) {
      return res.status(400).json({ error: `Bin ID '${cleanId}' already exists.` });
    }

    const newBin: Bin = {
      id: cleanId,
      locationZone,
      capacityLiters: Number(capacityLiters) || 100,
      status: "NORMAL",
      riskScore: 0,
      lastEmptiedAt: new Date().toISOString(),
      activeReportCount: 0
    };

    bins.unshift(newBin);
    refreshRiskScores();

    res.status(201).json({
      success: true,
      message: `Bin '${cleanId}' registered successfully.`,
      bin: newBin
    });
  });

  // POST /api/seed - Reset to clean seed data
  app.post("/api/seed", (req, res) => {
    users = [...INITIAL_USERS];
    bins = [...INITIAL_BINS];
    reports = [...INITIAL_REPORTS];
    emptyLogs = [...INITIAL_EMPTY_LOGS];
    blockedSpamCount = 3;
    refreshRiskScores();

    res.json({ success: true, message: "System state successfully re-seeded." });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
