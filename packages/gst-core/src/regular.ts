export interface TaxLine {
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  interstate: boolean;
  b2b: boolean;
  hsn: string;
}

export interface Gstr1Summary {
  b2bCount: number;
  b2bTaxablePaise: number;
  b2bTaxPaise: number;
  b2csTaxablePaise: number;
  b2csTaxPaise: number;
  hsn: { hsn: string; taxablePaise: number; taxPaise: number }[];
}

export interface ItcPool {
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
}

export interface Gstr3bResult {
  outwardCgstPaise: number;
  outwardSgstPaise: number;
  outwardIgstPaise: number;
  itcUsedPaise: number;
  netCgstPaise: number;
  netSgstPaise: number;
  netIgstPaise: number;
  netPayablePaise: number;
}

function taxOf(line: TaxLine): number {
  return line.cgstPaise + line.sgstPaise + line.igstPaise;
}

/** GSTR-1 buckets from tax invoices. B2CL is folded into B2CS for this shop size. */
export function summarizeGstr1(lines: TaxLine[]): Gstr1Summary {
  const summary: Gstr1Summary = {
    b2bCount: 0,
    b2bTaxablePaise: 0,
    b2bTaxPaise: 0,
    b2csTaxablePaise: 0,
    b2csTaxPaise: 0,
    hsn: [],
  };
  const hsn = new Map<string, { taxablePaise: number; taxPaise: number }>();
  for (const line of lines) {
    if (line.b2b) {
      summary.b2bCount += 1;
      summary.b2bTaxablePaise += line.taxablePaise;
      summary.b2bTaxPaise += taxOf(line);
    } else {
      summary.b2csTaxablePaise += line.taxablePaise;
      summary.b2csTaxPaise += taxOf(line);
    }
    const row = hsn.get(line.hsn) ?? { taxablePaise: 0, taxPaise: 0 };
    row.taxablePaise += line.taxablePaise;
    row.taxPaise += taxOf(line);
    hsn.set(line.hsn, row);
  }
  summary.hsn = [...hsn.entries()].map(([code, row]) => ({ hsn: code, ...row }));
  return summary;
}

/**
 * GSTR-3B set-off. IGST credit pays IGST first, then CGST, then SGST.
 * CGST credit pays only CGST. SGST credit pays only SGST.
 */
export function computeGstr3b(outward: TaxLine[], itc: ItcPool): Gstr3bResult {
  let igst = outward.reduce((sum, line) => sum + line.igstPaise, 0);
  let cgst = outward.reduce((sum, line) => sum + line.cgstPaise, 0);
  let sgst = outward.reduce((sum, line) => sum + line.sgstPaise, 0);
  const outwardIgst = igst;
  const outwardCgst = cgst;
  const outwardSgst = sgst;
  let itcIgst = itc.igstPaise;
  let itcCgst = itc.cgstPaise;
  let itcSgst = itc.sgstPaise;
  const use = (tax: number, credit: number) => {
    const used = Math.min(tax, credit);
    return { tax: tax - used, credit: credit - used, used };
  };
  let used = 0;
  {
    const step = use(igst, itcIgst);
    igst = step.tax;
    itcIgst = step.credit;
    used += step.used;
  }
  {
    const step = use(cgst, itcIgst);
    cgst = step.tax;
    itcIgst = step.credit;
    used += step.used;
  }
  {
    const step = use(sgst, itcIgst);
    sgst = step.tax;
    itcIgst = step.credit;
    used += step.used;
  }
  {
    const step = use(cgst, itcCgst);
    cgst = step.tax;
    used += step.used;
  }
  {
    const step = use(sgst, itcSgst);
    sgst = step.tax;
    used += step.used;
  }
  return {
    outwardCgstPaise: outwardCgst,
    outwardSgstPaise: outwardSgst,
    outwardIgstPaise: outwardIgst,
    itcUsedPaise: used,
    netCgstPaise: cgst,
    netSgstPaise: sgst,
    netIgstPaise: igst,
    netPayablePaise: cgst + sgst + igst,
  };
}
