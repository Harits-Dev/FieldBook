import React, { useState } from 'react';
import { 
  Server, 
  Database, 
  ShieldCheck, 
  Terminal, 
  FileCode, 
  Copy, 
  Check, 
  Cpu, 
  Lock, 
  ExternalLink,
  Layers,
  ArrowRight,
  HardDrive
} from 'lucide-react';
import { UITheme } from '../types';
import { BACKEND_PROJECT_FILES, BackendFile } from '../data/backendCode';
import { getQueryLogs, SqlQueryLog } from '../utils/storage';

interface BackendConsoleProps {
  currentTheme: UITheme;
}

export const BackendConsole: React.FC<BackendConsoleProps> = ({ currentTheme }) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'code' | 'queries' | 'security'>('architecture');
  const [selectedFile, setSelectedFile] = useState<BackendFile>(BACKEND_PROJECT_FILES[0]);
  const [copiedFile, setCopiedFile] = useState(false);
  const [testSqlInput, setTestSqlInput] = useState<string>("Budi Santoso' OR '1'='1");
  const [queryLogs, setQueryLogs] = useState<SqlQueryLog[]>(() => getQueryLogs());

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 2000);
  };

  const refreshLogs = () => {
    setQueryLogs(getQueryLogs());
  };

  return (
    <div className="space-y-4">
      {/* Top Header Card */}
      <div className={`p-5 rounded-2xl border transition-all ${
        currentTheme.isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span>Arsitektur Fullstack Go & PostgreSQL</span>
              <span aria-hidden="true">·</span>
              <span>Port: 5432 (SSL Enforced)</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-500 font-semibold font-mono">Neon DB Compatible</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              Backend Engine & Keamanan Database
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Spesifikasi performa tinggi dengan Golang, Neon PostgreSQL, Docker Compose, dan proteksi Anti-SQL Injection.
            </p>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 self-start lg:self-auto">
            <button
              onClick={() => setActiveTab('architecture')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'architecture'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Arsitektur Sistem
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'code'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Source Code Go & Docker
            </button>
            <button
              onClick={() => {
                setActiveTab('queries');
                refreshLogs();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'queries'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              SQL Query Inspector
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'security'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Keamanan SQL Injection
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Architecture Overview */}
      {activeTab === 'architecture' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Box 1: Golang Backend */}
            <div className={`p-4 rounded-xl border ${
              currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-bold text-xs">
                <Cpu className="w-4 h-4" />
                <span>Backend Engine: Golang 1.22</span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2">
                Fiber v2 & Micro-Threads
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Menyediakan latency respon sub-milidetik, efisiensi alokasi memory nol (zero-allocation), dan throughput hingga 100k req/detik.
              </p>
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div>• Port API: <code>8080</code> (Containerized)</div>
                <div>• JWT Auth Guard Middleware</div>
                <div>• Excel Generator (excelize v2)</div>
              </div>
            </div>

            {/* Box 2: PostgreSQL on Neon DB */}
            <div className={`p-4 rounded-xl border ${
              currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                <Database className="w-4 h-4" />
                <span>Database: PostgreSQL 16</span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2">
                Neon DB Serverless (Port 5432)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Terkoneksi melalui pgx/v5 connection pool dengan enforce TLS/SSL (sslmode=require) dan integrasi pgBouncer untuk koneksi ribuan penyewa serentak.
              </p>
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div>• Default Port: <code>5432</code></div>
                <div>• ACID Transaction & Serializable Isolation</div>
                <div>• B-Tree Indexing pada (court_id, date)</div>
              </div>
            </div>

            {/* Box 3: Docker & Security */}
            <div className={`p-4 rounded-xl border ${
              currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Security & Container</span>
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2">
                Dockerized & Hardened
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Binary scratch Docker container super ramping (~18MB), parameterisasi query $1, $2 bebas SQL Injection, dan enkripsi data sensitif pengguna.
              </p>
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div>• Non-root User Container</div>
                <div>• AES-256 Contact Encryption</div>
                <div>• Bcrypt Password Hashing (Cost 12)</div>
              </div>
            </div>

          </div>

          {/* Connection String Configurator Box */}
          <div className={`p-4 rounded-xl border ${
            currentTheme.isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Contoh Neon DB Connection String (Port 5432)
            </h4>
            <div className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-emerald-400 border border-slate-800 overflow-x-auto">
              postgres://fieldbook_owner:npg_secret123@ep-cool-lake-123456.ap-southeast-1.aws.neon.tech:5432/fieldbook_db?sslmode=require
            </div>
            <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span>Port 5432 standar PostgreSQL dengan enkripsi SSL/TLS wajib (in-transit encryption).</span>
              <span className="font-mono text-slate-500">pgxpool.ParseConfig()</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Go Backend Source Code Viewer */}
      {activeTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* File List */}
          <div className={`p-3 rounded-xl border space-y-1 lg:col-span-1 ${
            currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
              File Project Go & Docker
            </div>
            {BACKEND_PROJECT_FILES.map((file) => {
              const isSelected = selectedFile.name === file.name;
              return (
                <button
                  key={file.name}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between ${
                    isSelected
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileCode className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-mono">{file.name}</span>
                  </div>
                  <span className="text-[10px] opacity-70 uppercase">{file.language}</span>
                </button>
              );
            })}
          </div>

          {/* Code Viewer */}
          <div className={`p-4 rounded-xl border flex flex-col lg:col-span-3 ${
            currentTheme.isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                  {selectedFile.path}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {selectedFile.description}
                </div>
              </div>

              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
              >
                {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile ? 'Tersalin' : 'Salin Kode'}</span>
              </button>
            </div>

            <div className="mt-3 flex-1 rounded-xl bg-slate-950 p-4 border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto max-h-[500px]">
              <pre className="leading-relaxed whitespace-pre font-mono">
                {selectedFile.content}
              </pre>
            </div>
          </div>

        </div>
      )}

      {/* Tab 3: SQL Query Inspector */}
      {activeTab === 'queries' && (
        <div className={`p-4 rounded-xl border space-y-3 ${
          currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Log Eksekusi SQL Parameterized Query (PostgreSQL Port 5432)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Setiap aksi Input, Edit, dan Hapus booking dieksekusi menggunakan prepared statement parameter $1, $2.
              </p>
            </div>
            <button
              onClick={refreshLogs}
              className="px-3 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Segarkan Log
            </button>
          </div>

          <div className="space-y-2 mt-2">
            {queryLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-950/40 rounded-xl">
                Belum ada query yang terekam. Silakan lakukan input atau edit booking pada menu Booking.
              </div>
            ) : (
              queryLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-2">
                      <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                        log.action === 'INSERT' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                        log.action === 'UPDATE' ? 'bg-blue-950 text-blue-400 border border-blue-800' :
                        log.action === 'DELETE' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {log.action}
                      </span>
                      <span>ID: {log.id}</span>
                    </span>
                    <span>Latency: {log.latencyMs}ms (Port 5432)</span>
                  </div>

                  <div className="text-emerald-400 font-semibold mt-1 overflow-x-auto whitespace-pre">
                    {log.query}
                  </div>

                  {log.params && log.params.length > 0 && (
                    <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                      Parameters: <span className="text-cyan-300">{JSON.stringify(log.params)}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Security Demonstration (SQL Injection Prevention) */}
      {activeTab === 'security' && (
        <div className={`p-5 rounded-xl border space-y-4 ${
          currentTheme.isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-500" />
              Demonstrasi Ketahanan SQL Injection & Enkripsi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Bandingkan bagaimana parameterized query di backend Go menggagalkan injeksi sintaks SQL jahat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Vulnerable Concatenation Example */}
            <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/5 space-y-2">
              <div className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                <span>❌ Query Rentan (String Concatenation - Dilarang):</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 font-mono text-[11px] text-rose-400 border border-rose-900/50">
                {`query := fmt.Sprintf("SELECT * FROM bookings WHERE customer_name = '%s'", input)`}
              </div>
              <p className="text-[11px] text-rose-600/90 dark:text-rose-400 leading-relaxed">
                Jika input bernilai <code>' OR '1'='1</code>, query akan mengekspos seluruh data rahasia pemesan lain dan meloloskan autentikasi ilegal.
              </p>
            </div>

            {/* Protected Parameterized Query */}
            <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/5 space-y-2">
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <span>✅ Query Aman (PostgreSQL Parameter $1 - Diimplementasikan):</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 font-mono text-[11px] text-emerald-400 border border-emerald-900/50">
                {`db.Query(ctx, "SELECT * FROM bookings WHERE customer_name = $1", input)`}
              </div>
              <p className="text-[11px] text-emerald-600/90 dark:text-emerald-400 leading-relaxed">
                PostgreSQL memperlakukan nilai input murni sebagai literal string biasa. Karakter kutip dan ekspresi boolean dinetralkan 100%.
              </p>
            </div>

          </div>

          {/* Interactive Live Input Sanitizer Tester */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Uji Coba Input Payload Karakter Jahat (SQL Injection Simulator):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={testSqlInput}
                onChange={(e) => setTestSqlInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-slate-800 dark:text-slate-200"
              />
              <button
                type="button"
                onClick={() => setTestSqlInput("Budi'; DROP TABLE bookings; --")}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                Coba DROP TABLE
              </button>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 text-slate-200 font-mono text-xs space-y-1.5 border border-slate-800">
              <div className="text-[11px] text-slate-400">Hasil Evaluasi Engine PostgreSQL:</div>
              <div className="text-emerald-400">
                PREPARE statement_01 AS SELECT * FROM bookings WHERE customer_name = $1;
              </div>
              <div className="text-cyan-300 text-[11px]">
                EXECUTE statement_01 ('{testSqlInput.replace(/'/g, "\\'")}');
              </div>
              <div className="text-[11px] text-emerald-500 font-sans font-medium pt-1">
                ✓ Aman: Engine PostgreSQL mencari nama dengan teks literal persis tanpa mengeksekusi perintah SQL tambahan!
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
