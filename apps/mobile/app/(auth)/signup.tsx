import { useState } from "react";
import { Button, Field, Muted, Screen, Title } from "../../src/components/ui";
import { config } from "../../src/config";

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <Screen>
      <Title>Sign up</Title>
      <Muted>A short business form comes after sign-up. The full voice onboarding is the next build.</Muted>
      <Field label="Your name" value={name} onChangeText={setName} />
      <Field label="Email" value={email} onChangeText={setEmail} keyboard="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} />
      <Muted>Terms: {config.termsUrl || "not set"}</Muted>
      <Button label="Create account" disabled={!config.supabaseConfigured} onPress={() => undefined} />
    </Screen>
  );
}
