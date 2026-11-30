import { useEffect, useState } from "react";
import { Text } from "react-native";
import { Button, Card, Muted, Screen, Title } from "../../src/components/ui";
import { config } from "../../src/config";
import { palette } from "../../src/theme/palette";

interface Row {
  group: string;
  name: string;
  state: string;
  detail: string;
  info: string;
}

export default function HandshakeScreen() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    fetch(config.handshakeUrl)
      .then((response) => response.json() as Promise<{ rows: Row[] }>)
      .then((body) => setRows(body.rows))
      .catch(() => setError("The local handshake server is not running. Start it with pnpm dev."));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Screen>
      <Title>Handshake</Title>
      <Muted>Checks whether configured services answer. It does not record a sale, read a bill, or file GST. Keys stay on this computer.</Muted>
      {error ? <Text style={{ color: palette.danger, fontSize: 16, lineHeight: 24 }}>{error}</Text> : null}
      {rows.map((row) => (
        <Card key={`${row.group}-${row.name}`}>
          <Muted>{row.group}</Muted>
          <Text style={{ fontSize: 16, fontWeight: "700" }}>{row.name}</Text>
          <Text style={{ fontSize: 16 }}>{row.state}{row.detail ? ` · ${row.detail}` : ""}</Text>
          <Muted>{row.info}</Muted>
        </Card>
      ))}
      <Button label="Check again" onPress={load} />
    </Screen>
  );
}
