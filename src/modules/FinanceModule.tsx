import React, { useState } from "react";
import { 
  Search, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  FileSpreadsheet, 
  FileText, 
  TrendingUp,
  X,
  Printer,
  Calculator,
  Percent,
  CheckCircle,
  HelpCircle,
  Trash2,
  DollarSign,
  ArrowRight
} from "lucide-react";
import { FinancialTransaction, Booking } from "../types";
import { formatPKR, formatRs } from "../utils/format";

interface FinanceModuleProps {
  transactions: FinancialTransaction[];
  bookings: Booking[];
  onAddTransaction: (tx: any) => void;
  onDeleteTransaction?: (id: string) => void;
}

export default function FinanceModule({
  transactions,
  bookings,
  onAddTransaction,
  onDeleteTransaction = () => {},
}: FinanceModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showTxModal, setShowTxModal] = useState(false);
  const [printedReceipt, setPrintedReceipt] = useState<FinancialTransaction | null>(null);

  // WhatsApp Invoice Dispatcher State
  const [waClientName, setWaClientName] = useState("Fatima Khan");
  const [waPhone, setWaPhone] = useState("+923219876543");
  const [waEventTitle, setWaEventTitle] = useState("Khan Family Baraat Gala");
  const [waTotalAmount, setWaTotalAmount] = useState<number>(1850000);
  const [waAdvancePaid, setWaAdvancePaid] = useState<number>(950000);

  // New Transaction Form state (in PKR)
  const [txForm, setTxForm] = useState({
    type: "EXPENSE" as any,
    category: "Misc Expense",
    amount: 15000,
    description: "",
    status: "COMPLETED" as any
  });

  const filteredTxs = transactions.filter(t => 
    (t.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (txForm.amount <= 0 || !txForm.description) {
      alert("Please fill in Amount and Description.");
      return;
    }
    onAddTransaction(txForm);
    setShowTxModal(false);
    setTxForm({ type: "EXPENSE", category: "Misc Expense", amount: 15000, description: "", status: "COMPLETED" });
  };

  // Financial aggregates in PKR
  const totalIncome = transactions
    .filter(t => t.type === "INCOME" && t.status === "COMPLETED")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "EXPENSE" && t.status === "COMPLETED")
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpense;
  const marginPct = ((netProfit / (totalIncome || 1)) * 100).toFixed(1);

  // CSV Export for PKR
  const handleExportExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Transaction ID,Type,Category,Amount (PKR),Date,Description,Status\n";

    transactions.forEach(t => {
      const row = `"${t.id}","${t.type}","${t.category}","${t.amount}","${t.date.split('T')[0]}","${t.description}","${t.status}"`;
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Happenings_Co_Financial_Audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header and exports */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Calculator className="w-6 h-6 text-[#DF9B28]" />
            Financial Audit & Pakistan Ledger
          </h2>
          <p className="text-xs text-gray-500">Review profit margins, issue general ledger items, estimate regional taxes, and export audits</p>
        </div>

        {/* Export buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EFEBE4] hover:bg-[#FAF8F5] text-xs text-[#2D1F13] font-semibold cursor-pointer shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Excel Spreadsheets (PKR)
          </button>
        </div>
      </div>

      {/* Aggregate metrics widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#EFEBE4] shadow-sm flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Operational Inflows</span>
            <h4 className="text-xl font-bold font-display text-emerald-600 mt-1">{formatPKR(totalIncome)}</h4>
          </div>
          <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#EFEBE4] shadow-sm flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Operational Outflows</span>
            <h4 className="text-xl font-bold font-display text-rose-600 mt-1">{formatPKR(totalExpense)}</h4>
          </div>
          <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#EFEBE4] shadow-sm flex justify-between items-center">
          <div>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Gross Profit Margin</span>
            <h4 className="text-xl font-bold font-display text-[#DF9B28] mt-1">+{marginPct}% Ratio</h4>
          </div>
          <div className="p-2 bg-[#FDF8F0] rounded-lg text-[#DF9B28]">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* WHATSAPP INVOICE & BROADCAST DISPATCHER */}
      <div className="p-6 rounded-2xl bg-white border border-[#EFEBE4] shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#DF9B28]/5 blur-2xl rounded-full" />
        
        <div className="lg:col-span-1 space-y-3">
          <h4 className="text-sm font-display font-bold text-[#2D1F13] flex items-center gap-1.5 uppercase tracking-wider border-b border-[#EFEBE4] pb-2">
            <DollarSign className="w-4 h-4 text-[#DF9B28]" />
            WhatsApp Direct Invoice Dispatcher
          </h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            Dispatch digital invoice receipts directly to VIP clients on WhatsApp with pre-formatted contract totals and advance balance breakdowns.
          </p>

          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Client Name</label>
                <input
                  type="text"
                  value={waClientName}
                  onChange={(e) => setWaClientName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">WhatsApp No.</label>
                <input
                  type="text"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Event Title</label>
              <input
                type="text"
                value={waEventTitle}
                onChange={(e) => setWaEventTitle(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Total (PKR)</label>
                <input
                  type="number"
                  step="50000"
                  value={waTotalAmount}
                  onChange={(e) => setWaTotalAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Advance Paid</label>
                <input
                  type="number"
                  step="50000"
                  value={waAdvancePaid}
                  onChange={(e) => setWaAdvancePaid(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-[#FAF8F5] border border-[#EFEBE4] rounded-xl p-5 flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-white rounded-xl border border-[#EFEBE4] shadow-2xs">
              <span className="text-gray-500 block uppercase font-mono text-[9px]">Contract Value</span>
              <strong className="text-[#2D1F13] block text-sm font-mono mt-1">{formatRs(waTotalAmount)}</strong>
              <span className="text-[9px] text-gray-400 mt-0.5 block">Net Total PKR</span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-[#EFEBE4] shadow-2xs">
              <span className="text-emerald-700 block uppercase font-mono text-[9px]">Received Deposit</span>
              <strong className="text-emerald-700 block text-sm font-mono mt-1">{formatRs(waAdvancePaid)}</strong>
              <span className="text-[9px] text-emerald-600/70 mt-0.5 block">Cleared advance</span>
            </div>

            <div className="p-3 bg-[#211308] text-white rounded-xl shadow-2xs">
              <span className="text-[#DF9B28] block uppercase font-mono text-[9px]">Pending Balance</span>
              <strong className="text-[#FAF8F5] block text-sm font-mono mt-1">{formatRs(Math.max(0, waTotalAmount - waAdvancePaid))}</strong>
              <span className="text-[9px] text-amber-200/55 mt-0.5 block">Due on event date</span>
            </div>
          </div>

          <div className="mt-4 border-t border-[#EFEBE4] pt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-[10px] text-gray-500 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              Direct WhatsApp API Integration (no third party key required)
            </span>

            <a
              href={`https://wa.me/${waPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                `🎉 *HAPPENINGS EVENTS CO. - INVOICE RECEIPT*\n-----------------------------------------------\nDear ${waClientName},\n\nThank you for choosing Happenings.co Enterprise for your event!\n\n📌 *Event*: ${waEventTitle}\n💰 *Total Value*: ${formatRs(waTotalAmount)}\n💵 *Advance Paid*: ${formatRs(waAdvancePaid)}\n💳 *Remaining Balance*: ${formatRs(Math.max(0, waTotalAmount - waAdvancePaid))}\n\nOfficial ERP Ref: HP-${Date.now().toString().slice(-6)}\nLocation: Karachi, Pakistan\n\n_Computer-generated invoice issued by Happenings ERP_`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <span>Dispatch via WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Controller Row */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search general ledger logs, description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#EFEBE4] text-xs text-[#2D1F13] focus:outline-none focus:border-[#DF9B28]/50 shadow-sm"
          />
        </div>

        <button
          onClick={() => setShowTxModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white transition-all shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#DF9B28]" />
          Log General Transaction
        </button>
      </div>

      {/* Ledger lists Table */}
      <div className="bg-white rounded-2xl overflow-hidden border border-[#EFEBE4] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#EFEBE4] bg-[#FAF8F5] font-mono text-[10px] text-gray-500 uppercase tracking-wider">
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Category</th>
                <th className="p-4">Description</th>
                <th className="p-4">Post Date</th>
                <th className="p-4">Value</th>
                <th className="p-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBE4]">
              {filteredTxs.map((t) => (
                <tr key={t.id} className="hover:bg-[#FAF8F5]/40 transition-colors">
                  <td className="p-4 font-mono text-[10px] text-gray-400">
                    {t.id}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono border ${
                      t.type === "INCOME" 
                        ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                        : "bg-rose-50 text-rose-700 border-rose-100"
                    }`}>
                      {t.category}
                    </span>
                  </td>
                  <td className="p-4 text-[#2D1F13] font-medium">
                    {t.description}
                  </td>
                  <td className="p-4 text-gray-500 font-mono">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#DF9B28]" />
                      {t.date.split('T')[0]}
                    </div>
                  </td>
                  <td className={`p-4 font-bold font-mono ${
                    t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"
                  }`}>
                    {t.type === "INCOME" ? "+" : "-"}{formatRs(t.amount)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      <button
                        onClick={() => setPrintedReceipt(t)}
                        className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer border border-gray-200"
                        title="Generate Receipt Printout"
                      >
                        <Printer className="w-4 h-4 text-[#DF9B28]" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (confirm(`Are you sure you want to delete transaction "${t.id}" (${formatRs(t.amount)})?`)) {
                            onDeleteTransaction(t.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer border border-rose-200"
                        title="Delete Ledger Transaction"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECEIPT MODAL */}
      {printedReceipt && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div id="print-area" className="w-full max-w-md rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <button
              onClick={() => setPrintedReceipt(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Receipt visual template */}
            <div className="text-center border-b border-[#EFEBE4] pb-4">
              <h3 className="text-xl font-display font-bold text-[#2D1F13] tracking-tight">Happenings Co.</h3>
              <p className="text-[10px] font-mono text-[#DF9B28] mt-0.5">Corporate Operations & Events ERP</p>
              <p className="text-xs text-gray-500 mt-1">Karachi • Lahore • Islamabad, Pakistan</p>
            </div>

            <div className="my-6 space-y-3 font-mono text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Receipt Code:</span>
                <span className="text-[#2D1F13] font-semibold">{printedReceipt.id}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Post Date:</span>
                <span className="text-[#2D1F13] font-semibold">{printedReceipt.date}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Billing Category:</span>
                <span className="text-[#DF9B28] font-bold">{printedReceipt.category}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Allocation:</span>
                <span className="text-[#2D1F13]">{printedReceipt.description}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Fulfill status:</span>
                <span className="text-emerald-600 font-bold">{printedReceipt.status}</span>
              </div>

              <div className="border-t border-[#EFEBE4] pt-3 flex justify-between items-center text-sm font-bold mt-4">
                <span className="text-[#2D1F13]">Amount Settled:</span>
                <span className={printedReceipt.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}>
                  {printedReceipt.type === "INCOME" ? "+" : "-"}{formatRs(printedReceipt.amount)}
                </span>
              </div>
            </div>

            <div className="text-center text-[10px] text-gray-500 italic border-t border-[#EFEBE4] pt-3 space-y-1">
              <p className="font-semibold text-gray-600">"This is a computer-generated document requiring no signature."</p>
              <p className="text-[9px]">Thank you for partnering with Happenings.co Enterprise (Karachi, Pakistan)</p>
            </div>

            <button
              onClick={() => window.print()}
              className="mt-6 w-full py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#DF9B28]" />
              Print Invoice Receipt
            </button>
          </div>
        </div>
      )}

      {/* CREATE TRANSACTION MODAL */}
      {showTxModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <h3 className="text-lg font-display font-bold text-[#2D1F13] mb-4 border-b border-[#EFEBE4] pb-2">Log General Transaction Item</h3>

            <form onSubmit={handleTxSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-1">Inflow/Outflow</label>
                  <select
                    value={txForm.type}
                    onChange={(e) => setTxForm({ ...txForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="INCOME">Income Inflow</option>
                    <option value="EXPENSE">Expense Outflow</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-1">Billing Category</label>
                  <select
                    value={txForm.category}
                    onChange={(e) => setTxForm({ ...txForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="Client Payment">Client Payment</option>
                    <option value="Vendor Payment">Vendor Payment</option>
                    <option value="Staff Salary">Staff Salary</option>
                    <option value="Venue Rental">Venue Rental</option>
                    <option value="Misc Expense">Misc Expense</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-1">Transaction Value (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={txForm.amount}
                    onChange={(e) => setTxForm({ ...txForm, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-1">Status</label>
                  <select
                    value={txForm.status}
                    onChange={(e) => setTxForm({ ...txForm, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="COMPLETED">Settled (Cleared)</option>
                    <option value="PENDING">Pending Cleared</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-1">Ledger Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Purchased marigold ceiling suspensions for Sangeet Stage"
                  value={txForm.description}
                  onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTxModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#211308] rounded-xl hover:bg-[#2D1F13] transition-colors"
                >
                  Post Ledger Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
