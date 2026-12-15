import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { FileText, Download, Check, Building } from 'lucide-react';

export const ReportsSettingsView: React.FC = () => {
  const {
    user,
    dashboardData,
    products,
    updateUserProfile,
    language,
    t,
    addToast,
    triggerConfetti,
  } = useApp();

  const [businessName, setBusinessName] = useState(user.businessName);
  const [ownerName, setOwnerName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [gstin, setGstin] = useState(user.gstin);
  const [hubLocation, setHubLocation] = useState(user.hubLocation);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setBusinessName(user.businessName);
    setOwnerName(user.name);
    setEmail(user.email);
    setPhone(user.phone);
    setGstin(user.gstin);
    setHubLocation(user.hubLocation);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const ok = await updateUserProfile({
      name: ownerName,
      businessName,
      phone,
      gstin,
      hubLocation,
    });
    setIsSaving(false);

    if (ok) {
      triggerConfetti();
      addToast(t.reportsSettings.saveSuccess, 'success');
    }
  };

  const handleDownloadReport = (type: string) => {
    const kpis = dashboardData?.kpis;
    let content = '';
    let ext = 'txt';
    let mime = 'text/plain;charset=utf-8';

    if (type === 'SKU Profit & Margin Breakdown') {
      ext = 'csv';
      mime = 'text/csv;charset=utf-8';
      const header = 'SKU,Name,Category,MRP,SellingPrice,CostPrice,Discount%,Stock,UnitsSold,Revenue,NetProfit,Margin%,ReturnRate%\n';
      const rows = products
        .map(
          (p) =>
            `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}",${p.basePrice},${p.sellingPrice},${p.costPrice},${p.discountPercent},${p.stockQuantity},${p.monthlySales},${p.revenue},${p.profit},${p.profitMargin},${p.returnRate}`
        )
        .join('\n');
      content = header + rows;
    } else if (type === 'RTO & Returns Risk Log') {
      ext = 'csv';
      mime = 'text/csv;charset=utf-8';
      const header = 'ReturnReason,Count,Share%,FinancialImpactINR,RecommendedAction\n';
      const rows = (dashboardData?.returnReasons || [])
        .map(
          (r) =>
            `"${r.reason}",${r.count},${r.percentage},${r.impactRupees},"${r.action.replace(/"/g, '""')}"`
        )
        .join('\n');
      content = header + rows;
    } else {
      content = `NirnayaAI - ${type} Report
Date: ${new Date().toLocaleDateString('en-IN')}
Business Name: ${businessName}
Owner: ${ownerName}
GSTIN: ${gstin || 'Not Set'}
Hub: ${hubLocation}

Live MongoDB Financial Performance Summary:
- Total Orders: ${kpis?.totalOrders ?? 0}
- Total Revenue: ₹${(kpis?.totalSales ?? 0).toLocaleString('en-IN')}
- Net Profit: ₹${(kpis?.totalProfit ?? 0).toLocaleString('en-IN')} (${kpis?.profitMargin ?? 0}% Margin)
- Average Order Value: ₹${(kpis?.avgOrderValue ?? 0).toLocaleString('en-IN')}
- Customer Return Rate: ${kpis?.returnRate ?? 0}%
- Courier RTO Rate: ${kpis?.rtoRate ?? 0}%
- Reverse Logistics Loss: ₹${(kpis?.reverseLogisticsLoss ?? 0).toLocaleString('en-IN')}

Generated from live MongoDB analytics by NirnayaAI Decision Support Platform.`;
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NirnayaAI_${type.replace(/[^a-zA-Z0-9]+/g, '_')}_${new Date().toISOString().split('T')[0]}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast(
      language === 'hi'
        ? 'रिपोर्ट सफलतापूर्वक डाउनलोड की गई!'
        : language === 'kn'
        ? 'ವರದಿ ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!'
        : 'Report generated from live data and downloaded!',
      'success'
    );
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {t.reportsSettings.title}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.reportsSettings.subtitle}</p>
      </div>

      {/* Downloadable Reports Section */}
      <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#073F35]" />
          <h3 className="text-sm font-semibold text-slate-900">
            Export Live Store Performance Reports
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Generated directly from your live MongoDB analytics for GST reconciliation and accounting
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <a
            href="/nirnaya-ai.zip"
            download="nirnaya-ai.zip"
            className="p-3 rounded-lg bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200 transition-colors text-left flex items-center justify-between cursor-pointer group"
          >
            <div>
              <p className="text-xs font-semibold text-[#073F35]">Source Code (.ZIP)</p>
              <span className="text-[11px] text-emerald-700">Full NirnayaAI Project</span>
            </div>
            <Download className="w-4 h-4 text-[#073F35] group-hover:translate-y-0.5 transition-transform" />
          </a>

          <button
            onClick={() => handleDownloadReport('Monthly Executive P&L')}
            type="button"
            className="p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors text-left flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900">P&L Summary</p>
              <span className="text-[11px] text-slate-400">TXT Statement</span>
            </div>
            <Download className="w-4 h-4 text-slate-500" />
          </button>

          <button
            onClick={() => handleDownloadReport('SKU Profit & Margin Breakdown')}
            type="button"
            className="p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors text-left flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900">Product Margin Audit</p>
              <span className="text-[11px] text-slate-400">CSV Spreadsheet</span>
            </div>
            <Download className="w-4 h-4 text-slate-500" />
          </button>

          <button
            onClick={() => handleDownloadReport('RTO & Returns Risk Log')}
            type="button"
            className="p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors text-left flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-xs font-semibold text-slate-900">RTO & Courier Loss Log</p>
              <span className="text-[11px] text-slate-400">CSV Spreadsheet</span>
            </div>
            <Download className="w-4 h-4 text-slate-500" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-xl p-5 border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building className="w-4 h-4 text-[#073F35]" />
            <h3 className="text-sm font-semibold text-slate-900">
              {t.reportsSettings.profileTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.reportsSettings.storeName}
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.reportsSettings.ownerName}
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.reportsSettings.email}
              </label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-500 bg-slate-50 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.reportsSettings.phone}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.reportsSettings.gstin}
              </label>
              <input
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-slate-900 bg-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.reportsSettings.hubLocation}
              </label>
              <input
                type="text"
                value={hubLocation}
                onChange={(e) => setHubLocation(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#073F35] text-slate-900 bg-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="py-2.5 px-5 rounded-lg bg-[#073F35] hover:bg-[#0B5145] disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4 text-[#28B99B]" />
            <span>{isSaving ? 'Saving...' : t.reportsSettings.saveChangesBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
