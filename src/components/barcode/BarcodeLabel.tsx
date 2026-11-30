"use client";

import { useMemo } from "react";
import { generateBarcodeSVG } from "@/lib/barcode/code128";
import { STORE_INFO } from "@/lib/config/storeInfo";

interface BarcodeLabelProps {
  productName: string;
  variantName: string;
  sku?: string;
  barcode: string;
  retailPricePoisha: number;
  storeName?: string;
}

export function BarcodeLabel({
  productName,
  variantName,
  barcode,
  retailPricePoisha,
  storeName = STORE_INFO.name,
}: BarcodeLabelProps) {
  // Sanitize store name: remove any Bengali/non-ASCII in parentheses so it stays purely English
  const cleanStoreName = useMemo(() => {
    return (storeName || STORE_INFO.name)
      .replace(/\s*\([^\x00-\x7F]+\)\s*/g, "")
      .trim() || STORE_INFO.name;
  }, [storeName]);

  // Generate responsive Code-128 SVG barcode
  const barcodeSvg = useMemo(() => {
    return generateBarcodeSVG(barcode, {
      height: 26,
      barWidth: 1.8,
      showText: true,
      fontSize: 16,
      fontWeight: "900",
    });
  }, [barcode]);

  // Format English price without Bengali currency sign (e.g. 480000 -> "4,800")
  const formattedPrice = useMemo(() => {
    const taka = retailPricePoisha / 100;
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(taka);
  }, [retailPricePoisha]);

  // Calculate dynamic font size to guarantee that the product name fits on 1 line without cutting
  const nameFontSize = useMemo(() => {
    const len = (productName || "").trim().length;
    if (len <= 14) return 9.5;
    if (len <= 18) return 8.5;
    if (len <= 23) return 7.8;
    if (len <= 28) return 7.0;
    if (len <= 34) return 6.4;
    if (len <= 40) return 5.8;
    return 5.4;
  }, [productName]);

  // Dynamic font size for MRP line to guarantee it stays strictly on 1 line
  const priceFontSize = useMemo(() => {
    const textLen = `MRP: ${formattedPrice} TK.`.length;
    if (textLen <= 18) return 10.5;
    if (textLen <= 22) return 9.5;
    return 8.5;
  }, [formattedPrice]);

  return (
    <div className="w-[1.5in] h-[1in] max-w-[1.5in] max-h-[1in] px-1 py-[2px] bg-white border border-slate-300 rounded shadow-xs text-center flex flex-col justify-center gap-[2px] items-center font-sans box-border overflow-hidden select-none print:border-none print:rounded-none print:m-0 print:shadow-none print:w-[1.5in] print:h-[1in]">
      {/* Store Header - English Only, no Bengali */}
      <div className="w-full text-[10.5px] font-black text-slate-900 tracking-tight leading-[1.25] whitespace-nowrap overflow-x-hidden text-ellipsis text-center">
        {cleanStoreName}
      </div>

      {/* Product Details Section */}
      <div className="w-full my-0 space-y-[1px]">
        {/* Product Name in English: 1 line, responsive font size */}
        <div
          className="w-full font-bold text-slate-900 leading-[1.2] whitespace-nowrap overflow-x-hidden text-center tracking-tight"
          style={{
            fontSize: `${nameFontSize}px`,
            letterSpacing: (productName || "").length > 25 ? "-0.25px" : "normal",
          }}
          title={productName}
        >
          {productName}
        </div>

        {/* Variant Info (Size / Color) */}
        {variantName && (
          <div className="w-full text-[9.5px] text-slate-900 font-extrabold leading-[1.2] whitespace-nowrap overflow-x-hidden text-center tracking-tight">
            {variantName}
          </div>
        )}
      </div>

      {/* Responsive Barcode SVG (80% width for compact look while keeping >=0.25mm bars for 203 DPI scanning) */}
      <div
        className="w-[80%] max-w-full mx-auto my-0 flex justify-center items-center overflow-hidden [&>svg]:w-full [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:block"
        dangerouslySetInnerHTML={{ __html: barcodeSvg }}
      />

      {/* Price / MRP - Guaranteed strictly 1 single line in English */}
      <div
        className="w-full font-black text-slate-900 border-t border-dashed border-slate-300 pt-[2px] leading-[1.2] text-center whitespace-nowrap overflow-x-hidden tracking-tight"
        style={{ fontSize: `${priceFontSize}px` }}
      >
        MRP: {formattedPrice} TK.
      </div>
    </div>
  );
}

