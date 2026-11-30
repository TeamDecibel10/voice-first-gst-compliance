import { useState } from "react";
import { Text } from "react-native";
import { Amount, Button, Card, Muted, Screen, Title } from "../../../src/components/ui";
import { useShop } from "../../../src/demo/ShopContext";
import { palette } from "../../../src/theme/palette";
import { computeGstr3b, formatINR, summarizeGstr1, type TaxLine } from "../../../../../packages/gst-core/src/index.ts";

const SAMPLE: TaxLine[] = [
  { taxablePaise: 10000000, cgstPaise: 900000, sgstPaise: 900000, igstPaise: 0, interstate: false, b2b: true, hsn: "85171300" },
  { taxablePaise: 2000000, cgstPaise: 180000, sgstPaise: 180000, igstPaise: 0, interstate: false, b2b: false, hsn: "85183000" },
];

export default function RegularScreen() {
  const { shop } = useShop();
  const [filed, setFiled] = useState(false);
  if (!shop) return null;
  const outward = summarizeGstr1(SAMPLE);
  const payable = computeGstr3b(SAMPLE, { cgstPaise: 400000, sgstPaise: 400000, igstPaise: 0 });
  const live = shop.business.scheme === "regular";
  return (
    <Screen>
      <Title>Regular returns</Title>
      <Muted>{live ? "This shop is on the regular scheme." : "Decibel Electronics is a composition shop, so the return you file is CMP-08. These figures are a labelled sample of GSTR-1 and GSTR-3B."}</Muted>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: "700", color: palette.onSurface }}>GSTR-1</Text>
        <Muted>B2B taxable {formatINR(outward.b2bTaxablePaise)} · tax {formatINR(outward.b2bTaxPaise)}</Muted>
        <Muted>B2CS taxable {formatINR(outward.b2csTaxablePaise)} · tax {formatINR(outward.b2csTaxPaise)}</Muted>
        {outward.hsn.map((row) => (
          <Text key={row.hsn} style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>HSN {row.hsn} · {formatINR(row.taxablePaise)}</Text>
        ))}
      </Card>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: "700", color: palette.onSurface }}>GSTR-3B</Text>
        <Muted>Outward tax</Muted>
        <Amount paise={payable.outwardCgstPaise + payable.outwardSgstPaise + payable.outwardIgstPaise} />
        <Muted>Input credit used {formatINR(payable.itcUsedPaise)}</Muted>
        <Muted>Net payable</Muted>
        <Amount paise={payable.netPayablePaise} />
        <Muted>Set-off uses IGST credit first, then CGST credit on CGST and SGST credit on SGST.</Muted>
      </Card>
      {filed ? <Muted>Filed (practice). Nothing was sent to the GST portal.</Muted> : <Button label="File this sample (practice)" onPress={() => setFiled(true)} />}
    </Screen>
  );
}
