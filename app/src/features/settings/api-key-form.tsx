import { Press } from '../../components/ui/press';
import { Txt } from '../../components/ui/text';
import { TextField } from '../../components/ui/text-field';

type Props = {
  value: string;
  /** The last four characters of a key already saved. The key itself never comes back. */
  saved?: string | null;
  error?: string | null;
  placeholder?: string;
  onChange: (value: string) => void;
  /** Left out where a saved key cannot be replaced. */
  onReplace?: () => void;
  /** A full-size Replace button, as on the agent form. The component sheet draws a smaller one. */
  roomy?: boolean;
};

export function ApiKeyForm({ value, saved, error, placeholder = 'Paste a key', onChange, onReplace, roomy }: Props) {
  return (
    <TextField
      label="API key"
      value={saved ? `\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 ${saved}` : value}
      onChangeText={onChange}
      editable={!saved}
      placeholder={placeholder}
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      // Keeps a pasted key out of the keyboard's suggestions and the phone's autofill.
      autoComplete="off"
      importantForAutofill="no"
      keyboardType="visible-password"
      error={error}
      trailing={
        saved && onReplace ? (
          <Press onPress={onReplace} style={{ minHeight: roomy ? 48 : 46, justifyContent: 'center' }}>
            <Txt variant="subheadline" weight="600" tone="accent">Replace</Txt>
          </Press>
        ) : null
      }
    />
  );
}
