import { useState } from "react";
import { Button, Field, Muted, Screen, Title } from "../../src/components/ui";
import { config } from "../../src/config";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  return (
    <Screen>
      <Title>Log in</Title>
      <Muted>Email and password. Phone OTP uses Twilio once Supabase is configured.</Muted>
      <Field label="Email" value={email} onChangeText={setEmail} keyboard="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} />
      <Button
        label="Log in"
        disabled={!config.supabaseConfigured}
        onPress={() => setMessage("Supabase is not configured on this build.")}
      />
      {message ? <Muted>{message}</Muted> : null}
    </Screen>
  );
}
