import React, { useState } from "react";
import { 
  Cloud, 
  Terminal, 
  CheckSquare, 
  Server, 
  FileCode, 
  Settings, 
  HelpCircle, 
  Copy, 
  ExternalLink,
  ChevronRight,
  Info,
  CheckCircle2,
  Database
} from "lucide-react";

export default function DeploymentModule() {
  const [activeTab, setActiveTab] = useState<"cloudrun" | "docker" | "node">("cloudrun");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Checklist state saved in local memory
  const [checklist, setChecklist] = useState([
    { id: 1, text: "Build the client-side SPA bundle using 'npm run build'", completed: true },
    { id: 2, text: "Set up the 'dist/server.cjs' production file with esbuild", completed: true },
    { id: 3, text: "Configure environment secrets in Cloud Console (.env file)", completed: false },
    { id: 4, text: "Expose Port 3000 as the ingress entrypoint", completed: false },
    { id: 5, text: "Provision database backup storage (/data/db.json mount)", completed: false },
    { id: 6, text: "Verify DNS records & activate HTTPS security keys", completed: false }
  ]);

  // .env builder state
  const [envParams, setEnvParams] = useState({
    port: "3000",
    nodeEnv: "production",
    geminiKey: "AIzaSy...",
    sessionSecret: "super-secure-key-123",
    dbFilePath: "./data/db.json"
  });

  const toggleCheck = (id: number) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const triggerCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const dockerfileContent = `FROM node:18-alpine

WORKDIR /app

# Copy lock files and manifests
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy built application directories
COPY dist ./dist
COPY data ./data

EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

# Start Express Production Server
CMD ["node", "dist/server.cjs"]`;

  const cloudRunGuide = `gcloud builds submit --tag gcr.io/happenings-co-erp/app:latest
gcloud run deploy happenings-erp \\
  --image gcr.io/happenings-co-erp/app:latest \\
  --platform managed \\
  --region us-central1 \\
  --allow-unauthenticated \\
  --port 3000 \\
  --update-env-vars NODE_ENV=production,PORT=3000`;

  const nodeRunGuide = `# Install dependencies
npm ci

# Compile frontend asset pack & bundle backend
npm run build

# Start production server using process manager (PM2)
pm2 start dist/server.cjs --name "happenings-erp"`;

  const generatedEnv = `# Production Environment Configuration
PORT=${envParams.port}
NODE_ENV=${envParams.nodeEnv}
GEMINI_API_KEY=${envParams.geminiKey}
SESSION_SECRET=${envParams.sessionSecret}
DB_FILE_PATH=${envParams.dbFilePath}
`;

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-white border border-[#EFEBE4] relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#DF9B28]/10 to-transparent blur-3xl -z-10 rounded-full" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-mono text-[#DF9B28] font-bold uppercase tracking-widest bg-[#FAF8F5] px-3.5 py-1.5 rounded-full border border-[#EFEBE4]">
              Deployment & Host Integration Hub
            </span>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-[#2D1F13] mt-3 tracking-tight">
              Production Release Center
            </h2>
            <p className="text-gray-500 mt-1 text-xs font-semibold">
              Prepare, compile, containerize, and migrate Happenings Co. ERP to enterprise-grade server infrastructures.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200/50 text-[#DF9B28] text-xs font-bold px-3 py-1.5 rounded-xl font-mono">
            <Cloud className="w-4 h-4" />
            Port Ingress: 3000
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns - Detailed platform walkthroughs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-[#EFEBE4] p-6 shadow-sm">
            
            {/* Platform Selector buttons */}
            <div className="flex border-b border-[#EFEBE4] pb-4 mb-5 gap-3">
              <button
                onClick={() => setActiveTab("cloudrun")}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "cloudrun"
                    ? "bg-[#211308] text-white"
                    : "bg-[#FAF8F5] text-gray-500 border border-[#EFEBE4] hover:bg-gray-50"
                }`}
              >
                Google Cloud Run (Recommended)
              </button>
              <button
                onClick={() => setActiveTab("docker")}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "docker"
                    ? "bg-[#211308] text-white"
                    : "bg-[#FAF8F5] text-gray-500 border border-[#EFEBE4] hover:bg-gray-50"
                }`}
              >
                Docker Container Setup
              </button>
              <button
                onClick={() => setActiveTab("node")}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  activeTab === "node"
                    ? "bg-[#211308] text-white"
                    : "bg-[#FAF8F5] text-gray-500 border border-[#EFEBE4] hover:bg-gray-50"
                }`}
              >
                Bare-Metal Node.js (VPS)
              </button>
            </div>

            {/* Google Cloud Run instructions */}
            {activeTab === "cloudrun" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Cloud className="text-[#DF9B28] w-5 h-5" />
                  <h3 className="text-sm font-bold text-[#2D1F13] font-display">Serverless Container Infrastructure (GCP)</h3>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Google Cloud Run is the prime serverless execution platform. It automatically scales containers to match user requests and scales to zero to save budget.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="p-3 bg-[#FAF8F5] border border-[#EFEBE4] rounded-xl text-xs space-y-1">
                    <span className="font-bold font-mono text-[10px] text-amber-800">STEP 1: Verify Port Mapping</span>
                    <p className="text-gray-500 text-[11px]">
                      Ensure your container binds to port <strong className="text-[#2D1F13]">3000</strong> on host <strong className="text-[#2D1F13]">0.0.0.0</strong>. This matches GCP ingress routers.
                    </p>
                  </div>

                  <div className="p-3 bg-[#FAF8F5] border border-[#EFEBE4] rounded-xl text-xs space-y-1">
                    <span className="font-bold font-mono text-[10px] text-amber-800">STEP 2: Build & Push Container Image</span>
                    <p className="text-gray-500 text-[11px]">
                      Utilize Google Cloud Build to package the compiled CJS server into an Artifact Registry container.
                    </p>
                  </div>
                </div>

                {/* Code Block for cloud run commands */}
                <div className="relative rounded-xl overflow-hidden bg-gray-900 border border-gray-800 mt-4">
                  <div className="flex justify-between items-center px-4 py-2 bg-gray-950 text-gray-400 font-mono text-[10px]">
                    <span>gcloud deployment scripts</span>
                    <button
                      onClick={() => triggerCopy(cloudRunGuide, "cloudrun")}
                      className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedText === "cloudrun" ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <pre className="p-4 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {cloudRunGuide}
                  </pre>
                </div>
              </div>
            )}

            {/* Docker Containerization instructions */}
            {activeTab === "docker" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Server className="text-[#DF9B28] w-5 h-5" />
                  <h3 className="text-sm font-bold text-[#2D1F13] font-display">Isolated Docker Container Blueprint</h3>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Run inside Docker to package database, static assets, and Node.js backend. This ensures the environment stays identical on any hosting provider.
                </p>

                <div className="relative rounded-xl overflow-hidden bg-gray-900 border border-gray-800 mt-4">
                  <div className="flex justify-between items-center px-4 py-2 bg-gray-950 text-gray-400 font-mono text-[10px]">
                    <span>Dockerfile (Production Config)</span>
                    <button
                      onClick={() => triggerCopy(dockerfileContent, "dockerfile")}
                      className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedText === "dockerfile" ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <pre className="p-4 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {dockerfileContent}
                  </pre>
                </div>
              </div>
            )}

            {/* PM2 Bare-Metal Node instructions */}
            {activeTab === "node" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Terminal className="text-[#DF9B28] w-5 h-5" />
                  <h3 className="text-sm font-bold text-[#2D1F13] font-display">VPS Deployment with PM2 Process Manager</h3>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Suitable for deploying to DigitalOcean droplets, AWS EC2, or custom Linux VPS instances. PM2 maintains server uptime and handles automatic crash reboots.
                </p>

                <div className="relative rounded-xl overflow-hidden bg-gray-900 border border-gray-800 mt-4">
                  <div className="flex justify-between items-center px-4 py-2 bg-gray-950 text-gray-400 font-mono text-[10px]">
                    <span>Bash commands (VPS Setup)</span>
                    <button
                      onClick={() => triggerCopy(nodeRunGuide, "nodeguide")}
                      className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedText === "nodeguide" ? "Copied!" : "Copy"}
                    </button>
                  </div>
                  <pre className="p-4 text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed font-semibold">
                    {nodeRunGuide}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Architectural Diagram Explanation */}
          <div className="bg-white rounded-2xl border border-[#EFEBE4] p-6 shadow-sm space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold">System Deployment Architecture</h4>
            
            <div className="p-4 bg-[#FAF8F5] border border-[#EFEBE4] rounded-2xl space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono font-bold">
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl">
                  Client SPA (React/Vite)
                  <span className="block text-[9px] font-normal text-gray-400 mt-1">Static Assets in /dist</span>
                </div>
                <div className="flex items-center justify-center text-gray-400">
                  <ChevronRight className="w-5 h-5" />
                </div>
                <div className="p-3 bg-amber-900 text-white rounded-xl">
                  Express API Proxy (CJS)
                  <span className="block text-[9px] font-normal text-gray-100/80 mt-1">Compiled server.cjs</span>
                </div>
              </div>

              <div className="text-[11px] text-gray-500 leading-relaxed font-sans mt-2">
                <strong>How it compiles:</strong> During the build phase (`npm run build`), Vite compiles all JSX and CSS into the `dist/` directory. Next, `esbuild` bundles `/server.ts` into a self-contained ES-compatible CommonJS bundle inside `dist/server.cjs`. The production start script runs purely off the compiled bundle using Node.js without any TypeScript execution overhead.
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Interactive Checklist & .env generator */}
        <div className="space-y-6">
          
          {/* Interactive Deployment Checklist */}
          <div className="bg-white rounded-2xl border border-[#EFEBE4] p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-mono uppercase text-[#2D1F13] font-bold flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#DF9B28]" />
              Interactive Release Checklist
            </h4>
            <p className="text-[11px] text-gray-500">
              Track your checklist progress before flipping the deployment master switch.
            </p>

            <div className="space-y-3">
              {checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className="w-full text-left flex items-start gap-3 p-2.5 rounded-xl border border-[#EFEBE4] hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="mt-0.5">
                    {item.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-50" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 bg-white" />
                    )}
                  </div>
                  <span className={`text-xs font-medium ${item.completed ? "line-through text-gray-400" : "text-[#2D1F13]"}`}>
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive .env generator */}
          <div className="bg-white rounded-2xl border border-[#EFEBE4] p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-mono uppercase text-[#2D1F13] font-bold flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#DF9B28]" />
              Production .env Generator
            </h4>
            <p className="text-[11px] text-gray-500">
              Fill in your keys to automatically generate a secured production deployment environment file.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[9px] font-mono text-gray-400 uppercase block mb-1">PORT Ingress</label>
                <input
                  type="text"
                  value={envParams.port}
                  onChange={(e) => setEnvParams({ ...envParams, port: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded bg-[#FAF8F5] border border-[#EFEBE4] font-mono text-[11px] font-bold"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-gray-400 uppercase block mb-1">NODE_ENV Mode</label>
                <select
                  value={envParams.nodeEnv}
                  onChange={(e) => setEnvParams({ ...envParams, nodeEnv: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded bg-[#FAF8F5] border border-[#EFEBE4] font-mono text-[11px] font-bold"
                >
                  <option value="production">production</option>
                  <option value="development">development</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] font-mono text-gray-400 uppercase block mb-1">Gemini API Key</label>
                <input
                  type="password"
                  placeholder="Paste AIzaSy..."
                  value={envParams.geminiKey}
                  onChange={(e) => setEnvParams({ ...envParams, geminiKey: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded bg-[#FAF8F5] border border-[#EFEBE4] font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-gray-400 uppercase block mb-1">Session Secret</label>
                <input
                  type="text"
                  value={envParams.sessionSecret}
                  onChange={(e) => setEnvParams({ ...envParams, sessionSecret: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded bg-[#FAF8F5] border border-[#EFEBE4] font-mono text-[11px] font-bold"
                />
              </div>

              {/* Generated env copy */}
              <div className="pt-3 border-t border-[#EFEBE4] space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold font-mono text-amber-800">Generated Config:</span>
                  <button
                    onClick={() => triggerCopy(generatedEnv, "envfile")}
                    className="text-[10px] font-mono text-[#DF9B28] hover:text-amber-800 flex items-center gap-1 font-bold cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedText === "envfile" ? "Copied!" : "Copy"}
                  </button>
                </div>
                <pre className="p-3 bg-gray-900 border border-gray-800 text-emerald-400 rounded-lg font-mono text-[10px] overflow-x-auto leading-relaxed">
                  {generatedEnv}
                </pre>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
