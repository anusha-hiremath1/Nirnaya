import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  RefreshCw,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { uploadApi, extractApiError } from '../services/api';

export const DataUploadView: React.FC = () => {
  const { dashboardData, language, t, addToast, triggerConfetti, refreshData } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('orders');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [fileHealthScore, setFileHealthScore] = useState<number | null>(null);
  const [missingValuesFound, setMissingValuesFound] = useState<number>(0);
  const [duplicatesFound, setDuplicatesFound] = useState<number>(0);
  const [lastInsertedCount, setLastInsertedCount] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const recentRecords = dashboardData?.recentOrders || [];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const csvText = String(reader.result || '');
        const res = await uploadApi.uploadCsv({
          category: selectedCategory,
          csvText,
          fileName: file.name,
        });

        setUploadedFileName(file.name);
        setFileHealthScore(res.healthScore ?? 100);
        setMissingValuesFound(res.missingFields ?? 0);
        setDuplicatesFound(res.duplicates ?? 0);
        setLastInsertedCount(res.insertedCount ?? 0);

        await refreshData();
        triggerConfetti();
        addToast(
          language === 'hi'
            ? `${file.name} से ${res.insertedCount} रिकॉर्ड डेटाबेस में जोड़े गए!`
            : language === 'kn'
            ? `${file.name} ನಿಂದ ${res.insertedCount} ದಾಖಲೆಗಳನ್ನು ಸೇರಿಸಲಾಗಿದೆ!`
            : `${file.name} processed: ${res.insertedCount} records synced to MongoDB!`,
          'success'
        );
      } catch (err) {
        addToast(extractApiError(err, 'Failed to parse and upload CSV file.'), 'error');
      } finally {
        setIsProcessing(false);
        e.target.value = '';
      }
    };
    reader.onerror = () => {
      setIsProcessing(false);
      addToast('Unable to read the selected file.', 'error');
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const csvContent =
      selectedCategory === 'products' || selectedCategory === 'inventory'
        ? 'sku,name,category,base_price,selling_price,cost_price,stock,reorder_level\n' +
          'KUR-NEW-11,Festive Chanderi Silk Kurta,Ethnic Wear,1499,1199,620,45,15\n' +
          'BAG-NEW-12,Handwoven Cotton Sling Bag,Accessories,699,549,240,60,20'
        : 'order_id,sku,order_date,quantity,channel,customer_pincode,payment_method,selling_price,courier_cost,status\n' +
          `ORD-${Date.now().toString().slice(-4)}1,KUR-BLU-01,${new Date().toISOString().split('T')[0]},1,Amazon,560001,Prepaid,849,75,Delivered\n` +
          `ORD-${Date.now().toString().slice(-4)}2,ANK-MRN-04,${new Date().toISOString().split('T')[0]},1,Meesho,800001,COD,1199,95,Pending`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `nirnaya_${selectedCategory}_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast(
      language === 'hi'
        ? 'सैंपल टेम्पलेट डाउनलोड हो गया!'
        : language === 'kn'
        ? 'ಮಾದರಿ ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!'
        : 'Sample CSV template downloaded!',
      'success'
    );
  };

  const handleReloadDemo = async () => {
    setIsProcessing(true);
    try {
      const res = await uploadApi.reloadDemo();
      await refreshData();
      setUploadedFileName('demo_ecommerce_60d_dataset');
      setFileHealthScore(100);
      setMissingValuesFound(0);
      setDuplicatesFound(0);
      setLastInsertedCount(res.ordersCreated ?? null);
      triggerConfetti();
      addToast(
        language === 'hi'
          ? 'डेमो स्टोर डेटाबेस रीसेट और लोड किया गया!'
          : language === 'kn'
          ? 'ಡೆಮೊ ಸ್ಟೋರ್ ಡೇಟಾಬೇಸ್ ಮರುಲೋಡ್ ಆಗಿದೆ!'
          : `Demo dataset loaded into MongoDB (${res.productsCreated} SKUs, ${res.ordersCreated} orders)!`,
        'success'
      );
    } catch (err) {
      addToast(extractApiError(err, 'Unable to reload demo dataset.'), 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {t.dataUpload.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.dataUpload.subtitle}</p>
        </div>

        <button
          onClick={handleReloadDemo}
          disabled={isProcessing}
          type="button"
          className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-200 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#28B99B] ${isProcessing ? 'animate-spin' : ''}`} />
          <span>{t.dataUpload.loadDemoBtn}</span>
        </button>
      </div>

      {/* Category Selection Tabs */}
      <div className="bg-white p-3 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-slate-500 mr-2 uppercase tracking-wide">
          Dataset:
        </span>
        {[
          { id: 'orders', label: t.dataUpload.categoryOrders },
          { id: 'products', label: t.dataUpload.categoryProducts },
          { id: 'inventory', label: t.dataUpload.categoryInventory },
          { id: 'returns', label: t.dataUpload.categoryReturns },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            type="button"
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-[#073F35] text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* File Upload Zone */}
      <div className="bg-white rounded-xl p-6 sm:p-8 border-2 border-dashed border-slate-200 text-center hover:border-slate-400 transition-colors">
        <input
          type="file"
          id="fileUploadInput"
          accept=".csv,text/csv"
          disabled={isProcessing}
          onChange={handleFileUpload}
          className="hidden"
        />
        <label
          htmlFor="fileUploadInput"
          className="cursor-pointer flex flex-col items-center justify-center space-y-2"
        >
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
            <UploadCloud className="w-5 h-5 text-slate-700" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {isProcessing ? 'Importing & validating CSV in MongoDB...' : t.dataUpload.dragDropText}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload CSV files matching the sample template for Orders, Products, Inventory, or Returns
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#073F35] hover:bg-[#0B5145] text-white text-xs font-medium shadow-xs transition-colors mt-2">
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#28B99B]" />
            <span>{t.dataUpload.browseFiles}</span>
          </span>
        </label>
      </div>

      {/* Upload Health & Hygiene Verification Results */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              {t.dataUpload.healthScore}
            </span>
            <div className="text-2xl font-bold text-emerald-700 mt-0.5 tabular-nums">
              {fileHealthScore !== null ? `${fileHealthScore}% Ready` : `${dashboardData?.kpis.totalOrders ?? 0} Orders`}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {lastInsertedCount !== null
                ? `${lastInsertedCount} rows inserted in last upload`
                : 'Currently active in MongoDB'}
            </p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              {t.dataUpload.checkMissing}
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">
              {missingValuesFound} Skipped Rows
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Missing SKU or mandatory fields</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Check className="w-4 h-4 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
              {t.dataUpload.checkDuplicates}
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">
              {duplicatesFound} Duplicates
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Duplicate Order IDs / SKUs ignored</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Check className="w-4 h-4 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Records Preview Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {t.dataUpload.recordsPreview} ({uploadedFileName || 'Live MongoDB Orders'})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest verified order records stored in MongoDB
            </p>
          </div>

          <button
            onClick={handleDownloadTemplate}
            type="button"
            className="text-xs font-semibold text-[#073F35] hover:text-[#0B5145] flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#28B99B]" />
            <span>{t.dataUpload.downloadSampleCsv}</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-4">Order ID</th>
                <th className="py-2.5 px-4">SKU</th>
                <th className="py-2.5 px-4">Qty</th>
                <th className="py-2.5 px-4">Amount</th>
                <th className="py-2.5 px-4">Channel & Status</th>
                <th className="py-2.5 px-4 text-right">Order Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
              {recentRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center font-sans text-slate-400">
                    No records found in database yet. Upload a CSV or click Reload Demo Data.
                  </td>
                </tr>
              ) : (
                recentRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-2.5 px-4 font-bold text-slate-900">{r.orderNumber}</td>
                    <td className="py-2.5 px-4 text-slate-600">{r.sku}</td>
                    <td className="py-2.5 px-4 tabular-nums">{r.quantity}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 tabular-nums">
                      ₹{r.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4 font-sans font-medium text-slate-600">
                      {r.channel} • {r.status}
                    </td>
                    <td className="py-2.5 px-4 text-right font-sans text-slate-500">
                      {new Date(r.orderDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
