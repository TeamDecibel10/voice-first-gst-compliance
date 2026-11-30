import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { useTranslation } from "react-i18next";
import { Amount, Banner, Button, Card, Field, Muted, Screen, Title } from "../../../../src/components/ui";
import { confirmDraft, discardDocument, quarterFigures, recordPracticeFiling } from "../../../../src/demo/actions";
import { useShop } from "../../../../src/demo/ShopContext";
import { assertTransition } from "../../../../../../packages/gst-core/src/index.ts";
import type { ReturnStatus } from "../../../../../../packages/gst-core/src/index.ts";
import { palette } from "../../../../src/theme/palette";

const STEPS = ["check", "review", "approve", "pay", "file", "done"] as const;

export default function ReturnWizard() {
  const { returnId } = useLocalSearchParams<{ returnId: string }>();
  const period = returnId ?? "";
  const { shop, replaceShop } = useShop();
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const [pin, setPin] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<ReturnStatus>("preparing");
  if (!shop) return null;
  const figures = quarterFigures(shop, period);
  const drafts = shop.transactions.filter((txn) => txn.status === "draft" && txn.periodKey === period);
  const docs = shop.documents;
  const blockers = drafts.length + docs.length;

  const move = (from: ReturnStatus, to: ReturnStatus) => {
    assertTransition(from, to);
    setStatus(to);
  };

  return (
    <Screen>
      <Title>CMP-08 · {period}</Title>
      <Muted>Step {step + 1} of {STEPS.length}: {STEPS[step]}</Muted>
      <Banner>{t("nothingSent")}</Banner>
      {step === 0 ? (
        <Card>
          <Text style={{ fontSize: 16, fontWeight: "700" }}>{blockers === 0 ? "Nothing is blocking this preview." : `${blockers} items need a decision.`}</Text>
          {drafts.map((txn) => (
            <Button key={txn.id} label={`Confirm draft ${txn.notes || txn.id}`} onPress={() => replaceShop(confirmDraft(shop, txn.id))} />
          ))}
          {docs.map((doc) => (
            <Button key={doc.id} kind="secondary" label={`Discard ${doc.title}`} onPress={() => replaceShop(discardDocument(shop, doc.id))} />
          ))}
          <Button label="Continue" disabled={blockers > 0} onPress={() => { move(status, "ready_for_review"); setStep(1); }} />
        </Card>
      ) : null}
      {step === 1 ? (
        <Card>
          <Muted>Taxable turnover</Muted>
          <Amount paise={figures.taxablePaise} />
          <Muted>CGST 0.5%</Muted>
          <Amount paise={figures.cgstPaise} />
          <Muted>SGST 0.5%</Muted>
          <Amount paise={figures.sgstPaise} />
          <Muted>Total payable</Muted>
          <Amount paise={figures.totalPayablePaise} />
          <Text style={{ color: palette.onSurfaceMuted }}>Why this amount? 1% of taxable sales, split equally between central and state tax, rounded to the nearest rupee.</Text>
          <Button label="Continue to approval" onPress={() => { move("ready_for_review", "approved"); setStep(2); }} />
        </Card>
      ) : null}
      {step === 2 ? (
        <Card>
          <Muted>{t("demoPin")}</Muted>
          <Field label={t("pin")} value={pin} onChangeText={setPin} keyboard="numeric" />
          {error ? <Text style={{ color: palette.danger }}>{error}</Text> : null}
          <Button
            label="Approve"
            onPress={() => {
              if (pin !== "1234") {
                setError("That PIN does not match.");
                return;
              }
              move("approved", "payment_pending");
              setStep(3);
            }}
          />
        </Card>
      ) : null}
      {step === 3 ? (
        <Card>
          <Muted>Demo payment, no money moves.</Muted>
          <Amount paise={figures.totalPayablePaise} />
          <Button
            label="Pay with demo UPI"
            onPress={() => {
              assertTransition("payment_pending", "paid");
              assertTransition("paid", "filing_otp_pending");
              setStatus("filing_otp_pending");
              setStep(4);
            }}
          />
        </Card>
      ) : null}
      {step === 4 ? (
        <Card>
          <Muted>Demo OTP is 482193. It is shown on screen because this filing is practice.</Muted>
          <Field label="OTP" value={otp} onChangeText={setOtp} keyboard="numeric" />
          <Button
            label="File practice return"
            onPress={() => {
              if (otp !== "482193") {
                setError("Check the demo OTP.");
                return;
              }
              move("filing_otp_pending", "submitting");
              move("submitting", "verifying");
              move("verifying", "filed");
              replaceShop(recordPracticeFiling(shop, period, figures.totalPayablePaise));
              setStep(5);
            }}
          />
          {error ? <Text style={{ color: palette.danger }}>{error}</Text> : null}
        </Card>
      ) : null}
      {step === 5 ? (
        <Card>
          <Title>{t("filedPractice")}</Title>
          <Muted>ARN AA3611260009876</Muted>
          <Muted>The quarter stays open. Reset demo data removes this practice filing.</Muted>
        </Card>
      ) : null}
    </Screen>
  );
}
