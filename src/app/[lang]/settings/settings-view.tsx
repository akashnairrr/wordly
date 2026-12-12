"use client"

import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import FormControlLabel from "@mui/material/FormControlLabel"
import Paper from "@mui/material/Paper"
import Skeleton from "@mui/material/Skeleton"
import Stack from "@mui/material/Stack"
import Switch from "@mui/material/Switch"
import TextField from "@mui/material/TextField"
import ToggleButton from "@mui/material/ToggleButton"
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup"
import Typography from "@mui/material/Typography"
import { TextLink } from "@/components/links"
import { useSpeech } from "@/components/speech-provider"
import { getLanguage } from "@/lib/languages"
import { isNaturalVoice, RATES } from "@/lib/speech"
import { useSettings } from "@/hooks/use-settings"
import { C, labelSx } from "@/theme"

const SPEEDS = [
  { rate: 0.8, label: "Slower" },
  { rate: RATES.normal, label: "Natural" },
  { rate: 1.1, label: "Faster" },
]

interface SettingsViewProps {
  lang: string
}

/** Pronunciation and display settings for one language. */
export function SettingsView({ lang }: SettingsViewProps) {
  const language = getLanguage(lang)
  const [settings, update] = useSettings(lang)
  const { voices, voice, available, say } = useSpeech()
  if (!settings) return <Skeleton sx={{ mt: 3, minHeight: 320 }} />
  const hasNatural = voices.some(isNaturalVoice)

  return (
    <>
      <Typography variant="h1" sx={{ mt: { xs: 3, sm: 5 }, mb: 3 }}>
        {language.name} settings
      </Typography>

      <Box component="h2" sx={{ ...labelSx, mb: 1.5 }}>
        Pronunciation
      </Box>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2.5} sx={{ alignItems: "flex-start" }}>
          <Box component="p" sx={{ m: 0 }}>
            Most words and sentences play <b>recordings of native speakers</b>. A synthetic voice is used only where no
            recording exists.
          </Box>
          {available === false ? (
            <Typography variant="body2">
              This browser has no {language.name} voice installed, so those few will be silent. Add one in your system
              speech settings, then reload.
            </Typography>
          ) : (
            <>
              <Box sx={{ width: "100%" }}>
                <TextField
                  select
                  fullWidth
                  label="Fallback voice"
                  value={voice?.voiceURI ?? ""}
                  onChange={(e) => update({ voiceURI: e.target.value })}
                  slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
                >
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang}){isNaturalVoice(v) ? " · natural" : ""}
                    </option>
                  ))}
                </TextField>
                {!hasNatural && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Only basic voices are available. For a more human sound: macOS → System Settings → Accessibility →
                    Spoken Content → System voice → Manage Voices → {language.name}, download an “Enhanced” or “Premium”
                    voice. Microsoft Edge and Chrome also include natural online voices.
                  </Typography>
                )}
              </Box>
              <div>
                <Box component="span" id="speed-label" sx={{ fontSize: 14, fontWeight: 600, color: C.muted }}>
                  Speed
                </Box>
                <ToggleButtonGroup
                  exclusive
                  value={settings.rate}
                  onChange={(_, rate: number | null) => rate !== null && update({ rate })}
                  aria-labelledby="speed-label"
                  sx={{ display: "flex" }}
                >
                  {SPEEDS.map((s) => (
                    <ToggleButton key={s.rate} value={s.rate}>
                      {s.label}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </div>
              <Button variant="outlined" onClick={() => say(language.sample)}>
                Test fallback voice
              </Button>
            </>
          )}
        </Stack>
      </Paper>

      <Box component="h2" sx={{ ...labelSx, mt: 4, mb: 1.5 }}>
        Example sentences
      </Box>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <FormControlLabel
          control={
            <Switch checked={!!settings.showMeanings} onChange={(e) => update({ showMeanings: e.target.checked })} />
          }
          label="Show every word's meaning under the sentence (instead of on hover or tap)"
        />
      </Paper>

      <Typography variant="body2" sx={{ mt: 4 }}>
        Settings and your daily words are saved in this browser only.{" "}
        <TextLink href="/about/">Data sources & credits</TextLink>
      </Typography>
    </>
  )
}
