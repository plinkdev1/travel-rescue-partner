import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../lib/api";
import { errorMessage } from "../lib/errors";
import { useT } from "../lib/i18n";
import { useTheme } from "../lib/theme";
import { Notice } from "./forms";
import { Body, Card, Heading, IconButton } from "./ui";

/** The booking's chat with the traveller. Only the people on the booking can read or post. */
export function Chat({ reservationId }: { reservationId: Id<"reservations"> }) {
  const t = useTheme();
  const { t: tr } = useT();
  const chat = useQuery(api.chat.byReservation, { reservationId });
  const send = useMutation(api.chat.send);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const body = text.trim();
    if (body === "" || sending) return;
    setSending(true);
    setError(null);
    try {
      await send({ reservationId, body });
      setText("");
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <Heading level={2}>{tr("chat")}</Heading>
      <Card style={{ gap: 8 }}>
        {chat && chat.messages.length > 0 ? (
          chat.messages.map((m) => (
            <View key={m._id} style={{ alignSelf: m.mine ? "flex-end" : "flex-start", maxWidth: "85%", backgroundColor: m.mine ? t.colors.brand.cta : t.colors.surface.muted, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}>
              {m.mine ? null : <Body size="caption" weight="700">{m.senderName}</Body>}
              <Body size="bodySm" color={m.mine ? "#FFFFFF" : t.colors.text.ink} style={m.hidden ? { fontStyle: "italic" } : undefined}>{m.body ?? tr("wk_chatHidden")}</Body>
            </View>
          ))
        ) : (
          <Body size="bodySm">No messages yet.</Body>
        )}
      </Card>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {chat && !chat.canPost ? (
        chat.state === "readonly" ? <Body size="bodySm">{tr("wk_chatClosed")}</Body> : null
      ) : (
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message the traveller…"
            accessibilityLabel="Message the traveller"
            placeholderTextColor={t.colors.text.secondary}
            maxLength={2000}
            onSubmitEditing={submit}
            style={{ flex: 1, height: 48, borderRadius: 999, paddingHorizontal: 16, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink }}
          />
          <IconButton icon="send" label="Send" onPress={submit} bg={t.colors.brand.cta} color="#FFFFFF" />
        </View>
      )}
    </View>
  );
}
