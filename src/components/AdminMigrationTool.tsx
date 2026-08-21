import React, { useState } from 'react';
import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ShieldAlert, RefreshCw, CheckCircle2, ZapOff } from 'lucide-react';

export default function AdminMigrationTool() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const disableNonTetraDiscounts = async () => {
    if (!window.confirm('DANGER ZONE: This will disable bulk discounts for ALL products EXCEPT those with "Tetra" in their name or category. Continue?')) {
      return;
    }

    setRunning(true);
    setResult(null);
    setError(null);

    try {
      console.log('[Migration] Starting bulk discount cleanup...');
      const productsRef = collection(db, 'products');
      const querySnapshot = await getDocs(productsRef);
      
      const batch = writeBatch(db);
      let updateCount = 0;
      let totalProcessed = 0;

      querySnapshot.forEach((document) => {
        totalProcessed++;
        const data = document.data();
        const name = (data.name || '').toLowerCase();
        const categories = Array.isArray(data.category) 
          ? data.category.map((c: string) => c.toLowerCase()) 
          : [(data.category || '').toLowerCase()];

        const isTetra = name.includes('tetra') || categories.some(c => c.includes('tetra'));

        if (!isTetra) {
          // If it's NOT a tetra, disable bulk discount
          batch.update(doc(db, 'products', document.id), {
            enableBulkDiscount: false,
            discountAmount: 0,
            bulkQuantityThreshold: 0,
            updatedAt: new Date().toISOString()
          });
          updateCount++;
        }
      });

      if (updateCount > 0) {
        await batch.commit();
        const summary = `Successfully updated ${updateCount} non-Tetra products. (Total scanned: ${totalProcessed})`;
        console.log(`[Migration] ${summary}`);
        setResult(summary);
      } else {
        setResult(`Scan complete. No non-Tetra products with active discounts were found. (Total scanned: ${totalProcessed})`);
      }

    } catch (err: any) {
      console.error('[Migration Error]:', err);
      setError(err.message || 'Batch update failed.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'products/batch-update');
      } catch (e) {
        // Error already handled and logged
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl border-t-4 border-t-red-500">
      <div className="flex items-center gap-3 border-b border-red-500/20 pb-4">
        <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-white">Admin Danger Zone: Discount Migration</h2>
          <p className="text-xs text-slate-400">
            Global data cleanup for bulk discount restrictions
          </p>
        </div>
      </div>

      <div className="bg-slate-950/80 border border-red-500/20 rounded-xl p-4 space-y-2 text-xs text-slate-300">
        <p className="font-semibold text-red-400 flex items-center gap-2">
          <ZapOff className="w-4 h-4" />
          <span>Restrict Bulk Discounts to Tetras</span>
        </p>
        <p className="text-slate-400 leading-relaxed">
          Running this utility will instantly disable the <code className="font-mono text-red-300">enableBulkDiscount</code> toggle and reset discount values to zero for <strong>every product</strong> that does not contain "Tetra" in its name or category list.
        </p>
      </div>

      {result && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2 animate-in fade-in zoom-in duration-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-medium">{result}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500/40 text-red-200 rounded-xl text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Error: {error}</span>
        </div>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={disableNonTetraDiscounts}
          disabled={running}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg hover:shadow-red-900/30 cursor-pointer disabled:opacity-50 min-h-[44px]"
        >
          {running ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <ZapOff className="w-4 h-4" />
          )}
          <span>{running ? 'Executing Batch Update...' : 'Disable Non-Tetra Bulk Discounts'}</span>
        </button>
      </div>
    </div>
  );
}
