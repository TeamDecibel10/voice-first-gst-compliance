import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button, Card, Field, Muted, Screen, Title } from "../components/ui";
import { palette } from "../theme/palette";
import { space } from "../theme/tokens";
import { checkGstin } from "../../../../packages/gst-core/src/index.ts";
import type { ShopSnapshot } from "../../../../packages/demo-seed/src/types.ts";
import { emptyShop } from "../demo/ownShop";
import i18n from "../i18n";

const STEPS = ["Language", "What this app does", "Your shop", "GST", "GSTIN", "Consent", "Opening stock", "Read back"] as const;

export function OnboardingWizard({
  mode,
  onDone,
}: {
  mode: "create" | "practice";
  onDone: (shop: ShopSnapshot | null) => void;
}) {
  const [step, setStep] = useState(0);
  const [tradeName, setTradeName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [city, setCity] = useState("");
  const [scheme, setScheme] = useState<ShopSnapshot["business"]["scheme"]>("composition");
  const [gstin, setGstin] = useState("");
  const [consent, setConsent] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemQty, setItemQty] = useState("1");
  const [itemPrice, setItemPrice] = useState("");
  const gstinCheck = gstin ? checkGstin(gstin) : { ok: false };
  const registered = scheme !== "unregistered";

  const next = () => setStep((value) => Math.min(value + 1, STEPS.length - 1));
  const blocked = (step === 2 && (!tradeName || !ownerName)) || (step === 4 && registered && !gstinCheck.ok) || (step === 5 && !consent);

  return (
    <Screen>
      <Title>{STEPS[step]}</Title>
      <Muted>Step {step + 1} of {STEPS.length}. You can type every answer. The microphone is not required.</Muted>
      {step === 0 ? (
        <View style={{ flexDirection: "row", gap: space.sm }}>
          {(["en", "hi", "te"] as const).map((lang) => (
            <Pressable key={lang} onPress={() => void i18n.changeLanguage(lang)} style={{ minHeight: 48, paddingHorizontal: 16, borderRadius: 8, justifyContent: "center", backgroundColor: i18n.language === lang ? palette.primary : palette.surface, borderWidth: 1, borderColor: palette.border }}>
              <Text style={{ color: i18n.language === lang ? palette.onPrimary : palette.onSurface, fontWeight: "600" }}>{lang}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {step === 1 ? (
        <Card>
          <Text style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>Speak a sale, scan a bill, or prepare GST. If the microphone stays off, every screen still works by typing.</Text>
        </Card>
      ) : null}
      {step === 2 ? (
        <View style={{ gap: space.md }}>
          <Field label="Shop name" value={tradeName} onChangeText={setTradeName} />
          <Field label="Your name" value={ownerName} onChangeText={setOwnerName} />
          <Field label="City" value={city} onChangeText={setCity} />
        </View>
      ) : null}
      {step === 3 ? (
        <View style={{ gap: space.sm }}>
          {(["unregistered", "composition", "regular"] as const).map((value) => (
            <Button key={value} label={value} kind={scheme === value ? "primary" : "secondary"} onPress={() => setScheme(value)} />
          ))}
        </View>
      ) : null}
      {step === 4 ? (
        registered ? (
          <View style={{ gap: space.sm }}>
            <Field label="GSTIN" value={gstin} onChangeText={(value) => setGstin(value.toUpperCase())} placeholder="36BQKPR6243L1Z7" />
            {gstin && !gstinCheck.ok ? <Muted>That GSTIN fails the checksum.</Muted> : null}
          </View>
        ) : <Muted>An unregistered shop can skip the GSTIN. Registration guidance stays in GST settings later.</Muted>
      ) : null}
      {step === 5 ? (
        <Button label={consent ? "I agree to keep bills for 72 months" : "Tap to agree"} kind={consent ? "primary" : "secondary"} onPress={() => setConsent(true)} />
      ) : null}
      {step === 6 ? (
        <View style={{ gap: space.md }}>
          <Field label="One item to start (optional)" value={itemName} onChangeText={setItemName} />
          <Field label="Quantity" value={itemQty} onChangeText={setItemQty} keyboard="numeric" />
          <Field label="Selling price (₹)" value={itemPrice} onChangeText={setItemPrice} keyboard="numeric" />
        </View>
      ) : null}
      {step === 7 ? (
        <Card>
          <Text style={{ fontSize: 16, lineHeight: 24, color: palette.onSurface }}>{tradeName || "Your shop"} · {ownerName} · {city || "city not set"}</Text>
          <Muted>{scheme}{gstin ? ` · ${gstin}` : ""}</Muted>
          {itemName ? <Muted>{itemQty} × {itemName} at ₹{itemPrice || "0"}</Muted> : null}
          <Muted>{mode === "practice" ? "This practice run does not replace Decibel Electronics." : "Saving creates a shop on this device only."}</Muted>
        </Card>
      ) : null}
      {step < STEPS.length - 1 ? <Button label="Continue" disabled={blocked} onPress={next} /> : (
        <Button
          label={mode === "practice" ? "Done" : "Save and open my shop"}
          onPress={() => {
            if (mode === "practice") {
              onDone(null);
              return;
            }
            onDone(emptyShop({
              tradeName: tradeName || "My shop",
              ownerName: ownerName || "Owner",
              city: city || "Hyderabad",
              scheme,
              gstin: registered ? gstin : "",
              itemName: itemName || undefined,
              itemQty: Number(itemQty) || 0,
              itemPrice: Number(itemPrice) || 0,
            }));
          }}
        />
      )}
    </Screen>
  );
}
